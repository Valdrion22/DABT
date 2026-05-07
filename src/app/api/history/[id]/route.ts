/**
 * History Detail API Route
 * Server-side endpoint for individual history event details
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAttendanceDetailById } from '@/lib/api/history';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  try {
    const { id } = await params;
    const detail = await getAttendanceDetailById(id);

    if (!detail) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: detail });
  } catch (error) {

    console.error('History detail API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch event detail' },
      { status: 500 }
    );
  }
}
