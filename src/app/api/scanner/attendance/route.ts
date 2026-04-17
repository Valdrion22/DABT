import { NextRequest, NextResponse } from 'next/server';
import { saveAttendance, type ClassSessionData } from '@/lib/api/attendance-session';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, studentIds, classData } = body;

    if (!studentIds || !Array.isArray(studentIds)) {
      return NextResponse.json(
        { success: false, message: 'Invalid student IDs' },
        { status: 400 }
      );
    }

    const result = await saveAttendance(
      sessionId || null,
      studentIds,
      classData as ClassSessionData | undefined
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}
