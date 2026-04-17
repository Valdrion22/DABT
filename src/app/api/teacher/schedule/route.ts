/**
 * Teacher Schedule API Route
 * Lightweight API endpoint using the schedule service
 */

import { NextRequest, NextResponse } from 'next/server';
import { getDailySchedule } from '@/lib/schedule';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get('teacherId');
    const dateStr = searchParams.get('date');
    
    if (!teacherId) {
      return NextResponse.json(
        { error: 'teacherId is required' },
        { status: 400 }
      );
    }
    
    const date = dateStr ? new Date(dateStr) : new Date();
    
    // Get schedule using the service
    const schedule = await getDailySchedule(teacherId, date);
    
    // Transform to legacy format for backward compatibility
    const legacySchedule = schedule.classes.map(cls => ({
      id: cls.session.id,
      period_number: cls.session.period.number,
      period_name: cls.session.period.name,
      start_time: cls.session.period.time.start,
      end_time: cls.session.period.time.end,
      subject: cls.session.subject,
      grade: cls.session.grade,
      section: cls.session.section,
      room: cls.session.room,
      session_id: cls.attendance?.sessionId || null,
      attendance_taken: !!cls.attendance,
      present_count: cls.attendance?.present || 0,
      absent_count: cls.attendance?.absent || 0,
      late_count: cls.attendance?.late || 0,
      total_students: cls.attendance?.total || 0,
      status: cls.status,
    }));
    
    return NextResponse.json({
      schedule: legacySchedule,
      stats: schedule.stats,
      date: schedule.date.toISOString(),
      dayOfWeek: schedule.dayOfWeek,
    });
  } catch (error) {
    console.error('❌ Schedule API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch schedule' },
      { status: 500 }
    );
  }
}
