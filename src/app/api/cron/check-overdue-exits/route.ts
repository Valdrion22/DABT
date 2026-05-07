/**
 * Cron Job: Check Overdue Exits
 * 
 * Runs every 3 minutes via Supabase pg_cron to check for overdue exit requests
 * Updates status and creates alerts for late returns
 * 
 * SECURITY: Protected by CRON_SECRET (stored in Supabase Vault)
 * 
 * Schedule: every 3 minutes
 * Triggered by: Supabase pg_cron
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

async function checkOverdueExits(request: NextRequest) {
  try {
    // ============================================================================
    // SECURITY: Verify cron secret
    // ============================================================================
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;
    
    if (!cronSecret) {
      console.error('❌ CRON_SECRET not configured in environment');
      return NextResponse.json(
        { error: 'Cron endpoint not configured' },
        { status: 500 }
      );
    }
    
    if (authHeader !== `Bearer ${cronSecret}`) {
      console.error('❌ Invalid cron secret provided');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    console.log('✅ Cron job authorized, checking overdue exits...');
    
    // ============================================================================
    // Check Overdue Exits
    // ============================================================================
    const supabase = await createClient();
    const now = new Date().toISOString();
    
    // Find all approved exits that are past their expected return time
    const { data: overdueExits, error: fetchError } = await supabase
      .from('exit_requests')
      .select(`
        id,
        student_id,
        school_id,
        expected_return_at,
        expected_duration_minutes,
        students!inner(
          full_name_ar,
          full_name_en,
          grade,
          section
        ),
        health_cards(
          extra_time_minutes
        )
      `)
      .eq('status', 'approved')
      .lt('expected_return_at', now);
    
    if (fetchError) {
      console.error('❌ Error fetching overdue exits:', fetchError);
      return NextResponse.json(
        { error: 'Failed to fetch overdue exits', details: fetchError.message },
        { status: 500 }
      );
    }
    
    if (!overdueExits || overdueExits.length === 0) {
      console.log('✅ No overdue exits found');
      return NextResponse.json({
        success: true,
        message: 'No overdue exits',
        checked: 0,
        updated: 0,
      });
    }
    
    console.log(`📊 Found ${overdueExits.length} potentially overdue exits`);
    
    // ============================================================================
    // Process Each Overdue Exit
    // ============================================================================
    const updates: any[] = [];
    const alerts: any[] = [];
    
    for (const exit of overdueExits) {
      const student = Array.isArray(exit.students) ? exit.students[0] : exit.students;
      const expectedReturn = new Date(exit.expected_return_at);
      const overdueMinutes = Math.floor((Date.now() - expectedReturn.getTime()) / 60000);
      
      // Apply health card extra time if exists
      const extraTime = exit.health_cards?.[0]?.extra_time_minutes || 0;
      const effectiveOverdueMinutes = overdueMinutes - extraTime;
      
      if (effectiveOverdueMinutes <= 0) {
        // Still within grace period
        continue;
      }
      
      // Determine overdue level
      let overdueLevel: 'yellow' | 'orange' | 'red';
      if (effectiveOverdueMinutes <= 5) {
        overdueLevel = 'yellow'; // 0-5 min: warning
      } else if (effectiveOverdueMinutes <= 10) {
        overdueLevel = 'orange'; // 5-10 min: urgent
      } else {
        overdueLevel = 'red'; // 10+ min: critical
      }
      
      // Update exit status
      updates.push({
        id: exit.id,
        status: 'overdue',
        overdue_level: overdueLevel,
      });
      
      // Create alert for critical overdue
      if (overdueLevel === 'red') {
        const studentName = student?.full_name_ar || student?.full_name_en || 'Student';
        const gradeSection = `${student?.grade}${student?.section}`;
        
        alerts.push({
          school_id: exit.school_id,
          alert_type: 'exit_overdue',
          severity: 'high',
          title: 'Student Overdue Return',
          title_ar: 'تأخر عودة طالب',
          message: `${studentName} (${gradeSection}) is ${effectiveOverdueMinutes} minutes overdue`,
          message_ar: `${studentName} (${gradeSection}) متأخر ${effectiveOverdueMinutes} دقيقة`,
          student_id: exit.student_id,
          related_entity_type: 'exit_request',
          related_entity_id: exit.id,
          metadata: {
            overdue_minutes: effectiveOverdueMinutes,
            overdue_level: overdueLevel,
            expected_return_at: exit.expected_return_at,
          },
        });
      }
    }
    
    // ============================================================================
    // Batch Update Database
    // ============================================================================
    let updatedCount = 0;
    let alertsCreated = 0;
    
    if (updates.length > 0) {
      // Update exit statuses
      for (const update of updates) {
        const { error: updateError } = await supabase
          .from('exit_requests')
          .update({
            status: update.status,
            overdue_level: update.overdue_level,
            updated_at: now,
          })
          .eq('id', update.id);
        
        if (updateError) {
          console.error(`❌ Failed to update exit ${update.id}:`, updateError);
        } else {
          updatedCount++;
        }
      }
    }
    
    if (alerts.length > 0) {
      // Create alerts
      const { error: alertError } = await supabase
        .from('alert_log')
        .insert(alerts);
      
      if (alertError) {
        console.error('❌ Failed to create alerts:', alertError);
      } else {
        alertsCreated = alerts.length;
      }
    }
    
    console.log(`✅ Cron job completed: ${updatedCount} exits updated, ${alertsCreated} alerts created`);
    
    return NextResponse.json({
      success: true,
      message: 'Overdue exits checked',
      checked: overdueExits.length,
      updated: updatedCount,
      alertsCreated,
      timestamp: now,
    });
    
  } catch (error) {

    
    console.error('❌ Cron job error:', error);
    return NextResponse.json(
      {
        error: 'Cron job failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return checkOverdueExits(request);
}

export async function POST(request: NextRequest) {
  return checkOverdueExits(request);
}
