"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  changePasswordAction,
  updateProfileAction,
  type AuthState,
} from "@/app/actions/auth";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Icon } from "@/components/atoms/Icon";
import { IconButton } from "@/components/atoms/IconButton";
import { PrimaryButton } from "@/components/atoms/PrimaryButton";
import { TextInput } from "@/components/atoms/TextInput";
import { FormField } from "@/components/molecules/FormField";
import { ProfileField } from "@/components/molecules/ProfileField";

export function ProfileEditForm({
  initialName,
  initialEmail,
}: {
  initialName: string;
  initialEmail: string;
}) {
  const [profileState, profileAction, profilePending] = useActionState<
    AuthState,
    FormData
  >(updateProfileAction, null);
  const [passwordState, passwordAction, passwordPending] = useActionState<
    AuthState,
    FormData
  >(changePasswordAction, null);

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const passwordFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (passwordState?.notice) {
      passwordFormRef.current?.reset();
    }
  }, [passwordState]);

  return (
    <div className="grid gap-4">
      <section
        aria-labelledby="edit-profile-title"
        className="rounded-[18px] border border-line bg-surface p-[26px] shadow-[var(--shadow)] max-[620px]:p-[20px]"
      >
        <Eyebrow>Editar perfil</Eyebrow>
        <h2 id="edit-profile-title" className="font-display text-[21px] font-bold tracking-[-.03em] text-text">
          Nombre y correo
        </h2>
        <p className="mb-[20px] mt-[6px] text-[13px] leading-[1.55] text-muted">
          Así apareces en tu workspace y donde te enviamos avisos importantes.
        </p>
        <form action={profileAction} className="grid gap-[15px]">
          <ProfileField
            id="profile-name"
            name="name"
            label="Nombre de usuario"
            icon={<Icon name="user" />}
            defaultValue={initialName}
            placeholder="Tu nombre"
            autoComplete="username"
            required
          />
          <ProfileField
            id="profile-email"
            label="Correo electrónico"
            type="email"
            icon={<Icon name="mail" />}
            defaultValue={initialEmail}
            autoComplete="email"
            readOnly
            hint="El correo de acceso no se puede cambiar desde aquí."
          />
          {profileState?.error ? (
            <p role="alert" className="text-[12px] font-medium text-danger">
              {profileState.error}
            </p>
          ) : null}
          {profileState?.notice ? (
            <p role="status" className="text-[12px] font-medium text-[#4f8a4f]">
              {profileState.notice}
            </p>
          ) : null}
          <div className="mt-[4px] flex flex-wrap gap-3">
            <PrimaryButton
              type="submit"
              disabled={profilePending}
              className="inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Icon name="check" className="text-[15px]" />
              {profilePending ? "Guardando…" : "Guardar cambios"}
            </PrimaryButton>
          </div>
        </form>
      </section>

      <section
        aria-labelledby="password-title"
        className="rounded-[18px] border border-line bg-surface p-[26px] shadow-[var(--shadow)] max-[620px]:p-[20px]"
      >
        <Eyebrow>Seguridad</Eyebrow>
        <h2 id="password-title" className="font-display text-[21px] font-bold tracking-[-.03em] text-text">
          Contraseña
        </h2>
        <p className="mb-[20px] mt-[6px] text-[13px] leading-[1.55] text-muted">
          Cámbiala cada cierto tiempo. Nunca la compartas por correo o chat.
        </p>
        <form ref={passwordFormRef} action={passwordAction} className="grid gap-[15px]">
          <PasswordRow
            id="profile-current"
            name="current"
            label="Contraseña actual"
            visible={showCurrent}
            onToggle={() => setShowCurrent((v) => !v)}
            autoComplete="current-password"
          />
          <div className="grid items-start gap-[15px] sm:grid-cols-2">
            <PasswordRow
              id="profile-next"
              name="next"
              label="Nueva contraseña"
              visible={showNext}
              onToggle={() => setShowNext((v) => !v)}
              hint="Mínimo 8 caracteres."
              autoComplete="new-password"
            />
            <ProfileField
              id="profile-confirm"
              name="confirm"
              label="Confirmar nueva"
              type={showNext ? "text" : "password"}
              icon={<Icon name="lock" />}
              placeholder="Repite la nueva"
              autoComplete="new-password"
            />
          </div>
          {passwordState?.error ? (
            <p role="alert" className="text-[12px] font-medium text-danger">
              {passwordState.error}
            </p>
          ) : null}
          {passwordState?.notice ? (
            <p role="status" className="text-[12px] font-medium text-[#4f8a4f]">
              {passwordState.notice}
            </p>
          ) : null}
          <div>
            <PrimaryButton
              type="submit"
              disabled={passwordPending}
              className="inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Icon name="shield" className="text-[15px]" />
              {passwordPending ? "Actualizando…" : "Actualizar contraseña"}
            </PrimaryButton>
          </div>
        </form>
      </section>
    </div>
  );
}

function PasswordRow({
  id,
  name,
  label,
  visible,
  onToggle,
  hint,
  autoComplete,
}: {
  id: string;
  name: string;
  label: string;
  visible: boolean;
  onToggle: () => void;
  hint?: string;
  autoComplete?: string;
}) {
  const describedBy = hint ? `${id}-hint` : undefined;
  return (
    <div className="grid gap-[6px]">
      <FormField label={label}>
        <div className="relative">
          <span className="pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2 text-[17px] text-muted">
            <Icon name="lock" />
          </span>
          <TextInput
            id={id}
            name={name}
            type={visible ? "text" : "password"}
            placeholder="••••••••"
            autoComplete={autoComplete}
            aria-describedby={describedBy}
            required
            className="pl-[38px] pr-[44px]"
          />
          <IconButton
            type="button"
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={visible}
            onClick={onToggle}
            className="absolute right-[5px] top-1/2 -translate-y-1/2 bg-transparent text-[17px]"
          >
            <Icon name={visible ? "eye-off" : "eye"} />
          </IconButton>
        </div>
      </FormField>
      {hint ? (
        <p id={`${id}-hint`} className="text-[12px] leading-[1.5] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
