import { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SponsorsClient } from "./sponsors-client";

export const metadata: Metadata = {
  title: "Our Partners | شركاؤنا",
  description: "Our valued partners and sponsors | شركاؤنا وداعمونا"
};

export default async function SponsorsPage() {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  
  if (userError || !user) {
    redirect("/login");
  }

  // Get user data
  const { data: userData } = await supabase
    .from('profiles')
    .select("school_id")
    .eq("id", user.id)
    .maybeSingle();

  // Get active sponsors for this school
  // TODO: Implement when sponsors table is created
  const sponsors: any[] = [];

  return <SponsorsClient sponsors={sponsors} />;
}
