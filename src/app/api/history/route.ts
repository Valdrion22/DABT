/**
 * History API Route
 * Server-side endpoint for history data
 */

import { NextRequest, NextResponse } from 'next/server';
import { getHistoryEvents } from '@/lib/api/history';
import type { HistoryFilters } from '@/lib/api/history/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    const filters: HistoryFilters = {
      dateRange: (searchParams.get('dateRange') as 'today' | 'week' | 'month') || 'today',
      eventType: searchParams.get('eventType') as any,
      teacherId: searchParams.get('teacherId') || undefined,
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
