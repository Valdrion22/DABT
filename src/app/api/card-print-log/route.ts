import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

function revalidateCardPaths() {
  revalidatePath('/dashboard/cards');
  revalidatePath('/dashboard/print-all');
  revalidatePath('/dashboard/print-student');
  revalidatePath('/dashboard/student-affairs');
  revalidatePath('/dashboard/student-affairs/cards');
  revalidatePath('/dashboard/student-affairs/print-all');
  revalidatePath('/dashboard/student-affairs/print-student');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/cards');
  revalidatePath('/dashboard/teacher');
  revalidatePath('/dashboard/teacher/cards');
  revalidatePath('/dashboard');
}

export async function GET(request: NextRequest) {
  const supabase = (await createClient()) as any;
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: userData } = await supabase
    .from('profiles')
    .select('id, school_id')
    .eq('auth_user_id', user.id)
    .single();

  if (!userData?.school_id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const requestedSchoolId = searchParams.get('school_id');
  const studentId = searchParams.get('student_id');
  const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50', 10), 1), 200);

  if (requestedSchoolId && requestedSchoolId !== userData.school_id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let query = supabase
    .from('card_print_logs')
    .select('*, students(full_name_ar, full_name_en), profiles!card_print_logs_printed_by_fkey(full_name_ar, full_name_en)')
    .eq('school_id', userData.school_id)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (studentId) {
    query = query.eq('student_id', studentId);
  }

  const { data: logs, error } = await query;

  if (error) {
    console.error('Error fetching print logs:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: logs });
}

export async function POST(request: NextRequest) {
  const supabase = (await createClient()) as any;
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const csrfCheck = await withCSRFProtection(request);
  if (!csrfCheck.valid) {
    return NextResponse.json({ error: 'CSRF validation failed', details: csrfCheck.reason }, { status: 403 });
  }

  const body = await request.json();
  const {
    school_id,
    student_ids,
    print_type,
    language,
    cards_per_page,
    slots_used,
    printer_profile_id,
    feed_direction,
    face_orientation,
    rotation_degrees,
    is_test_sheet,
  } = body;

  if (!school_id || !print_type || !language) {
    return NextResponse.json(
      { error: 'school_id, print_type, and language required' },
      { status: 400 }
    );
  }

  // Validate cards_per_page
  if (cards_per_page && ![6, 8].includes(cards_per_page)) {
    return NextResponse.json(
      { error: 'cards_per_page must be 6 or 8' },
      { status: 400 }
    );
  }

  // Validate slots_used
  if (slots_used && Array.isArray(slots_used)) {
    const uniqueSlots = new Set(slots_used);
    if (uniqueSlots.size !== slots_used.length) {
      return NextResponse.json(
        { error: 'slots_used contains duplicates' },
        { status: 400 }
      );
    }
    if (slots_used.some((s: number) => s < 1 || s > 8)) {
      return NextResponse.json(
        { error: 'slots_used must be between 1 and 8' },
        { status: 400 }
      );
    }
  }

  // Verify user belongs to school
  const { data: userData } = await supabase
    .from('profiles')
    .select('id, school_id')
    .eq('auth_user_id', user.id)
    .single();

  if (!userData || userData.school_id !== school_id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // If test sheet, create single log entry
  if (is_test_sheet) {
    const { data: log, error } = await supabase
      .from('card_print_logs')
      .insert({
        school_id,
        student_id: null,
        printed_by: userData.id || user.id,
        printer_profile_id,
        print_status: 'printed',
        metadata: {
          print_type,
          language,
          cards_per_page,
          slots_used: slots_used || [],
          feed_direction,
          face_orientation,
          rotation_degrees,
          is_test_sheet: true,
          card_version: 1,
        },
      })
      .select()
      .single();

    if (error) {
      console.error('Error logging test sheet:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    revalidateCardPaths();
    return NextResponse.json({ data: log });
  }

  // Create log entries for each student
  if (!student_ids || student_ids.length === 0) {
    return NextResponse.json({ error: 'student_ids required' }, { status: 400 });
  }

  // Verify students belong to school
  const { data: validStudents } = await supabase
    .from('students')
    .select('id')
    .eq('school_id', school_id)
    .in('id', student_ids);

  const validIds = new Set((validStudents || []).map((s: any) => s.id));
  const invalidIds = student_ids.filter((id: string) => !validIds.has(id));

  if (invalidIds.length > 0) {
    return NextResponse.json(
      { error: `Invalid student IDs for this school: ${invalidIds.join(', ')}` },
      { status: 400 }
    );
  }

  const logEntries = student_ids.map((student_id: string) => ({
    school_id,
    student_id,
    printed_by: userData.id || user.id,
    printer_profile_id,
    print_status: 'printed',
    metadata: {
      print_type,
      language,
      cards_per_page,
      slots_used: slots_used || [],
      feed_direction,
      face_orientation,
      rotation_degrees,
      is_test_sheet: false,
      card_version: 1,
    },
  }));

  const { data: logs, error } = await supabase
    .from('card_print_logs')
    .insert(logEntries)
    .select();

  if (error) {
    console.error('Error logging print job:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Mark cards as printed when matching card rows exist.
  await supabase
    .from('student_cards')
    .update({
      printed_at: new Date().toISOString(),
      printed_by: userData.id || user.id,
    })
    .in('student_id', student_ids)
    .eq('school_id', school_id);

  revalidateCardPaths();

  return NextResponse.json({ data: logs });
}

export async function PATCH(request: NextRequest) {
  const supabase = (await createClient()) as any;
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const csrfCheck = await withCSRFProtection(request);
  if (!csrfCheck.valid) {
    return NextResponse.json({ error: 'CSRF validation failed', details: csrfCheck.reason }, { status: 403 });
  }

  const body = await request.json();
  const { id, print_confirmed } = body;

  if (!id) {
    return NextResponse.json({ error: 'id required' }, { status: 400 });
  }

  const { data: userData } = await supabase
    .from('profiles')
    .select('id, school_id')
    .eq('auth_user_id', user.id)
    .single();

  if (!userData?.school_id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: log, error } = await supabase
    .from('card_print_logs')
    .update({
      print_status: print_confirmed ? 'confirmed' : 'printed',
    })
    .eq('id', id)
    .eq('school_id', userData.school_id)
    .select()
    .single();

  if (error) {
    console.error('Error updating print log:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateCardPaths();
  return NextResponse.json({ data: log });
}
