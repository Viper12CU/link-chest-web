import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { LoginTemplate } from "@/components/templates/LoginTemplate";
import { ResetPasswordForm } from "@/components/organisms/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Nueva contraseña — Link Chest",
};

export const instant = false;

export default async function Page() {
  await requireUser("/reset-password");
  return (
    <LoginTemplate>
      <ResetPasswordForm />
    </LoginTemplate>
  );
}
