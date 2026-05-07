import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  getAttendanceOfficerDashboard,
  getFirstPeriodAbsences,
  getGradeAttendanceRates,
  getTeacherScanStatus,
} from '@/lib/api/server/queries/attendance-officer';
import { isAttendanceOfficerRole } from '@/lib/attendance/attendance-officer-policy';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const revalidate = 60; // Cache for 60s

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('role:active_role, school_id, full_name_ar, full_name_en, is_active')
      .eq('auth_user_id', user.id)
      .single() as {
        data: {
          role: string;
          school_id: string | null;
          full_name_ar?: string | null;
          full_name_en?: string | null;
          is_active?: boolean | null;
        } | null;
      };

    if (!userData?.is_active || !userData.school_id || !isAttendanceOfficerRole(userData.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const [dashboardResult, teacherScanResult, gradeRatesResult, firstPeriodResult] = await Promise.all([
      getAttendanceOfficerDashboard(),
      getTeacherScanStatus(),
      getGradeAttendanceRates(),
      getFirstPeriodAbsences(),
    ]);

    const queryError = dashboardResult.error || teacherScanResult.error || gradeRatesResult.error || firstPeriodResult.error;
    if (queryError) {
      console.error('[attendance-officer/dashboard] Query errors:', {
        dashboard: dashboardResult.error,
        teacherScan: teacherScanResult.error,
        gradeRates: gradeRatesResult.error,
        firstPeriod: firstPeriodResult.error,
      });
      return NextResponse.json({ error: queryError }, { status: 500 });
    }

    return NextResponse.json({
      schoolId: userData.school_id,
      userName: userData.full_name_ar || userData.full_name_en || 'Attendance Officer',
      initialStats: dashboardResult.data,
      teacherScans: teacherScanResult.data,
      gradeRates: gradeRatesResult.data,
      firstPeriodAbsences: firstPeriodResult.data,
    });
  } catch (error) {

    console.error('Attendance officer dashboard API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
