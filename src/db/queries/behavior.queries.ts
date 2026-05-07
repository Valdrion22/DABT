import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export async function getBehaviorRecordsByStudent(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; studentId: string },
) {
  return (supabase.from("behavior_records") as any)
    .select("*, students(*)")
    .eq("school_id", params.schoolId)
    .eq("student_id", params.studentId)
    .order("occurred_at", { ascending: false });
}

export async function getRecentBehaviorRecords(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; limit?: number },
) {
  return (supabase.from("behavior_records") as any)
    .select("*, students(*)")
    .eq("school_id", params.schoolId)
    .order("occurred_at", { ascending: false })
    .limit(params.limit ?? 50);
}
