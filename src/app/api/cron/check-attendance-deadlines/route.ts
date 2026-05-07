/**
 * Cron Job: Check Attendance Recording Deadlines
 * 
 * Runs every 5 minutes via Supabase pg_cron to:
 * 1. Check for attendance sessions past their 10-minute recording deadline
 * 2. Auto-cancel sessions where teacher didn't record attendance
 * 3. Create violation records for teachers
 * 4. Send notifications to principal, vice principal, and attendance officer
 * 
 * SECURITY: Protected by CRON_SECRET (stored in Supabase Vault)
 * 
 * Schedule: every 5 minutes
 * Triggered by: Supabase pg_cron
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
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
    
    console.log('✅ Cron job authorized, checking attendance deadlines...');
    
    // ============================================================================
    // Check and Cancel Overdue Sessions
    // ============================================================================
    const supabase = await createClient();
    
    // Call function to check and cancel overdue sessions
    const { data: cancelResult, error: cancelError } = await supabase
      .rpc('check_and_cancel_overdue_attendance_sessions');
    
    if (cancelError) {
      console.error('❌ Error checking overdue sessions:', cancelError);
      return NextResponse.json(
        { 
          error: 'Failed to check overdue sessions', 
          details: cancelError.message 
        },
        { status: 500 }
      );
    }
    
    const cancelledCount = cancelResult?.[0]?.cancelled_count || 0;
    const violationsCount = cancelResult?.[0]?.violations_created || 0;
    
    console.log(`✅ Cancelled ${cancelledCount} overdue sessions`);
    console.log(`✅ Created ${violationsCount} violation records`);
    
    // ============================================================================
    // Send Notifications for Violations
    // ============================================================================
    if (violationsCount > 0) {
      const { data: notifyResult, error: notifyError } = await supabase
        .rpc('notify_teacher_attendance_violations');
      
      if (notifyError) {
        console.error('❌ Error sending notifications:', notifyError);
        // Don't fail the whole job if notifications fail
      } else {
        const notificationsSent = notifyResult?.[0]?.notifications_sent || 0;
        console.log(`✅ Sent ${notificationsSent} notifications`);
      }
    }
    
    // ============================================================================
    // Return Summary
    // ============================================================================
    return NextResponse.json({
      success: true,
      summary: {
        cancelled_sessions: cancelledCount,
        violations_created: violationsCount,
        timestamp: new Date().toISOString(),
      },
    });
    
  } catch (error) {
    console.error('❌ Cron job error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
