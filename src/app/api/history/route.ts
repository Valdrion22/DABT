/**
 * History API Route
 * Server-side endpoint for history data
 */

import { NextRequest, NextResponse } from 'next/server';
import { getHistoryEvents } from '@/lib/api/history';
import type { HistoryFilters } from '@/lib/api/history/types';
import { createClient } from '@/lib/supabase/server';

const LEADERSHIP_ROLES = ['admin', 'principal', 'assistant_principal', 'vice_principal', 'student_affairs'] as const;

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: userData } = await supabase
      .from('users')
      .select('id, school_id, role')
      .eq('id', user.id)
      .single();

    if (!userData?.school_id) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const requestedTeacherId = searchParams.get('teacherId');
    const isLeadership = LEADERSHIP_ROLES.includes(userData.role as (typeof LEADERSHIP_ROLES)[number]);
    const effectiveTeacherId = isLeadership ? requestedTeacherId || undefined : user.id;

    const filters: HistoryFilters = {
      dateRange: (searchParams.get('dateRange') as 'today' | 'week' | 'month') || 'today',
      eventType: searchParams.get('eventType') as any,
      teacherId: effectiveTeacherId,
      schoolId: userData.school_id,
    };

    const events = await getHistoryEvents(filters);

    return NextResponse.json({ success: true, data: events });
  } catch (error) {
    console.error('History API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch history events' },
      { status: 500 }
    );
  }
}
