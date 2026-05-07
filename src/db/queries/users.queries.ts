import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export async function getProfileByAuthUserId(
  supabase: SupabaseClient<Database>,
  authUserId: string,
) {
  return (supabase.from("profiles") as any)
    .select("*, profile_roles(role)")
    .eq("auth_user_id", authUserId)
    .eq("is_active", true)
    .single();
}

export async function getProfilesByRole(
  supabase: SupabaseClient<Database>,
  params: { schoolId: string; role: string },
) {
  return (supabase.from("profile_roles") as any)
    .select("profiles(*)")
    .eq("school_id", params.schoolId)
    .eq("role", params.role);
}
