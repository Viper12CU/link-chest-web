import type { Category, LinkItem } from "@/data/dashboard";
import { toCssColor } from "@/data/dashboard";
import type { Tables } from "@/lib/supabase/types";

export function mapCategory(row: Tables<"categories">): Category {
  return {
    id: row.id,
    name: row.title,
    color: toCssColor(row.color),
    emoji: row.icon || "📂",
    isDefault: row.is_default,
  };
}

export function mapLink(row: Tables<"links">): LinkItem {
  return {
    id: row.id,
    title: row.title ?? "",
    description: row.description ?? "",
    url: row.url ?? "",
    categoryId: row.category_id,
    createdAt: row.created_at,
  };
}
