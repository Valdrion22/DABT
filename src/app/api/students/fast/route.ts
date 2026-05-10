import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Fast Student Search API
 * Uses optimized RPC function with materialized view for instant results
 * 
 * Query Parameters:
 * - search: Search term (name or ID)
 * - grade: Grade name filter
 * - section: Section name filter
 * - limit: Max results (default 500)
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's school ID
    const { data: profile } = await supabase
      .from('profiles')
      .select('school_id')
      .eq('auth_user_id', user.id)
      .maybeSingle();

    if (!profile?.school_id) {
      return NextResponse.json(
        { error: 'School not found' },
        { status: 404 }
      );
    }

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const searchTerm = searchParams.get('search') || null;
    const gradeName = searchParams.get('grade') || null;
    const sectionName = searchParams.get('section') || null;
    const limit = parseInt(searchParams.get('limit') || '500', 10);

    // If no filters at all, get all students for the school (for wizards)
    if (!searchTerm && !gradeName && !sectionName) {
      const { data, error } = await supabase.rpc('get_all_students_for_school', {
        p_school_id: profile.school_id,
      });

      if (error) {
        console.error('Error fetching all students:', error);
        return NextResponse.json(
          { error: 'Failed to fetch students', details: error.message },
          { status: 500 }
        );
      }

      // Transform data to match expected format
      const students = (data || []).map((student: any) => ({
        id: student.id,
        student_number: student.student_number,
        student_id_number: student.student_id_number,
        full_name_ar: student.full_name_ar,
        full_name_en: student.full_name_en,
        photo_url: student.photo_url,
        gender: student.gender,
        grade: student.grade,
        section: student.section,
        grade_id: student.grade_id,
        class_id: student.class_id,
        section_id: student.section_id,
        is_active: true,
      }));

      return NextResponse.json({
        success: true,
        data: students,
        count: students.length,
        fromCache: false,
      });
    }

    // If grade and section are provided, use the simpler get_students_fast function
    if (gradeName && sectionName && !searchTerm) {
      const { data, error } = await supabase.rpc('get_students_fast', {
        p_school_id: profile.school_id,
        p_grade: gradeName,
        p_section: sectionName,
      });

      if (error) {
        console.error('Error fetching students:', error);
        return NextResponse.json(
          { error: 'Failed to fetch students', details: error.message },
          { status: 500 }
        );
      }

      // Transform data to match expected format
      const students = (data || []).map((student: any) => ({
        id: student.id,
        student_number: student.student_number,
        student_id_number: student.student_id_number,
        full_name_ar: student.full_name_ar,
        full_name_en: student.full_name_en,
        photo_url: student.photo_url,
        gender: student.gender,
        grade: student.grade,
        section: student.section,
        is_active: true,
      }));

      return NextResponse.json({
        success: true,
        data: students,
        count: students.length,
      });
    }

    // Get grade and section IDs if filters provided for search
    let gradeId = null;
    let sectionId = null;

    if (gradeName) {
      const { data: gradeData } = await supabase
        .from('grades')
        .select('id')
        .eq('school_id', profile.school_id)
        .eq('name', gradeName)
        .maybeSingle();
      gradeId = gradeData?.id || null;
    }

    if (sectionName) {
      const { data: sectionData } = await supabase
        .from('sections')
        .select('id')
        .eq('school_id', profile.school_id)
        .eq('name', sectionName)
        .maybeSingle();
      sectionId = sectionData?.id || null;
    }

    // Call optimized RPC function for search
    const { data, error } = await supabase.rpc('search_students_fast', {
      p_school_id: profile.school_id,
      p_search_term: searchTerm,
      p_grade_id: gradeId,
      p_section_id: sectionId,
      p_limit: limit,
    });

    if (error) {
      console.error('Error fetching students:', error);
      return NextResponse.json(
        { error: 'Failed to fetch students', details: error.message },
        { status: 500 }
      );
    }

    // Transform data to match expected format
    const students = (data || []).map((student: any) => ({
      id: student.id,
      student_number: student.student_number,
      student_id_number: student.student_id_number,
      full_name_ar: student.full_name_ar,
      full_name_en: student.full_name_en,
      photo_url: student.photo_url,
      gender: student.gender,
      grade: student.grade_name,
      section: student.section_name,
      class: student.class_name,
      total_behavior_incidents: student.total_behavior_incidents || 0,
      total_exits: student.total_exits || 0,
      is_active: true,
    }));

    return NextResponse.json({
      success: true,
      data: students,
      count: students.length,
      fromCache: false,
    });

  } catch (error) {
    console.error('Unexpected error in fast student search:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
