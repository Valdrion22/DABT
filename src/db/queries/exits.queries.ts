import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export async function getActiveExitRequests(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; studentId?: string },
) {
  let query = (supabase.from("exit_requests") as any)
    .select("*, students(*)")
    .eq("school_id", params.schoolId)
    .eq("status", "open")
    .order("requested_at", { ascending: false });

  if (params.studentId) {
    query = query.eq("student_id", params.studentId);
  }

  return query;
}

export async function getExitRequestById(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; exitRequestId: string },
) {
  return (supabase.from("exit_requests") as any)
    .select("*, students(*), exit_scan_logs(*)")
    .eq("school_id", params.schoolId)
    .eq("id", params.exitRequestId)
    .single();
}
