import { cache } from "react";
import { createClient } from "./server";
import { createAdminClient } from "./admin";
import type { AuthContext, UserRole } from "@/types";

export const getAuthContext = cache(async (): Promise<AuthContext | null> => {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  // The auth check above must use the request-bound client. Profile lookup is
  // server-only and uses the service client so broken/recursive profile RLS
  // cannot make authenticated users look anonymous to API routes.
  const admin = createAdminClient();

  let { data: profile } = await (admin.from("profiles") as any)
    .select("*")
    .eq("auth_user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!profile && user.email) {
    const { data: byEmail } = await (admin.from("profiles") as any)
      .select("*")
      .eq("email", user.email.trim().toLowerCase())
      .eq("is_active", true)
      .maybeSingle();
    profile = byEmail;
  }

  if (!profile) {
    return null;
  }

  const { data: roles } = await (admin.from("profile_roles") as any)
    .select("role")
    .eq("profile_id", profile.id);

  return {
    profile: {
      id: profile.id,
      authUserId: profile.auth_user_id,
      schoolId: profile.school_id,
      fullNameAr: profile.full_name_ar,
      fullNameEn: profile.full_name_en,
      username: profile.username ?? null,
      email: profile.email,
      phone: profile.phone,
      preferredLanguage: profile.preferred_language ?? "ar",
      activeRole: profile.active_role,
      isActive: profile.is_active,
      createdAt: profile.created_at,
      updatedAt: profile.updated_at,
    },
    roles: (roles ?? []).map((entry: { role: UserRole }) => entry.role),
    schoolId: profile.school_id,
  };
});

export async function requireAuthContext(): Promise<AuthContext> {
  const context = await getAuthContext();

  if (!context) {
    throw new Error("Unauthorized");
  }

  return context;
}

export async function requireAnyRole(allowedRoles: UserRole[]): Promise<AuthContext> {
  const context = await requireAuthContext();
  const hasRole = context.roles.some((role) => allowedRoles.includes(role));

  if (!hasRole) {
    throw new Error(`Forbidden: requires one of ${allowedRoles.join(", ")}`);
  }

  return context;
}
