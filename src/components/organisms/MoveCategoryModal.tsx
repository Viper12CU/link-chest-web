"use client";

import { useState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { PrimaryButton } from "@/components/atoms/PrimaryButton";
import { SecondaryButton } from "@/components/atoms/SecondaryButton";
import { ModalShell } from "@/components/molecules/ModalShell";
import { useDashboard } from "@/components/templates/DashboardProvider";
import type { Category, LinkItem } from "@/data/dashboard";

function MoveCategoryForm({
  link,
  categories,
  onClose,
  onConfirm,
}: {
  link: LinkItem;
  categories: Category[];
  onClose: () => void;
  onConfirm: (categoryId: string) => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState(link.categoryId);
  const [pending, setPending] = useState(false);
  const changed = selectedId !== link.categoryId;

  return (
    <ModalShell
      eyebrow="Mover enlace"
      title={`Mover "${link.title}"`}
      onClose={onClose}
      onBackdropClick={onClose}
      small
    >
      <p className="text-[13.5px] leading-[1.6] text-muted">
        Elige el cofre de destino para este enlace.
      </p>
      <div
        role="radiogroup"
        aria-label="Cofre de destino"
        className="mt-[14px] grid max-h-[280px] gap-2 overflow-y-auto pr-1"
      >
        {categories.map((category) => {
          const selected = category.id === selectedId;
          return (
            <button
              key={category.id}
              type="button"
              role="radio"
              aria-checked={selected}
              autoFocus={selected}
              onClick={() => setSelectedId(category.id)}
              className={`flex w-full cursor-pointer items-center gap-[10px] rounded-[11px] border px-[12px] py-[10px] text-left text-[13px] transition-colors duration-200 ${
                selected
                  ? "border-accent-strong bg-accent/15 text-text dark:border-accent dark:bg-accent/20"
                  : "border-line bg-surface text-text hover:bg-surface-2"
              }`}
            >
              <span aria-hidden="true">{category.emoji}</span>
              <span className="min-w-0 flex-1 truncate">{category.name}</span>
              {selected ? (
                <Icon
                  name="check"
                  className="shrink-0 text-[15px] text-accent-strong dark:text-accent"
                />
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="mt-[16px] flex justify-end gap-3">
        <SecondaryButton type="button" onClick={onClose} disabled={pending}>
          Cancelar
        </SecondaryButton>
        <PrimaryButton
          type="button"
          disabled={!changed || pending}
          onClick={async () => {
            setPending(true);
            try {
              await onConfirm(selectedId);
            } finally {
              setPending(false);
            }
          }}
          className="disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
        >
          {pending ? "Moviendo…" : "Mover aquí"}
        </PrimaryButton>
      </div>
    </ModalShell>
  );
}

export function MoveCategoryModal() {
  const { moveLinkId, links, categories, closeMoveCategory, confirmMoveCategory } =
    useDashboard();

  if (!moveLinkId) return null;
  const link = links.find((item) => item.id === moveLinkId);
  if (!link) return null;

  return (
    <MoveCategoryForm
      key={link.id}
      link={link}
      categories={categories}
      onClose={closeMoveCategory}
      onConfirm={confirmMoveCategory}
    />
  );
}
