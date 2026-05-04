/**
 * Student Status Checker (Hallway Checker)
 * Checks if a student should be where they are
 */

import { createClient } from '@/lib/supabase/server';
import { resolveStudentFromCardQr } from './qr-resolver';

export interface StudentStatusContext {
  teacherId: string;
  schoolId: string;
  location: string;
  checkTime?: string; // ISO timestamp, defaults to now
}

export interface StudentStatusResult {
  ok: boolean;
  result:
    | 'status_checked'
    | 'should_be_in_class'
    | 'has_valid_exit'
    | 'has_health_card'
    | 'invalid_qr'
    | 'student_not_found'
    | 'error';
  message: string;
  messageAr: string;
  student?: {
    id: number;
    name: string;
    nameAr: string;
    className: string;
    photoUrl?: string;
  };
  status?: {
    currentStatus: 'in_class' | 'on_exit' | 'with_health_card' | 'unauthorized';
    shouldBeInClass: boolean;
    hasActiveExit: boolean;
    hasHealthCard: boolean;
    exitDetails?: {
      destination: string;
      destinationAr: string;
      expectedReturnAt: string;
      isOverdue: boolean;
      minutesRemaining: number;
    };
    healthCardDetails?: {
      conditionType: string;
      allowBathroomAnyTime: boolean;
      extraTimeMinutes: number;
    };
    currentPeriod?: {
      periodNumber: number;
      periodName: string;
      subject?: string;
      teacher?: string;
    };
  };
}

/**
 * Check student status from QR scan
 */
export async function checkStudentStatus(
  rawPayload: string,
  context: StudentStatusContext
): Promise<StudentStatusResult> {
  try {
    const supabase = await createClient();
    const checkTime = context.checkTime || new Date().toISOString();
    
    // Resolve student
    const resolution = await resolveStudentFromCardQr(rawPayload, context.schoolId);
    
    if (!resolution.ok || !resolution.student) {
      return {
        ok: false,
        result: resolution.result as any,
        message: resolution.message,
        messageAr: 'خطأ في قراءة البطاقة',
      };
    }
    
    const student = resolution.student;
    
    // Check for active exit request
    const { data: activeExit } = await supabase
      .from('exit_requests')
      .select(`
        id,
        status,
        expected_return_at,
        destination_id,
        exit_destinations:destination_id (
          name_en,
          name_ar
        )
      `)
      .eq('student_id', student.id)
      .eq('school_id', context.schoolId)
      .in('status', ['approved', 'outside'])
      .order('requested_at', { ascending: false })
      .limit(1)
      .single();
    
    const destination = activeExit && (Array.isArray(activeExit.exit_destinations) ? activeExit.exit_destinations[0] : activeExit.exit_destinations);
    
    // Check for active health card
    const { data: healthCard } = await supabase
      .from('health_cards')
      .select('id, condition_type, allow_bathroom_any_time, extra_time_minutes')
      .eq('student_id', student.id)
      .eq('school_id', context.schoolId)
      .eq('is_active', true)
      .gte('expires_at', checkTime)
      .single();
    
    // Get current period
    const { data: currentPeriod } = await supabase
      .rpc('get_current_period', {
        p_school_id: context.schoolId,
        p_current_time: checkTime.split('T')[1].substring(0, 8), // HH:MM:SS
        p_day_of_week: new Date(checkTime).getDay(),
      })
      .single();
    
    // Determine status
    const hasActiveExit = !!(activeExit && activeExit.status === 'outside');
    const hasHealthCard = !!healthCard;
    
    let currentStatus: 'in_class' | 'on_exit' | 'with_health_card' | 'unauthorized';
    let shouldBeInClass = true;
    let message = '';
    let messageAr = '';
    
    if (hasActiveExit) {
      currentStatus = 'on_exit';
      shouldBeInClass = false;
      
      const expectedReturn = new Date(activeExit.expected_return_at!);
      const now = new Date(checkTime);
      const minutesRemaining = Math.floor((expectedReturn.getTime() - now.getTime()) / 60000);
      const isOverdue = minutesRemaining < 0;
      
      if (isOverdue) {
        message = `Student is OVERDUE from ${destination?.name_en || 'exit'} by ${Math.abs(minutesRemaining)} minutes`;
        messageAr = `الطالب متأخر عن العودة من ${destination?.name_ar || 'الخروج'} بمقدار ${Math.abs(minutesRemaining)} دقيقة`;
      } else {
        message = `Student has valid exit to ${destination?.name_en || 'destination'}. Expected back in ${minutesRemaining} minutes`;
        messageAr = `الطالب لديه إذن خروج صالح إلى ${destination?.name_ar || 'الوجهة'}. العودة المتوقعة بعد ${minutesRemaining} دقيقة`;
      }
    } else if (hasHealthCard && (healthCard.allow_bathroom_any_time ?? false)) {
      currentStatus = 'with_health_card';
      shouldBeInClass = false;
      message = `Student has health card: ${healthCard.condition_type}. Allowed bathroom access anytime`;
      messageAr = `الطالب لديه بطاقة صحية: ${healthCard.condition_type}. مسموح له بالذهاب للحمام في أي وقت`;
    } else {
      currentStatus = 'unauthorized';
      shouldBeInClass = true;
      message = `Student should be in class. No valid exit or health card found`;
      messageAr = `يجب أن يكون الطالب في الفصل. لا يوجد إذن خروج أو بطاقة صحية صالحة`;
    }
    
    return {
      ok: true,
      result: 'status_checked',
      message,
      messageAr,
      student: {
        id: student.id,
        name: student.name,
        nameAr: student.nameAr,
        className: student.className,
        photoUrl: student.photoUrl,
      },
      status: {
        currentStatus,
        shouldBeInClass,
        hasActiveExit,
        hasHealthCard,
        exitDetails: hasActiveExit && activeExit ? {
          destination: destination?.name_en || 'Unknown',
          destinationAr: destination?.name_ar || 'غير معروف',
          expectedReturnAt: activeExit.expected_return_at!,
          isOverdue: new Date(activeExit.expected_return_at!) < new Date(checkTime),
          minutesRemaining: Math.floor((new Date(activeExit.expected_return_at!).getTime() - new Date(checkTime).getTime()) / 60000),
        } : undefined,
        healthCardDetails: hasHealthCard && healthCard ? {
          conditionType: healthCard.condition_type,
          allowBathroomAnyTime: healthCard.allow_bathroom_any_time ?? false,
          extraTimeMinutes: healthCard.extra_time_minutes || 0,
        } : undefined,
        currentPeriod: currentPeriod ? {
          periodNumber: (currentPeriod as any).period_number,
          periodName: (currentPeriod as any).period_name,
        } : undefined,
      },
    };
  } catch (error) {
    console.error('Student status check error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ أثناء التحقق من حالة الطالب',
    };
  }