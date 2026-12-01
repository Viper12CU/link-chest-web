"use client";

import { useActionState } from "react";
import { updatePasswordAction, type AuthState } from "@/app/actions/auth";
import { LoginPasswordField } from "@/components/molecules/LoginPasswordField";
import { LoginSubmitButton } from "@/components/atoms/LoginSubmitButton";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    updatePasswordAction,
    null
  );

  return (
    <div className="relative z-[2] w-full max-w-[440px] rounded-[28px] border border-[rgba(255,255,255,.8)] bg-[rgba(255,255,255,.92)] p-[42px] shadow-[0_18px_50px_rgba(25,35,27,.08)] max-[620px]:px-[22px] max-[620px]:py-[28px]">
      <h1 className="mb-[6px] font-display text-[30px] font-bold leading-[1.05] tracking-[-.04em] text-[#182019]">
        Nueva contraseña
      </h1>
      <p className="mb-6 mt-2 text-[14px] leading-[1.6] text-[#7b847d]">
        Elige una contraseña nueva para tu cuenta.
      </p>
      <form action={formAction} className="grid gap-[17px]">
        <LoginPasswordField
          label="Nueva contraseña"
          name="password"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          minLength={8}
          required
        />
        <LoginPasswordField
          label="Confirmar contraseña"
          name="confirm"
          autoComplete="new-password"
          placeholder="Repite la contraseña"
          minLength={8}
          required
        />
        {state?.error ? (
          <p role="alert" className="text-[13px] font-medium text-[#c0392b]">
            {state.error}
          </p>
        ) : null}
        <LoginSubmitButton
          type="submit"
          disabled={pending}
          className="flex items-center justify-center p-[14px]! disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Guardando…" : "Guardar contraseña"}
        </LoginSubmitButton>
      </form>
    </div>
  );
}
