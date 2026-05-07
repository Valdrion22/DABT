import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export async function getStudentByQrCode(
  supabase: SupabaseClient<Database>,
  params: { schoolId?: string; qrCode: string },
) {
  let query = (supabase.from("student_cards") as any)
    .select("id, school_id, student_id, qr_token, status, students(*)")
    .eq("qr_token", params.qrCode)
    .eq("status", "active");

  if (params.schoolId) {
    query = query.eq("school_id", params.schoolId);
  }

  return query.single();
}

export async function getCardsByStudent(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; studentId: string },
) {
  return (supabase.from("student_cards") as any)
    .select("*")
    .eq("school_id", params.schoolId)
    .eq("student_id", params.studentId)
    .order("issued_at", { ascending: false });
}
