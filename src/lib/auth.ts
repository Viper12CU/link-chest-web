import "server-only";

import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function getUser(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function requireUser(nextPath = "/dashboard"): Promise<User> {
  const user = await getUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

function metaString(meta: Record<string, unknown>, key: string): string | null {
  const value = meta[key];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function getUserDisplayName(user: User): string {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const name =
    metaString(meta, "display_name") ??
    metaString(meta, "full_name") ??
    metaString(meta, "name");

  if (name) return name;
  if (user.email && user.email.includes("@")) {
    return user.email.split("@")[0];
  }
  return "Usuario";
}

export function getUserEmail(user: User): string {
  return user.email ?? "";
}

export function getUserInitial(user: User): string {
  const name = getUserDisplayName(user).trim();
  return (name.charAt(0) || "L").toUpperCase();
}
