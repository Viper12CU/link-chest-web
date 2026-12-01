"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  toastCategoryChanged,
  toastCategoryCreated,
  toastCategoryDeleted,
  toastCategoryExists,
  toastCategoryProtected,
  toastCategoryUpdated,
  toastCopyFailed,
  toastLinkCopied,
  toastLinkCreated,
  toastLinkDeleted,
  toastLinkUpdated,
  notifyError,
} from "@/lib/toasts";
import { useDensity, useViewMode } from "@/lib/view-prefs";
import {
  isRecent,
  type Category,
  type DashboardView,
  type LinkDensity,
  type LinkFilter,
  type LinkItem,
  type LinkViewMode,
} from "@/data/dashboard";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/app/actions/categories";
import {
  createLinkAction,
  deleteLinkAction,
  moveLinkAction,
  updateLinkAction,
} from "@/app/actions/links";
import { fetchDashboardDataAction } from "@/app/actions/dashboard";
import { RealtimeSync } from "@/components/organisms/RealtimeSync";
import { useConfirm } from "@/components/templates/ConfirmProvider";

export type LinkPayload = {
  title: string;
  description: string;
  url: string;
  categoryId: string;
};

export type CategoryPayload = {
  name: string;
  color: string;
  emoji: string;
};

type DashboardContextValue = {
  categories: Category[];
  links: LinkItem[];
  filteredLinks: LinkItem[];
  currentView: DashboardView;
  activeCategory: string;
  activeFilter: LinkFilter;
  viewMode: LinkViewMode;
  density: LinkDensity;
  searchQuery: string;
  dark: boolean;
  openMenuId: string | null;
  linkModal: { open: boolean; editingId: string | null };
  categoryModal: { open: boolean; editingId: string | null };
  moveLinkId: string | null;
  defaultCategoryId: string;
  userName: string;
  userEmail: string;
  userInitial: string;
  setCurrentView: (view: DashboardView) => void;
  setActiveCategory: (categoryId: string) => void;
  setActiveFilter: (filter: LinkFilter) => void;
  setViewMode: (mode: LinkViewMode) => void;
  setDensity: (density: LinkDensity) => void;
  setSearchQuery: (query: string) => void;
  setOpenMenuId: (id: string | null) => void;
  toggleTheme: () => void;
  openNewLink: () => void;
  openEditLink: (id: string) => void;
  closeLinkModal: () => void;
  saveLink: (payload: LinkPayload, editingId: string | null) => Promise<void>;
  copyLink: (id: string) => Promise<void>;
  promptChangeCategory: (id: string) => void;
  confirmMoveCategory: (categoryId: string) => Promise<void>;
  closeMoveCategory: () => void;
  requestDeleteLink: (id: string) => Promise<void>;
  openNewCategory: () => void;
  openEditCategory: (id: string) => void;
  closeCategoryModal: () => void;
  saveCategory: (payload: CategoryPayload, editingId: string | null) => Promise<void>;
  requestDeleteCategory: (id: string) => Promise<void>;
  openCategoryLinks: (id: string) => void;
  closeAllOverlays: () => void;
  focusSearch: () => void;
  countByCategory: (id: string) => number;
};

const DashboardContext = createContext<DashboardContextValue | null>(null);

const THEME_STORAGE_KEY = "link-chest:theme";
const ACTIVE_CATEGORY_STORAGE_KEY = "link-chest:activeCategory";

function readStoredTheme(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark";
  } catch {
    return false;
  }
}

function readStoredActiveCategory(categories: Category[]): string {
  const fallback =
    categories.find((c) => c.isDefault)?.id ?? categories[0]?.id ?? "";
  if (typeof window === "undefined") return fallback;
  try {
    const stored = window.localStorage.getItem(ACTIVE_CATEGORY_STORAGE_KEY);
    if (!stored || stored === "all") return fallback;
    if (!categories.some((c) => c.id === stored)) return fallback;
    return stored;
  } catch {
    return fallback;
  }
}

