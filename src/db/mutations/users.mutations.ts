import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { UserRole } from "@/types";

export async function setActiveRole(
  supabase: SupabaseClient<Database>,
  params: { profileId: string; schoolId: string; role: UserRole },
) {
  return (supabase.from("profiles") as any)
    .update({ active_role: params.role })
    .eq("id", params.profileId)
    .eq("school_id", params.schoolId)
    .select()
    .single();
}
