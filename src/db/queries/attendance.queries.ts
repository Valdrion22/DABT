import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export async function getOpenAttendanceSession(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; sectionId: string; periodId: string; attendanceDate: string },
) {
  return (supabase.from("attendance_sessions") as any)
    .select("*")
    .eq("school_id", params.schoolId)
    .eq("section_id", params.sectionId)
    .eq("period_id", params.periodId)
    .eq("attendance_date", params.attendanceDate)
    .eq("status", "open")
    .maybeSingle();
}

export async function getAttendanceSessionWithRecords(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; sessionId: string },
) {
  return (supabase.from("attendance_sessions") as any)
    .select("*, attendance_records(*, students(*))")
    .eq("school_id", params.schoolId)
    .eq("id", params.sessionId)
    .single();
}

export async function getDailyAttendanceSummary(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; attendanceDate: string; sectionId?: string },
) {
  let query = (supabase.from("attendance_daily_summary") as any)
    .select("*, students(*, grades(name), classes(name), sections(name))")
    .eq("school_id", params.schoolId)
    .eq("attendance_date", params.attendanceDate)
    .order("status");

  if (params.sectionId) {
    query = query.eq("students.section_id", params.sectionId);
  }

  return query;
}

export async function getAttendanceByClass(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; sectionId: string; attendanceDate: string },
) {
  return (supabase.from("attendance_sessions") as any)
    .select("*, periods(*), attendance_records(*, students(*))")
    .eq("school_id", params.schoolId)
    .eq("section_id", params.sectionId)
    .eq("attendance_date", params.attendanceDate)
    .order("period_id");
}
