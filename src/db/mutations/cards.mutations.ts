import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export async function createStudentCard(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; studentId: string; printedBy?: string | null },
) {
  return (supabase.from("student_cards") as any)
    .insert({
      school_id: params.schoolId,
      student_id: params.studentId,
      qr_token: `DABT:CARD:${crypto.randomUUID()}`,
      printed_by: params.printedBy ?? null,
    })
    .select()
    .single();
}

export async function markCardPrinted(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; cardId: string; printedBy: string },
) {
  return (supabase.from("student_cards") as any)
    .update({
      printed_at: new Date().toISOString(),
      printed_by: params.printedBy,
    })
    .eq("school_id", params.schoolId)
    .eq("id", params.cardId)
    .select()
    .single();
}
