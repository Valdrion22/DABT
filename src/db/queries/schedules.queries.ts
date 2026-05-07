import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export async function getTeacherSchedule(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; teacherProfileId: string; academicYearId: string },
) {
  return (supabase.from("teacher_schedules") as any)
    .select("*, periods(*), classes(*), sections(*)")
    .eq("school_id", params.schoolId)
    .eq("teacher_profile_id", params.teacherProfileId)
    .eq("academic_year_id", params.academicYearId)
    .eq("is_active", true);
}

export async function getDayTemplatePeriods(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; dayTemplateId: string },
) {
  return (supabase.from("periods") as any)
    .select("*")
    .eq("school_id", params.schoolId)
    .eq("day_template_id", params.dayTemplateId)
    .order("period_number");
}
