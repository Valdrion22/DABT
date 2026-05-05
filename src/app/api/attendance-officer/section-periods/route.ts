import { NextRequest, NextResponse } from 'next/server';
import { getSectionPeriodAttendance } from '@/lib/api/server/queries/attendance-officer';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const grade = searchParams.get('grade');
    const section = searchParams.get('section');
    const date = searchParams.get('date');
    
    if (!grade || !section) {
      return NextResponse.json({ error: 'Grade and section required' }, { status: 400 });
    }
    
    const result = await getSectionPeriodAttendance(
      parseInt(grade),
      section,
      date || undefined
    );
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    
    return NextResponse.json({ data: result.data, error: null });
  } catch (error) {

    console.error('Section periods API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
