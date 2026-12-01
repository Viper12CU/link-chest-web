"use client";

import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { IconButton } from "@/components/atoms/IconButton";
import { useDashboard } from "@/components/templates/DashboardProvider";
import { signOutAction } from "@/app/actions/auth";

export function SidebarUser() {
  const { userName, userEmail, userInitial } = useDashboard();

  return (
    <div className="flex items-center gap-[9px] pt-[18px]">
      <Link
        href="/profile"
        title="Ver mi perfil"
        aria-label="Ver mi perfil"
        className="flex min-w-0 flex-1 items-center gap-[9px] rounded-[10px] transition-colors duration-200 hover:bg-surface-2"
      >
        <div className="grid h-[33px] w-[33px] shrink-0 place-items-center rounded-full bg-dark text-[10px] font-extrabold text-accent">
          {userInitial}
        </div>
        <div className="grid min-w-0 flex-1">
          <strong className="truncate text-[11px] text-text">{userName}</strong>
          <span className="mt-0.5 truncate text-[9px] text-muted">
            {userEmail || "Cuenta personal"}
          </span>
        </div>
      </Link>
      <form action={signOutAction}>
        <IconButton type="submit" title="Cerrar sesión" aria-label="Cerrar sesión">
          <Icon name="logout" />
        </IconButton>
      </form>
    </div>
  );
}
