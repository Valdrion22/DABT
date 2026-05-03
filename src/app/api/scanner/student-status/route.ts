/**
 * Student Live Status API
 * 
 * Returns real-time student status for hallway QR scans
 * Shows: current location, exit status, health permissions, expected class
 */

import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export interface StudentLiveStatus {
  student: {
    id: number;
    nameEn: string;
    nameAr: string;
    grade: string;
    section: string;
    photoUrl?: string;
  };
  currentStatus: 'in_class' | 'on_exit' | 'overdue_exit' | 'no_permission' | 'health_card_active' | 'unknown';
  currentPeriod?: {
    periodNumber: number;
    periodName: string;
    expectedClass?: string;
    expectedTeacher?: string;
    expectedRoom?: string;
  };
  activeExit?: {
    id: string;
    destination: string;
    approvedBy: string;
    approvedByName: string;
    exitTime: string;
    expectedReturn: string;
    remainingMinutes: number;
    isOverdue: boolean;
    overdueMinutes?: number;
    requiresScanReturn: boolean;
  };
  healthCard?: {
    id: string;
    conditionType: string;
    allowEarlyDismissal: boolean;
    allowAssemblyEntry: boolean;
    allowRecessEntry: boolean;
    extraTimeMinutes: number;
    allowBathroomAnyTime?: boolean;
    allowMultipleExitsWithoutMisuseFlag?: boolean;
    allowTwoExtraBathroomExits?: boolean;
    allowEarlyBuildingEntry?: boolean;
    allowLeave5MinBeforeRecess?: boolean;
    allowLeave5MinBeforeSchoolEnd?: boolean;
    teacherVisibleNote?: string | null;
    isActive: boolean;
  };
  allowedActions: Array<'return_to_class' | 'send_to_student_affairs' | 'create_alert' | 'view_details'>;
  warningLevel?: 'none' | 'yellow' | 'orange' | 'red';
  warningMessage?: string;
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (!user || authError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Get user role and school
    const { data: userData } = await supabase
      .from('users')
      .select('role, school_id')
      .eq('id', user.id)
      .single() as any;
    
    if (!userData || !userData.school_id) {
      return NextResponse.json({ error: 'User data not found' }, { status: 403 });
    }
    
    // Only teachers, student affairs, and leadership can scan
    const allowedRoles = ['teacher', 'principal', 'vice_principal', 'student_affairs', 'yard_supervisor'];
    if (!allowedRoles.includes(userData.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }
    
    const schoolId = userData.school_id;
    const searchParams = request.nextUrl.searchParams;
    const studentId = searchParams.get('studentId');
    const qrToken = searchParams.get('qrToken');
    
    if (!studentId && !qrToken) {
      return NextResponse.json({ error: 'studentId or qrToken required' }, { status: 400 });
    }
    
    // Get student
    let studentQuery = supabase
      .from('students')
      .select('*')
      .eq('school_id', schoolId)
      .eq('is_active', true);
    
    if (studentId) {
      studentQuery = studentQuery.eq('id', parseInt(studentId));
    } else if (qrToken) {
      // Parse QR token (format: STUDENT:{id} or JSON)
      let parsedId: number | null = null;
      try {
        const parsed = JSON.parse(qrToken);
        parsedId = parsed.person_id || parsed.id;
      } catch {
        const match = qrToken.match(/STUDENT:(\d+)/);
        if (match) parsedId = parseInt(match[1]);
      }
      
      if (!parsedId) {
        return NextResponse.json({ error: 'Invalid QR token' }, { status: 400 });
      }
      
      studentQuery = studentQuery.eq('id', parsedId);
    }
    
    const { data: student, error: studentError } = await studentQuery.single();
    
    if (studentError || !student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }
    
    // Get current period from schedule
    const now = new Date();
    const dayOfWeek = now.getDay();
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM
    
    const { data: currentPeriod } = await supabase
      .from('schedule_templates')
      .select('*')
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .eq('day_of_week', dayOfWeek)
      .lte('start_time', currentTime)
      .gte('end_time', currentTime)
      .maybeSingle();
    
    // Get active exit
    const { data: activeExit } = await supabase
      .from('exit_requests')
      .select(`
        *,
        exit_destinations (name_en, name_ar),
        teachers:requested_by (full_name_en, full_name_ar)
      `)
      .eq('student_id', student.id)
      .eq('school_id', schoolId)
      .in('status', ['approved', 'overdue'])
      .gte('expected_return_at', now.toISOString())
      .order('requested_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    
    // Get health card
    const { data: healthCard } = await supabase
      .from('health_cards')
      .select('*')
      .eq('student_id', student.id)
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .gte('expires_at', now.toISOString())
      .maybeSingle();
    
    // Determine status
    let currentStatus: StudentLiveStatus['currentStatus'] = 'unknown';
    let warningLevel: StudentLiveStatus['warningLevel'] = 'none';
    let warningMessage: string | undefined;
    let allowedActions: StudentLiveStatus['allowedActions'] = ['view_details'];
    
    if (activeExit) {
      const expectedReturn = new Date(activeExit.expected_return_at);
      const remainingMs = expectedReturn.getTime() - now.getTime();
      const remainingMinutes = Math.floor(remainingMs / 60000);
      
      if (activeExit.status === 'overdue') {
        currentStatus = 'overdue_exit';
        warningLevel = 'red';
        warningMessage = `Student overdue by ${Math.abs(remainingMinutes)} minutes`;
        allowedActions = ['return_to_class', 'send_to_student_affairs', 'create_alert'];
      } else {
        currentStatus = 'on_exit';
        if (remainingMinutes < 5) {
          warningLevel = 'yellow';
          warningMessage = `Return expected in ${remainingMinutes} minutes`;
        }
        allowedActions = ['return_to_class', 'view_details'];
      }
    } else if (healthCard) {
      currentStatus = 'health_card_active';
      allowedActions = ['view_details'];
    } else if (currentPeriod) {
      // Student should be in class
      currentStatus = 'no_permission';
      warningLevel = 'orange';
      warningMessage = 'Student outside class without permission';
      allowedActions = ['return_to_class', 'send_to_student_affairs', 'create_alert'];
    } else {
      // Break time or outside school hours
      currentStatus = 'in_class';
      allowedActions = ['view_details'];
    }
    
    // Build response
    const response: StudentLiveStatus = {
      student: {
        id: student.id,
        nameEn: student.full_name_en,
        nameAr: student.full_name_ar,
        grade: student.grade,
        section: student.section,
        photoUrl: student.photo_url,
      },
      currentStatus,
      currentPeriod: currentPeriod ? {
        periodNumber: currentPeriod.period_number,
        periodName: currentPeriod.period_name,
      } : undefined,
      activeExit: activeExit ? {
        id: activeExit.id,
        destination: (activeExit as any).exit_destinations?.name_en || activeExit.destination_custom,
        approvedBy: activeExit.requested_by,
        approvedByName: (activeExit as any).teachers?.full_name_en || 'Unknown',
        exitTime: activeExit.requested_at,
        expectedReturn: activeExit.expected_return_at,
        remainingMinutes: Math.floor((new Date(activeExit.expected_return_at).getTime() - now.getTime()) / 60000),
        isOverdue: activeExit.status === 'overdue',
        overdueMinutes: activeExit.status === 'overdue' 
          ? Math.floor((now.getTime() - new Date(activeExit.expected_return_at).getTime()) / 60000)
          : undefined,
        requiresScanReturn: activeExit.requires_scan_return,
      } : undefined,
      healthCard: healthCard ? {
        id: healthCard.id,
        conditionType: healthCard.condition_type,
        allowEarlyDismissal:
          !!healthCard.allow_leave_5_min_before_school_end || !!healthCard.allow_early_dismissal,
        allowAssemblyEntry:
          !!healthCard.allow_early_building_entry || !!healthCard.allow_assembly_entry,
        allowRecessEntry:
          !!healthCard.allow_leave_5_min_before_recess || !!healthCard.allow_recess_entry,
        extraTimeMinutes: healthCard.extra_time_minutes,
        allowBathroomAnyTime: !!healthCard.allow_bathroom_any_time,
        allowMultipleExitsWithoutMisuseFlag:
          !!healthCard.allow_multiple_exits_without_misuse_flag,
        allowTwoExtraBathroomExits: !!healthCard.allow_two_extra_bathroom_exits,
        allowEarlyBuildingEntry: !!healthCard.allow_early_building_entry,
        allowLeave5MinBeforeRecess: !!healthCard.allow_leave_5_min_before_recess,
        allowLeave5MinBeforeSchoolEnd:
          !!healthCard.allow_leave_5_min_before_school_end,
        teacherVisibleNote: healthCard.teacher_visible_note ?? null,
        isActive: healthCard.is_active,
      } : undefined,
      allowedActions,
      warningLevel,
      warningMessage,
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Student status API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
