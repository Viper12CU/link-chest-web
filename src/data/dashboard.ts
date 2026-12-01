export type Category = {
  id: string;
  name: string;
  color: string;
  emoji: string;
  isDefault: boolean;
};

export type LinkItem = {
  id: string;
  title: string;
  description: string;
  url: string;
  categoryId: string;
  createdAt: string;
};

export type DashboardView = "links" | "stats" | "categories";

export type LinkFilter = "all" | "recent";

export type LinkViewMode = "grid" | "list";

export type LinkDensity = "comfortable" | "compact";

export const ACTIVITY_BARS = [35, 58, 43, 78, 66, 91, 74];

export const WEEK_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const MONTHS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return "link";
  }
}

export function iconForLink(link: Pick<LinkItem, "url">): string {
  return getDomain(link.url).charAt(0).toUpperCase();
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);
  if (diffDays <= 0) return "Hoy";
  if (diffDays === 1) return "Ayer";
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export function isRecent(iso: string): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  return Date.now() - date.getTime() <= 2 * 86400000;
}

export function normalizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(normalizeUrl(value));
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// La base de datos guarda colores en formato ARGB (#AARRGGBB).
export function toCssColor(color: string): string {
  const raw = color.replace("#", "").trim();
  if (raw.length === 8) return `#${raw.slice(2)}`;
  if (raw.length === 6) return `#${raw}`;
  return "#8a948a";
}

export function toDbColor(color: string): string {
  const raw = color.replace("#", "").trim().toLowerCase();
  if (/^[0-9a-f]{8}$/.test(raw)) return `#${raw}`;
  if (/^[0-9a-f]{6}$/.test(raw)) return `#ff${raw}`;
  return "#ff8a948a";
}
