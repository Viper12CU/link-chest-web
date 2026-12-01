import { LoginTemplate } from "@/components/templates/LoginTemplate";
import { LoginCard } from "@/components/organisms/LoginCard";
import { safeNextPath } from "@/lib/safe-redirect";

export type LoginInitialMode = "signin" | "signup";

const ERROR_MESSAGES: Record<string, string> = {
  auth: "No pudimos completar el inicio de sesión. Inténtalo de nuevo.",
  link: "El enlace no es válido o ya expiró. Solicita uno nuevo.",
};

export function LoginPage({
  initialMode = "signin",
  nextPath = "/dashboard",
  initialError,
}: {
  initialMode?: LoginInitialMode;
  nextPath?: string;
  initialError?: string;
}) {
  return (
    <LoginTemplate>
      <LoginCard
        initialMode={initialMode}
        nextPath={nextPath}
        initialError={initialError}
      />
    </LoginTemplate>
  );
}

export async function LoginPageFromSearchParams({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; next?: string; error?: string }>;
}) {
  const { mode, next, error } = await searchParams;
  const initialMode: LoginInitialMode =
    mode === "signup" || mode === "register" ? "signup" : "signin";
  return (
    <LoginPage
      initialMode={initialMode}
      nextPath={safeNextPath(next)}
      initialError={error ? ERROR_MESSAGES[error] ?? ERROR_MESSAGES.auth : undefined}
    />
  );
}
