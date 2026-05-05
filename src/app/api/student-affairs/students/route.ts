import { NextRequest, NextResponse } from 'next/server';
import {
  getCurrentUserContext,
  getStudentsForRole,
} from '@/lib/api/server/queries/student-affairs';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUserContext();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = request.nextUrl;
    const search = searchParams.get('search') || undefined;
    const grade = searchParams.get('grade') || undefined;
    const section = searchParams.get('section') || undefined;
    const classId = searchParams.get('class_id') || undefined;

    const students = await getStudentsForRole(user, {
      search,
      grade,
      section,
      classId,
    });

    return NextResponse.json({ data: students });
  } catch (error) {

    console.error('Student Affairs students API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
