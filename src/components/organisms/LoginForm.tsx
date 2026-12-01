"use client";

import { useActionState, useState } from "react";
import {
  requestPasswordResetAction,
  signInAction,
  signUpAction,
  type AuthState,
} from "@/app/actions/auth";
import { LoginField } from "@/components/molecules/LoginField";
import { LoginPasswordField } from "@/components/molecules/LoginPasswordField";
import { LoginRememberRow } from "@/components/molecules/LoginRememberRow";
import { LoginDivider } from "@/components/molecules/LoginDivider";
import { LoginGoogleButton } from "@/components/molecules/LoginGoogleButton";
import { LoginInput } from "@/components/atoms/LoginInput";
import { LoginSubmitButton } from "@/components/atoms/LoginSubmitButton";
import { createClient } from "@/lib/supabase/client";
import { notifyError } from "@/lib/toasts";
import type { AuthMode } from "@/components/organisms/LoginCard";

export function LoginForm({
  mode,
  onToggleMode,
  nextPath = "/dashboard",
  initialError,
}: {
  mode: AuthMode;
  onToggleMode: () => void;
  nextPath?: string;
  initialError?: string;
}) {
  const isLogin = mode === "login";

  return (
    <div className="grid gap-[17px]">
      <AuthForm key={mode} isLogin={isLogin} nextPath={nextPath} initialError={initialError} />
      <LoginDivider label={isLogin ? "o continúa con" : "o regístrate con"} />
      <GoogleAuthButton isLogin={isLogin} nextPath={nextPath} />
      <p className="text-center text-[13px] text-[#7b847d]">
        {isLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
        <button
          type="button"
          onClick={onToggleMode}
          className="cursor-pointer font-bold text-[#182019] underline underline-offset-2"
        >
          {isLogin ? "Crea una" : "Inicia sesión"}
        </button>
      </p>
    </div>
  );
}

function AuthForm({
  isLogin,
  nextPath,
  initialError,
}: {
  isLogin: boolean;
  nextPath: string;
  initialError?: string;
}) {
  const action = isLogin ? signInAction : signUpAction;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    null
  );
  const [forgotOpen, setForgotOpen] = useState(false);

  return (
    <>
      <form
        action={formAction}
        className={`grid gap-[17px] ${isLogin ? "animate-auth-in-left" : "animate-auth-in-right"}`}
      >
        <input type="hidden" name="next" value={nextPath} />
        {initialError ? (
          <p role="alert" className="text-[13px] font-medium text-danger">
            {initialError}
          </p>
        ) : null}
        {!isLogin && (
          <LoginField label="Nombre">
            <LoginInput
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Tu nombre"
              required
            />
          </LoginField>
        )}
        <LoginField label="Correo electrónico">
          <LoginInput
            type="email"
            name="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            required
          />
        </LoginField>
        <LoginPasswordField
          name="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          placeholder={isLogin ? "Tu contraseña" : "Mínimo 8 caracteres"}
          minLength={isLogin ? undefined : 8}
          required
        />
        {isLogin && (
          <LoginRememberRow onForgot={() => setForgotOpen((v) => !v)} />
        )}

        {state?.error ? (
          <p role="alert" className="text-[13px] font-medium text-[#c0392b]">
            {state.error}
          </p>
        ) : null}
        {state?.notice ? (
          <p role="status" className="text-[13px] font-medium text-[#3f7a3f]">
            {state.notice}
          </p>
        ) : null}

        <LoginSubmitButton
          type="submit"
          disabled={pending}
          className="flex items-center justify-center p-[14px]! disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? isLogin
              ? "Entrando…"
              : "Creando cuenta…"
            : isLogin
              ? "Iniciar sesión"
              : "Crear cuenta"}
        </LoginSubmitButton>
      </form>

      {isLogin && forgotOpen ? <ForgotPasswordForm /> : null}
    </>
  );
}

function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    requestPasswordResetAction,
    null
  );

  return (
    <form action={formAction} className="grid gap-[10px] rounded-[12px] border border-[#e3e8e1] bg-[#fbfcfa] p-[14px]">
      <p className="text-[12px] font-bold text-[#182019]">
        Restablecer contraseña
      </p>
      <LoginInput
        type="email"
        name="email"
        autoComplete="email"
        placeholder="tu@correo.com"
        required
      />
      {state?.error ? (
        <p role="alert" className="text-[12px] font-medium text-[#c0392b]">
          {state.error}
        </p>
      ) : null}
      {state?.notice ? (
        <p role="status" className="text-[12px] font-medium text-[#3f7a3f]">
          {state.notice}
        </p>
      ) : null}
      <LoginSubmitButton
        type="submit"
        disabled={pending}
        className="flex items-center justify-center p-[11px]! text-[13px] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Enviando…" : "Enviar enlace"}
      </LoginSubmitButton>
    </form>
  );
}

function GoogleAuthButton({
  isLogin,
  nextPath,
}: {
  isLogin: boolean;
  nextPath: string;
}) {
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    if (error) {
      notifyError(
        "No pudimos continuar con Google",
        "Inténtalo de nuevo en unos segundos."
      );
      setPending(false);
    }
  }

  return (
    <LoginGoogleButton
      label={
        pending
          ? "Conectando con Google…"
          : isLogin
            ? "Continuar con Google"
            : "Registrarse con Google"
      }
      onClick={onClick}
      disabled={pending}
      className="disabled:cursor-not-allowed disabled:opacity-60"
    />
  );
}
