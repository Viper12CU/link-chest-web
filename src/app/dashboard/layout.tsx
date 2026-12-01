import type { Metadata } from "next";
import { connection } from "next/server";
import { DashboardTemplate } from "@/components/templates/DashboardTemplate";
import { getUserDisplayName, getUserEmail, getUserInitial, requireUser } from "@/lib/auth";
import { getCategories } from "@/lib/db/categories";
import { getPublicLinks } from "@/lib/db/links";

export const metadata: Metadata = {
  title: "Dashboard — Link Chest",
  description: "Gestiona tu colección de enlaces desde tu panel de control.",
};

export const instant = false;

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  await connection();
  const user = await requireUser("/dashboard");
  const [categories, links] = await Promise.all([getCategories(), getPublicLinks()]);

  return (
    <DashboardTemplate
      initialCategories={categories}
      initialLinks={links}
      userId={user.id}
      userName={getUserDisplayName(user)}
      userEmail={getUserEmail(user)}
      userInitial={getUserInitial(user)}
    >
      {children}
    </DashboardTemplate>
  );
}
