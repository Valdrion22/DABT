import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { CreateExitRequestInput, ReturnStudentInput } from "@/types";

export async function createExitRequest(
  supabase: SupabaseClient<Database>,
  params: CreateExitRequestInput & { schoolId: string; requestedBy: string },
) {
  return (supabase.from("exit_requests") as any)
    .insert({
      school_id: params.schoolId,
      student_id: params.studentId,
      destination: params.destination,
      reason: params.reason ?? null,
      expected_return_at: params.expectedReturnAt ?? null,
      requested_by: params.requestedBy,
      status: "open",
    })
    .select()
    .single();
}

export async function markStudentReturned(
  supabase: SupabaseClient<Database>,
  params: ReturnStudentInput & { schoolId: string; returnedBy: string },
) {
  const returnedAt = new Date().toISOString();

  const result = await (supabase.from("exit_requests") as any)
    .update({
      status: "returned",
      returned_by: params.returnedBy,
      returned_at: returnedAt,
    })
    .eq("school_id", params.schoolId)
    .eq("id", params.exitRequestId)
    .select()
    .single();

  if (result.data) {
    await (supabase.from("exit_scan_logs") as any).insert({
      school_id: params.schoolId,
      exit_request_id: params.exitRequestId,
      student_id: result.data.student_id,
      card_id: params.cardId ?? null,
      action: "returned",
      scanned_by: params.returnedBy,
    });
  }

  return result;
}
