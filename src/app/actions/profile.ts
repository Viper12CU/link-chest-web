"use server";

import { createClient } from "@/lib/supabase/server";
import { getCategories } from "@/lib/db/categories";
import { getPublicLinks } from "@/lib/db/links";
import type { Category, LinkItem } from "@/data/dashboard";

export type BackupPayload = {
  app: "link-chest";
  exportedAt: string;
  user: { id: string; email: string | null };
  categories: Category[];
  links: LinkItem[];
};

export async function exportBackupAction(): Promise<BackupPayload> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [categories, links] = await Promise.all([
    getCategories(),
    getPublicLinks(),
  ]);

  return {
    app: "link-chest",
    exportedAt: new Date().toISOString(),
    user: { id: user?.id ?? "", email: user?.email ?? null },
    categories,
    links,
  };
}
