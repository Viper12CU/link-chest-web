"use server";

import { getCategories } from "@/lib/db/categories";
import { getPublicLinks } from "@/lib/db/links";
import type { Category, LinkItem } from "@/data/dashboard";

export async function fetchDashboardDataAction(): Promise<{
  categories: Category[];
  links: LinkItem[];
}> {
  const [categories, links] = await Promise.all([
    getCategories(),
    getPublicLinks(),
  ]);
  return { categories, links };
}
