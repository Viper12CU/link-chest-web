"use client";

import { useEffect, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/atoms/Icon";
import { PrimaryButton } from "@/components/atoms/PrimaryButton";
import { SecondaryButton } from "@/components/atoms/SecondaryButton";
import { ModalShell } from "@/components/molecules/ModalShell";

export type ConfirmDialogTone = "default" | "danger";

export function ConfirmDialog({
  eyebrow = "Confirmar",
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  tone = "default",
  icon,
  busy = false,
  onConfirm,
  onCancel,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmDialogTone;
  icon?: IconName;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancel();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  return (
    <ModalShell
      eyebrow={eyebrow}
      title={title}
      onClose={onCancel}
      onBackdropClick={onCancel}
      small
    >
      {description ? (
        <div className="text-[13.5px] leading-[1.6] text-muted">{description}</div>
      ) : null}
      <div className="mt-[18px] flex justify-end gap-3">
        <SecondaryButton type="button" onClick={onCancel} disabled={busy} autoFocus>
          {cancelLabel}
        </SecondaryButton>
        <PrimaryButton
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className={`inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 ${
            tone === "danger" ? "bg-danger text-white hover:bg-danger" : ""
          }`}
        >
          {icon ? <Icon name={icon} className="text-[15px]" /> : null}
          {busy ? "Procesando…" : confirmLabel}
        </PrimaryButton>
      </div>
    </ModalShell>
  );
}