export function DashboardProvider({
  children,
  initialCategories,
  initialLinks,
  userId,
  userName,
  userEmail,
  userInitial,
}: {
  children: ReactNode;
  initialCategories: Category[];
  initialLinks: LinkItem[];
  userId: string;
  userName: string;
  userEmail: string;
  userInitial: string;
}) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [links, setLinks] = useState<LinkItem[]>(initialLinks);
  const [currentView, setCurrentView] = useState<DashboardView>("links");
  const initialCategoriesRef = useRef(initialCategories);
  const [activeCategory, setActiveCategory] = useState<string>(
    () => initialCategories.find((c) => c.isDefault)?.id ?? initialCategories[0]?.id ?? ""
  );
  const [activeFilter, setActiveFilter] = useState<LinkFilter>("all");
  const { viewMode, setViewMode } = useViewMode();
  const { density, setDensity } = useDensity();
  const confirm = useConfirm();
  const [searchQuery, setSearchQuery] = useState("");
  const [dark, setDark] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [linkModal, setLinkModal] = useState<{ open: boolean; editingId: string | null }>({
    open: false,
    editingId: null,
  });
  const [categoryModal, setCategoryModal] = useState<{ open: boolean; editingId: string | null }>({
    open: false,
    editingId: null,
  });
  const [moveLinkId, setMoveLinkId] = useState<string | null>(null);

  const defaultCategoryId =
    categories.find((c) => c.isDefault)?.id ?? categories[0]?.id ?? "";

  // Sincroniza con localStorage (sistema externo) tras la hidratación.
  // El render inicial es SSR-seguro; esta actualización única es intencionada.
  useEffect(() => {
    setActiveCategory(readStoredActiveCategory(initialCategoriesRef.current));
    setDark(readStoredTheme());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", dark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
    } catch {
      // Almacenamiento no disponible: se mantiene el tema en memoria.
    }
  }, [dark, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(ACTIVE_CATEGORY_STORAGE_KEY, activeCategory);
    } catch {
      // Almacenamiento no disponible: se mantiene el cofre en memoria.
    }
  }, [activeCategory, hydrated]);

  const toggleTheme = useCallback(() => setDark((v) => !v), []);

  const refreshData = useCallback(async () => {
    try {
      const data = await fetchDashboardDataAction();
      setCategories(data.categories);
      setLinks(data.links);
    } catch {
      // La próxima actualización (realtime o navegación) reintentará.
    }
  }, []);

  const openNewLink = useCallback(() => {
    setOpenMenuId(null);
    setLinkModal({ open: true, editingId: null });
  }, []);

  const openEditLink = useCallback((id: string) => {
    setOpenMenuId(null);
    setLinkModal({ open: true, editingId: id });
  }, []);

  const closeLinkModal = useCallback(() => {
    setLinkModal({ open: false, editingId: null });
  }, []);

  const saveLink = useCallback(
    async (payload: LinkPayload, editingId: string | null) => {
      if (editingId !== null) {
        const result = await updateLinkAction({ id: editingId, ...payload });
        if (!result.ok) {
          notifyError("No se pudo actualizar", result.error);
          return;
        }
        setLinks((prev) =>
          prev.map((l) => (l.id === editingId ? { ...l, ...payload } : l))
        );
        toastLinkUpdated();
      } else {
        const result = await createLinkAction(payload);
        if (!result.ok) {
          notifyError("No se pudo guardar", result.error);
          return;
        }
        setLinks((prev) => [result.data, ...prev]);
        toastLinkCreated();
      }
      setLinkModal({ open: false, editingId: null });
    },
    []
  );

  const copyLink = useCallback(
    async (id: string) => {
      const link = links.find((l) => l.id === id);
      if (!link) return;
      try {
        await navigator.clipboard.writeText(link.url);
        toastLinkCopied();
      } catch {
        toastCopyFailed();
      }
      setOpenMenuId(null);
    },
    [links]
  );

  const promptChangeCategory = useCallback((id: string) => {
    setOpenMenuId(null);
    setMoveLinkId(id);
  }, []);

  const closeMoveCategory = useCallback(() => {
    setMoveLinkId(null);
  }, []);

  const confirmMoveCategory = useCallback(
    async (categoryId: string) => {
      if (!moveLinkId) return;
      const link = links.find((l) => l.id === moveLinkId);
      if (!link || link.categoryId === categoryId) {
        setMoveLinkId(null);
        return;
      }
      const result = await moveLinkAction(moveLinkId, categoryId);
      if (!result.ok) {
        notifyError("No se pudo mover", result.error);
        return;
      }
      setLinks((prev) =>
        prev.map((l) => (l.id === moveLinkId ? { ...l, categoryId } : l))
      );
      toastCategoryChanged();
      setMoveLinkId(null);
    },
    [moveLinkId, links]
  );

  const requestDeleteLink = useCallback(
    async (id: string) => {
      const link = links.find((l) => l.id === id);
      if (!link) return;
      const confirmed = await confirm({
        eyebrow: "Eliminar enlace",
        title: `¿Eliminar "${link.title}"?`,
        description: "Esta acción no se puede deshacer.",
        confirmLabel: "Eliminar",
        tone: "danger",
        icon: "trash",
      });
      if (!confirmed) {
        setOpenMenuId(null);
        return;
      }
      const result = await deleteLinkAction(id);
      if (!result.ok) {
        notifyError("No se pudo eliminar", result.error);
      } else {
        setLinks((prev) => prev.filter((l) => l.id !== id));
        toastLinkDeleted();
      }
      setOpenMenuId(null);
    },
    [links, confirm]
  );

  const openNewCategory = useCallback(() => {
    setCategoryModal({ open: true, editingId: null });
  }, []);

  const openEditCategory = useCallback(
    (id: string) => {
      if (id === defaultCategoryId) {
        toastCategoryProtected("editar");
        return;
      }
      setCategoryModal({ open: true, editingId: id });
    },
    [defaultCategoryId]
  );

  const closeCategoryModal = useCallback(() => {
    setCategoryModal({ open: false, editingId: null });
  }, []);

  const saveCategory = useCallback(
    async (payload: CategoryPayload, editingId: string | null) => {
      const trimmed = payload.name.trim();
      if (!trimmed) return;

      if (editingId !== null) {
        if (editingId === defaultCategoryId) {
          toastCategoryProtected("editar");
          return;
        }
        const result = await updateCategoryAction({ id: editingId, ...payload });
        if (!result.ok) {
          if (result.error.includes("ya existe")) toastCategoryExists();
          else notifyError("No se pudo actualizar", result.error);
          return;
        }
        setCategories((prev) =>
          prev.map((c) => (c.id === editingId ? result.data : c))
        );
        toastCategoryUpdated();
      } else {
        const result = await createCategoryAction(payload);
        if (!result.ok) {
          if (result.error.includes("ya existe")) toastCategoryExists();
          else notifyError("No se pudo crear", result.error);
          return;
        }
        setCategories((prev) => [...prev, result.data]);
        toastCategoryCreated();
      }
      setCategoryModal({ open: false, editingId: null });
    },
    [defaultCategoryId]
  );

  const requestDeleteCategory = useCallback(
    async (id: string) => {
      const cat = categories.find((c) => c.id === id);
      if (!cat) return;
      if (cat.isDefault) {
        toastCategoryProtected("eliminar");
        return;
      }
      const count = links.filter((l) => l.categoryId === id).length;
      const defaultName =
        categories.find((c) => c.id === defaultCategoryId)?.name ?? "Sin categoría";
      const confirmed = await confirm({
        eyebrow: "Eliminar cofre",
        title: `¿Eliminar "${cat.name}"?`,
        description: count
          ? `Sus ${count} ${
              count === 1 ? "enlace se moverá" : "enlaces se moverán"
            } a "${defaultName}".`
          : "Esta acción no se puede deshacer.",
        confirmLabel: "Eliminar",
        tone: "danger",
        icon: "trash",
      });
      if (!confirmed) {
        return;
      }
      const result = await deleteCategoryAction(id);
      if (!result.ok) {
        notifyError("No se pudo eliminar", result.error);
        return;
      }
      setLinks((prev) =>
        prev.map((l) =>
          l.categoryId === id ? { ...l, categoryId: defaultCategoryId } : l
        )
      );
      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (activeCategory === id) setActiveCategory(defaultCategoryId);
      toastCategoryDeleted();
    },
    [categories, links, activeCategory, defaultCategoryId, confirm]
  );

  const openCategoryLinks = useCallback((id: string) => {
    setActiveCategory(id);
    setCurrentView("links");
  }, []);

  const closeAllOverlays = useCallback(() => {
    setOpenMenuId(null);
    setLinkModal({ open: false, editingId: null });
    setCategoryModal({ open: false, editingId: null });
    setMoveLinkId(null);
  }, []);

  const focusSearch = useCallback(() => {
    document.getElementById("searchInput")?.focus();
  }, []);

  const countByCategory = useCallback(
    (id: string) => links.filter((l) => l.categoryId === id).length,
    [links]
  );

  const filteredLinks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const nameById = new Map(categories.map((c) => [c.id, c.name]));
    return links.filter((l) => {
      const matchQuery =
        !query ||
        `${l.title} ${l.description} ${nameById.get(l.categoryId) ?? ""} ${l.url}`
          .toLowerCase()
          .includes(query);
      const matchCat = l.categoryId === activeCategory;
      const matchFilter =
        activeFilter === "all" ||
        (activeFilter === "recent" && isRecent(l.createdAt));
      return matchQuery && matchCat && matchFilter;
    });
  }, [links, searchQuery, activeCategory, activeFilter, categories]);

  const value: DashboardContextValue = {
    categories,
    links,
    filteredLinks,
    currentView,
    activeCategory,
    activeFilter,
    viewMode,
    density,
    searchQuery,
    dark,
    openMenuId,
    linkModal,
    categoryModal,
    moveLinkId,
    defaultCategoryId,
    userName,
    userEmail,
    userInitial,
    setCurrentView,
    setActiveCategory,
    setActiveFilter,
    setViewMode,
    setDensity,
    setSearchQuery,
    setOpenMenuId,
    toggleTheme,
    openNewLink,
    openEditLink,
    closeLinkModal,
    saveLink,
    copyLink,
    promptChangeCategory,
    confirmMoveCategory,
    closeMoveCategory,
    requestDeleteLink,
    openNewCategory,
    openEditCategory,
    closeCategoryModal,
    saveCategory,
    requestDeleteCategory,
    openCategoryLinks,
    closeAllOverlays,
    focusSearch,
    countByCategory,
  };

  return (
    <DashboardContext.Provider value={value}>
      <RealtimeSync userId={userId} onChange={refreshData} />
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard debe usarse dentro de DashboardProvider");
  return ctx;
}
