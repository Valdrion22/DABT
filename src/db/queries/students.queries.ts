import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export async function getStudentsByClass(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; classId: string; sectionId?: string },
) {
  let query = (supabase.from("students") as any)
    .select("*, grades(name), classes(name), sections(name)")
    .eq("school_id", params.schoolId)
    .eq("class_id", params.classId)
    .eq("is_active", true)
    .order("full_name_ar");

  if (params.sectionId) {
    query = query.eq("section_id", params.sectionId);
  }

  return query;
}

export async function getStudentById(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; studentId: string },
) {
  return (supabase.from("students") as any)
    .select("*, grades(name), classes(name), sections(name)")
    .eq("school_id", params.schoolId)
    .eq("id", params.studentId)
    .single();
}

export async function searchStudents(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; query: string; limit?: number },
) {
  const pattern = `%${params.query.trim()}%`;

  return (supabase.from("students") as any)
    .select("*, grades(name), classes(name), sections(name)")
    .eq("school_id", params.schoolId)
    .eq("is_active", true)
    .or(`full_name_ar.ilike.${pattern},full_name_en.ilike.${pattern},student_number.ilike.${pattern}`)
    .order("full_name_ar")
    .limit(params.limit ?? 20);
}
