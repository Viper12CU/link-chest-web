import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { LinkItem } from "@/data/dashboard";
import { mapLink } from "./mappers";

export async function getPublicLinks(): Promise<LinkItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("links")
    .select("*")
    .is("deleted_at", null)
    .eq("status", "public")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapLink);
}
