"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isValidUrl, normalizeUrl, type LinkItem } from "@/data/dashboard";
import { mapLink } from "@/lib/db/mappers";
import type { ActionResult } from "@/lib/action-result";

export type LinkInput = {
  title: string;
  description: string;
  url: string;
  categoryId: string;
};

async function getUserId(): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

function validate(input: LinkInput): string | null {
  if (!input.title.trim()) return "El título es obligatorio.";
  if (!input.categoryId) return "Elige un cofre.";
  if (!isValidUrl(input.url)) return "La URL no parece válida.";
  return null;
}

export async function createLinkAction(
  input: LinkInput
): Promise<ActionResult<LinkItem>> {
  const validation = validate(input);
  if (validation) return { ok: false, error: validation };

  const supabase = await createClient();
  const userId = await getUserId();
  if (!userId) return { ok: false, error: "Tu sesión expiró. Inicia sesión de nuevo." };

  const { data, error } = await supabase
    .from("links")
    .insert({
      user_id: userId,
      category_id: input.categoryId,
      status: "public",
      title: input.title.trim(),
      description: input.description.trim(),
      url: normalizeUrl(input.url),
    })
    .select("*")
    .single();

  if (error) return { ok: false, error: "No pudimos guardar el enlace." };

  revalidatePath("/dashboard");
  return { ok: true, data: mapLink(data) };
}

export async function updateLinkAction(
  input: LinkInput & { id: string }
): Promise<ActionResult<LinkItem>> {
  const validation = validate(input);
  if (validation) return { ok: false, error: validation };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("links")
    .update({
      category_id: input.categoryId,
      title: input.title.trim(),
      description: input.description.trim(),
      url: normalizeUrl(input.url),
    })
    .eq("id", input.id)
    .eq("status", "public")
    .select("*")
    .single();

  if (error) return { ok: false, error: "No pudimos actualizar el enlace." };

  revalidatePath("/dashboard");
  return { ok: true, data: mapLink(data) };
}

export async function moveLinkAction(
  id: string,
  categoryId: string
): Promise<ActionResult<null>> {
  if (!categoryId) return { ok: false, error: "Elige un cofre." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("links")
    .update({ category_id: categoryId })
    .eq("id", id)
    .eq("status", "public");

  if (error) return { ok: false, error: "No pudimos mover el enlace." };

  revalidatePath("/dashboard");
  return { ok: true, data: null };
}

export async function deleteLinkAction(id: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("links")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "public");

  if (error) return { ok: false, error: "No pudimos eliminar el enlace." };

  revalidatePath("/dashboard");
  return { ok: true, data: null };
}
