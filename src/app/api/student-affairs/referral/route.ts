/**
 * Student Affairs Referral API
 * 
 * Teachers can send students to Student Affairs
 * Creates movement/referral record with expected arrival tracking
 */

import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const CreateReferralSchema = z.object({
  studentId: z.string().uuid(),
  reason: z.enum(['no_permission', 'overdue_exit', 'behavior_issue', 'health_concern', 'other']),
  reasonDetails: z.string().max(500).optional(),
  location: z.string().max(100).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
});

const ConfirmArrivalSchema = z.object({
  referralId: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (!user || authError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Get user role and school
    const { data: userData } = await supabase
      .from('profiles')
      .select('active_role, school_id')
      .eq('auth_user_id', user.id)
      .single() as any;
    
    if (!userData || !userData.school_id) {
      return NextResponse.json({ error: 'User data not found' }, { status: 403 });
    }
    
    // Only teachers and leadership can create referrals
    const allowedRoles = ['teacher', 'principal', 'vice_principal', 'yard_supervisor'];
    if (!allowedRoles.includes(userData.active_role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }
    
    const schoolId = userData.school_id;
    const body = await request.json();
    const validated = CreateReferralSchema.parse(body);
    
    // Verify student exists and belongs to school
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, full_name_en, full_name_ar, grade, section')
      .eq('id', validated.studentId)
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .single();
    
    if (studentError || !student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }
    
    // Calculate expected arrival (5 minutes from now)
    const now = new Date();
    const expectedArrival = new Date(now.getTime() + 5 * 60000);
    
    // Create referral record
    const { data: referral, error: referralError } = await supabase
      .from('student_affairs_referrals')
      .insert({
        school_id: schoolId,
        student_id: validated.studentId,
        referred_by_user_id: user.id,
        reason: validated.reason,
        reason_details: validated.reasonDetails,
        location: validated.location,
        priority: validated.priority,
        status: 'pending_arrival',
        referred_at: now.toISOString(),
        expected_arrival_at: expectedArrival.toISOString(),
      })
      .select()
      .single();
    
    if (referralError) {
      console.error('Create referral error:', referralError);
      return NextResponse.json({ error: 'Failed to create referral' }, { status: 500 });
    }
    
    // Create alert for Student Affairs
    await supabase
      .from('alert_log')
      .insert({
        school_id: schoolId,
        alert_type: 'student_referral',
        severity: validated.priority === 'urgent' ? 'critical' : validated.priority === 'high' ? 'high' : 'medium',
        title: `Student Referral: ${student.full_name_en}`,
        title_ar: `إحالة طالب: ${student.full_name_ar}`,
        message: `${student.full_name_en} (Grade ${student.grade}-${student.section}) referred to Student Affairs`,
        message_ar: `${student.full_name_ar} (الصف ${student.grade}-${student.section}) تم إحالته إلى شؤون الطلاب`,
        student_id: validated.studentId,
        teacher_id: user.id,
        related_entity_type: 'student_affairs_referral',
        related_entity_id: referral.id,
        is_read: false,
        is_resolved: false,
      });
    
    return NextResponse.json({
      success: true,
      referral: {
        id: referral.id,
        studentName: student.full_name_en,
        expectedArrival: expectedArrival.toISOString(),
        status: 'pending_arrival',
      },
    });
  } catch (error) {

    console.error('Referral API error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (!user || authError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Get user role and school
    const { data: userData } = await supabase
      .from('profiles')
      .select('active_role, school_id')
      .eq('auth_user_id', user.id)
      .single() as any;
    
    if (!userData || !userData.school_id) {
      return NextResponse.json({ error: 'User data not found' }, { status: 403 });
    }
    
    // Only Student Affairs can confirm arrival
    if (userData.active_role !== 'student_affairs' && userData.active_role !== 'principal' && userData.active_role !== 'vice_principal') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }
    
    const schoolId = userData.school_id;
    const body = await request.json();
    const validated = ConfirmArrivalSchema.parse(body);
    
    // Get referral
    const { data: referral, error: referralError } = await supabase
      .from('student_affairs_referrals')
      .select('*')
      .eq('id', validated.referralId)
      .eq('school_id', schoolId)
      .single();
    
    if (referralError || !referral) {
      return NextResponse.json({ error: 'Referral not found' }, { status: 404 });
    }
    
    if (referral.status !== 'pending_arrival') {
      return NextResponse.json({ error: 'Referral already processed' }, { status: 400 });
    }
    
    const now = new Date();
    const expectedArrival = new Date(referral.expected_arrival_at);
    const delayMinutes = Math.max(0, Math.floor((now.getTime() - expectedArrival.getTime()) / 60000));
    
    // Update referral
    const { error: updateError } = await supabase
      .from('student_affairs_referrals')
      .update({
        status: 'arrived',
        arrived_at: now.toISOString(),
        delay_minutes: delayMinutes,
        received_by_user_id: user.id,
      })
      .eq('id', validated.referralId);
    
    if (updateError) {
      console.error('Update referral error:', updateError);
      return NextResponse.json({ error: 'Failed to update referral' }, { status: 500 });
    }
    
    // Mark alert as resolved
    await supabase
      .from('alert_log')
      .update({
        is_resolved: true,
        resolved_at: now.toISOString(),
        resolved_by: user.id,
      })
      .eq('related_entity_type', 'student_affairs_referral')
      .eq('related_entity_id', validated.referralId);
    
    return NextResponse.json({
      success: true,
      delayMinutes,
      arrivedAt: now.toISOString(),
    });
  } catch (error) {

    console.error('Confirm arrival API error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
