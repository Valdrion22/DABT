import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { CreateBehaviorRecordInput } from "@/types";

export async function createBehaviorRecord(
  supabase: SupabaseClient<Database>,
  params: CreateBehaviorRecordInput & { schoolId: string; recordedBy: string },
) {
  return (supabase.from("behavior_records") as any)
    .insert({
      school_id: params.schoolId,
      student_id: params.studentId,
      recorded_by: params.recordedBy,
      behavior_type: params.behaviorType,
      category: params.category,
      severity: params.severity,
      title: params.title,
      description: params.description ?? null,
      occurred_at: params.occurredAt ?? new Date().toISOString(),
    })
    .select()
    .single();
}
