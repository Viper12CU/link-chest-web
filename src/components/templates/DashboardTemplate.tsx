"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/organisms/Sidebar";
import { Topbar } from "@/components/organisms/Topbar";
import { LinkModal } from "@/components/organisms/LinkModal";
import { CategoryModal } from "@/components/organisms/CategoryModal";
import { MoveCategoryModal } from "@/components/organisms/MoveCategoryModal";
import { DashboardProvider, useDashboard } from "@/components/templates/DashboardProvider";
import type { Category, LinkItem } from "@/data/dashboard";

function DashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { closeAllOverlays, focusSearch, setOpenMenuId } = useDashboard();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        focusSearch();
      }
      if (e.key === "Escape") closeAllOverlays();
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest?.("[data-link-menu]")) return;
      setOpenMenuId(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClick);
    };
  }, [closeAllOverlays, focusSearch, setOpenMenuId]);

  return (
    <div className="flex min-h-screen bg-[#f5f7f2] text-text transition-colors duration-200 dark:bg-[#121813]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-w-0 flex-1">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} />
        {children}
      </div>
      <LinkModal />
      <CategoryModal />
      <MoveCategoryModal />
    </div>
  );
}

export function DashboardTemplate({
  children,
  initialCategories,
  initialLinks,
  userId,
  userName,
  userEmail,
  userInitial,
}: {
  children: React.ReactNode;
  initialCategories: Category[];
  initialLinks: LinkItem[];
  userId: string;
  userName: string;
  userEmail: string;
  userInitial: string;
}) {
  return (
    <DashboardProvider
      initialCategories={initialCategories}
      initialLinks={initialLinks}
      userId={userId}
      userName={userName}
      userEmail={userEmail}
      userInitial={userInitial}
    >
      <DashboardShell>{children}</DashboardShell>
    </DashboardProvider>
  );
}
