import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/data/dashboard";
import { mapCategory } from "./mappers";

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .is("deleted_at", null)
    .order("is_default", { ascending: false })
    .order("title", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapCategory);
}
