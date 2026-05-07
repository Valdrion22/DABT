import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user data
    const { data: userData } = await supabase
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Only principal, vice_principal, and admin can access analytics
    if (!['principal', 'vice_principal', 'admin'].includes(userData.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get('period') || 'week';

    // Calculate date range based on period
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case 'week':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(endDate.getMonth() - 1);
        break;
      case 'term':
        startDate.setMonth(endDate.getMonth() - 3);
        break;
    }

    // Fetch analytics data in parallel
    const [
      { data: attendanceData },
      { data: behaviorData },
      { data: exitData },
      { data: riskData }
    ] = await Promise.all([
      // Attendance trends
      supabase
        .from('attendance_daily_summary')
        .select('date, computed_status')
        .eq('school_id', userData.school_id)
        .gte('date', startDate.toISOString().split('T')[0])
        .lte('date', endDate.toISOString().split('T')[0]),
      
      // Behavior incidents
      supabase
        .from('behavior_records')
        .select('incident_time, severity_level, violation_category')
        .eq('school_id', userData.school_id)
        .gte('incident_time', startDate.toISOString())
        .lte('incident_time', endDate.toISOString()),
      
      // Exit requests
      supabase
        .from('exit_requests')
        .select('requested_at, destination_id, status')
        .eq('school_id', userData.school_id)
        .gte('requested_at', startDate.toISOString())
        .lte('requested_at', endDate.toISOString()),
      
      // High-risk students
      supabase
        .from('students')
        .select('id, risk_score')
        .eq('school_id', userData.school_id)
        .eq('is_active', true)
        .gte('risk_score', 0.5)
    ]);

    // Process attendance trends
    const attendanceTrends = processAttendanceTrends(attendanceData || []);
    
    // Process behavior analysis
    const behaviorAnalysis = processBehaviorData(behaviorData || []);
    
    // Process exit patterns
    const exitPatterns = processExitData(exitData || []);
    
    // Process risk indicators
    const riskIndicators = processRiskData(riskData || []);

    return NextResponse.json({
      period,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      attendanceTrends,
      behaviorAnalysis,
      exitPatterns,
      riskIndicators,
    });
  } catch (error) {

    console.error('Analytics API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function processAttendanceTrends(data: any[]) {
  const byDate: Record<string, { present: number; late: number; absent: number; excused: number }> = {};
  
  data.forEach(record => {
    if (!byDate[record.date]) {
      byDate[record.date] = { present: 0, late: 0, absent: 0, excused: 0 };
    }
    byDate[record.date][record.computed_status as keyof typeof byDate[string]]++;
  });
  
  return Object.entries(byDate).map(([date, counts]) => ({
    date,
    ...counts,
    total: counts.present + counts.late + counts.absent + counts.excused,
    rate: counts.present + counts.late > 0 
      ? Math.round(((counts.present + counts.late) / (counts.present + counts.late + counts.absent + counts.excused)) * 100)
      : 0,
  }));
}

function processBehaviorData(data: any[]) {
  const bySeverity: Record<string, number> = {};
  const byCategory: Record<string, number> = {};
  
  data.forEach(incident => {
    bySeverity[incident.severity_level] = (bySeverity[incident.severity_level] || 0) + 1;
    byCategory[incident.violation_category] = (byCategory[incident.violation_category] || 0) + 1;
  });
  
  return {
    total: data.length,
    bySeverity,
    byCategory,
  };
}

function processExitData(data: any[]) {
  const byDestination: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  
  data.forEach(exit => {
    byDestination[exit.destination_id || 'unknown'] = (byDestination[exit.destination_id || 'unknown'] || 0) + 1;
    byStatus[exit.status] = (byStatus[exit.status] || 0) + 1;
  });
  
  return {
    total: data.length,
    byDestination,
    byStatus,
  };
}

function processRiskData(data: any[]) {
  return {
    total: data.length,
    highRisk: data.filter(s => s.risk_score >= 0.7).length,
    mediumRisk: data.filter(s => s.risk_score >= 0.5 && s.risk_score < 0.7).length,
  };
}
