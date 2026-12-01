"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { toDbColor, type Category } from "@/data/dashboard";
import { mapCategory } from "@/lib/db/mappers";
import type { ActionResult } from "@/lib/action-result";

const HEX = /^#?[0-9a-fA-F]{6}$|^#?[0-9a-fA-F]{8}$/;

export type CategoryInput = {
  name: string;
  color: string;
  emoji: string;
};

async function getUserId(): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

export async function createCategoryAction(
  input: CategoryInput
): Promise<ActionResult<Category>> {
  const name = input.name.trim();
  if (!name) return { ok: false, error: "El nombre es obligatorio." };

  const supabase = await createClient();
  const userId = await getUserId();
  if (!userId) return { ok: false, error: "Tu sesión expiró. Inicia sesión de nuevo." };

  const { data: existing } = await supabase
    .from("categories")
    .select("id")
    .is("deleted_at", null)
    .ilike("title", name)
    .maybeSingle();

  if (existing) return { ok: false, error: "Ese cofre ya existe." };

  const { data, error } = await supabase
    .from("categories")
    .insert({
      user_id: userId,
      title: name,
      color: HEX.test(input.color) ? toDbColor(input.color) : toDbColor("#8a948a"),
      icon: input.emoji.trim() || "📁",
      is_default: false,
    })
    .select("*")
    .single();

  if (error) return { ok: false, error: "No pudimos crear el cofre." };

  revalidatePath("/dashboard");
  return { ok: true, data: mapCategory(data) };
}

export async function updateCategoryAction(
  input: CategoryInput & { id: string }
): Promise<ActionResult<Category>> {
  const name = input.name.trim();
  if (!name) return { ok: false, error: "El nombre es obligatorio." };

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("categories")
    .select("id")
    .is("deleted_at", null)
    .ilike("title", name)
    .neq("id", input.id)
    .maybeSingle();

  if (existing) return { ok: false, error: "Ese cofre ya existe." };

  const { data, error } = await supabase
    .from("categories")
    .update({
      title: name,
      color: HEX.test(input.color) ? toDbColor(input.color) : toDbColor("#8a948a"),
      icon: input.emoji.trim() || "📁",
    })
    .eq("id", input.id)
    .eq("is_default", false)
    .select("*")
    .single();

  if (error) return { ok: false, error: "No pudimos actualizar el cofre." };

  revalidatePath("/dashboard");
  return { ok: true, data: mapCategory(data) };
}

export async function deleteCategoryAction(
  id: string
): Promise<ActionResult<null>> {
  const supabase = await createClient();

  const { data: fallback } = await supabase
    .from("categories")
    .select("id")
    .eq("is_default", true)
    .maybeSingle();

  if (!fallback) {
    return { ok: false, error: "No encontramos el cofre por defecto." };
  }
  if (fallback.id === id) {
    return { ok: false, error: "El cofre por defecto no se puede eliminar." };
  }

  const { error: linksError } = await supabase
    .from("links")
    .update({ category_id: fallback.id })
    .eq("category_id", id)
    .is("deleted_at", null);

  if (linksError) {
    return { ok: false, error: "No pudimos mover los enlaces del cofre." };
  }

  const { error } = await supabase
    .from("categories")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .eq("is_default", false);

  if (error) return { ok: false, error: "No pudimos eliminar el cofre." };

  revalidatePath("/dashboard");
  return { ok: true, data: null };
}
