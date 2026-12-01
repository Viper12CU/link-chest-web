import type { Metadata } from "next";
import { connection } from "next/server";
import { ProfilePage } from "@/components/pages/ProfilePage";
import {
  getUserDisplayName,
  getUserEmail,
  requireUser,
} from "@/lib/auth";
import { getCategories } from "@/lib/db/categories";
import { getPublicLinks } from "@/lib/db/links";

export const metadata: Metadata = {
  title: "Perfil — Link Chest",
  description: "Edita tu perfil, actualiza tu contraseña e instala la app de Link Chest.",
};

export const instant = false;

export default async function Page() {
  await connection();
  const user = await requireUser("/profile");
  const [categories, links] = await Promise.all([
    getCategories(),
    getPublicLinks(),
  ]);

  return (
    <ProfilePage
      name={getUserDisplayName(user)}
      email={getUserEmail(user)}
      stats={{ links: links.length, categories: categories.length }}
    />
  );
}
