import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ studentId: string }> }
) {
  const params = await context.params;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || !['principal', 'vice_principal', 'admin'].includes(userData.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const studentId = parseInt(params.studentId);
    const schoolId = userData.school_id;

    // Get student info
    const { data: student } = await supabase
      .from('students')
      .select('*')
      .eq('id', studentId)
      .eq('school_id', schoolId)
      .single();

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Get all timeline data in parallel
    const [attendance, exits, behavior, healthCards] = await Promise.all([
      // Attendance logs
      supabase
        .from('attendance_records')
        .select('*')
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .order('scanned_at', { ascending: false })
        .limit(100),
      
      // Exit requests
      supabase
        .from('exit_requests')
        .select(`
          *,
          exit_destinations (name_en, name_ar)
        `)
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .order('requested_at', { ascending: false })
        .limit(100),
      
      // Behavior incidents
      supabase
        .from('behavior_records')
        .select('*')
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .order('incident_time', { ascending: false })
        .limit(100),
      
      // Health cards
      supabase
        .from('health_cards')
        .select('*')
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .order('created_at', { ascending: false }),
    ]);

    // Build unified timeline
    const timeline: any[] = [];

    // Add attendance events
    for (const log of attendance.data || []) {
      timeline.push({
        id: `attendance-${log.id}`,
        type: 'attendance',
        timestamp: log.scanned_at,
        title: `Attendance: ${log.status}`,
        description: `Marked ${log.status} at ${log.scanner_location || 'unknown location'}`,
        metadata: {
          status: log.status,
          location: log.scanner_location,
          late_minutes: log.late_minutes,
        },
      });
    }

    // Add exit events
    for (const exit of exits.data || []) {
      timeline.push({
        id: `exit-${exit.id}`,
        type: 'exits',
        timestamp: exit.requested_at,
        title: `Exit Request: ${exit.status}`,
        description: `Destination: ${exit.exit_destinations?.name_en || 'Unknown'}`,
        metadata: {
          status: exit.status,
          duration: exit.expected_duration_minutes,
          overdue: exit.overdue_level,
          returned: exit.returned_at ? 'Yes' : 'No',
        },
      });
    }

    // Add behavior events
    for (const incident of behavior.data || []) {
      timeline.push({
        id: `behavior-${incident.id}`,
        type: 'behavior',
        timestamp: incident.incident_time,
        title: `Behavior: ${incident.type} (${incident.severity_level})`,
        description: incident.description || incident.incident_type,
        metadata: {
          type: incident.type,
          severity: incident.severity_level,
          category: incident.category,
          resolved: incident.resolution_status,
        },
      });
    }

    // Add health card events
    for (const card of healthCards.data || []) {
      timeline.push({
        id: `card-${card.id}`,
        type: 'cards',
        timestamp: card.created_at,
        title: `Health Card: ${card.condition_type}`,
        description: card.condition_details || 'Health card issued',
        metadata: {
          condition: card.condition_type,
          active: card.is_active,
          expires: card.expires_at,
          privileges: [
            card.allow_early_dismissal && 'Early Dismissal',
            card.allow_assembly_entry && 'Assembly Entry',
            card.allow_recess_entry && 'Recess Entry',
          ].filter(Boolean).join(', '),
        },
      });
    }

    // Sort by timestamp descending
    timeline.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // Calculate stats
    const stats = {
      total_attendance: attendance.data?.length || 0,
      attendance_rate: attendance.data 
        ? Math.round((attendance.data.filter(a => a.status === 'present').length / attendance.data.length) * 100)
        : 0,
      total_exits: exits.data?.length || 0,
      overdue_exits: exits.data?.filter(e => e.status === 'overdue').length || 0,
      total_incidents: behavior.data?.length || 0,
      negative_incidents: behavior.data?.filter(b => b.type === 'negative').length || 0,
      active_health_cards: healthCards.data?.filter(c => c.is_active).length || 0,
    };

    return NextResponse.json({
      student,
      timeline,
      stats,
    });
  } catch (error) {

    console.error('Error fetching student timeline:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
