import { NextRequest, NextResponse } from 'next/server';
import { searchStudentAbsences } from '@/lib/api/server/queries/attendance-officer';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';
    
    if (query.length < 2) {
      return NextResponse.json({ data: [], error: null });
    }
    
    const result = await searchStudentAbsences(query);
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    
    return NextResponse.json({ data: result.data, error: null });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
