/**
 * Teacher Context API
 * Returns smart context for teacher's current situation
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSmartContext } from '@/lib/intelligence/context-engine';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const teacherId = searchParams.get('teacherId');
    
    if (!teacherId) {
      return NextResponse.json(
        { error: 'teacherId is required' },
        { status: 400 }
      );
    }
    
    const context = await getSmartContext(teacherId, {
      includeStudents: false,
    });
    
    return NextResponse.json(context);
  } catch (error) {

    console.error('Error getting teacher context:', error);
    return NextResponse.json(
      { error: 'Failed to get context' },
      { status: 500 }
    );
  }
}
