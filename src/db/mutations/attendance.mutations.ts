import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { CreateAttendanceSessionInput, MarkAttendanceInput } from "@/types";

export async function createAttendanceSession(
  supabase: SupabaseClient<Database>,
  params: CreateAttendanceSessionInput & {
    schoolId: string;
    academicYearId: string;
    startedBy: string;
    expectedCount: number;
  },
) {
  return (supabase.from("attendance_sessions") as any)
    .upsert(
      {
        school_id: params.schoolId,
        academic_year_id: params.academicYearId,
        class_id: params.classId,
        section_id: params.sectionId,
        period_id: params.periodId,
        attendance_date: params.attendanceDate,
        started_by: params.startedBy,
        expected_count: params.expectedCount,
        status: "open",
      },
      { onConflict: "school_id,section_id,period_id,attendance_date" },
    )
    .select()
    .single();
}

export async function markStudentPresent(
  supabase: SupabaseClient<Database>,
  params: MarkAttendanceInput & { schoolId: string; markedBy: string },
) {
  if (params.cardId) {
    return (supabase.rpc("mark_student_present" as any, {
      p_session_id: params.sessionId,
      p_card_id: params.cardId,
      p_marked_by: params.markedBy,
    }) as any);
  }

  return (supabase.from("attendance_records") as any)
    .upsert(
      {
        school_id: params.schoolId,
        session_id: params.sessionId,
        student_id: params.studentId,
        status: params.status,
        source: "manual",
        marked_by: params.markedBy,
        notes: params.notes ?? null,
      },
      { onConflict: "session_id,student_id" },
    )
    .select()
    .single();
}

export async function finalizeAttendanceSession(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; sessionId: string; finalizedBy: string },
) {
  return (supabase.from("attendance_sessions") as any)
    .update({
      status: "finalized",
      finalized_by: params.finalizedBy,
      finalized_at: new Date().toISOString(),
    })
    .eq("school_id", params.schoolId)
    .eq("id", params.sessionId)
    .select()
    .single();
}
