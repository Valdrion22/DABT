import { NextRequest, NextResponse } from 'next/server';
import { generateCardTokens } from '@/lib/api/server/mutations/student-affairs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const studentIds = body?.student_ids;

    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'student_ids is required' },
        { status: 400 }
      );
    }

    const result = await generateCardTokens(studentIds);

    if (!result.success) {
      const status =
        result.error === 'UNAUTHORIZED'
          ? 401
          : result.error === 'FORBIDDEN'
          ? 403
          : 400;
      return NextResponse.json(result, { status });
    }

    return NextResponse.json(result);
  } catch (error) {

    console.error('Generate tokens API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
