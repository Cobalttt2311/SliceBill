import { Car, Receipt, ShoppingBag, Sparkles, Ticket, UtensilsCrossed } from "lucide-react";
import type { AppLanguage } from "../i18n/useLanguage";
import type { SessionCategory } from "../types/bill";

export interface CategoryConfig {
  id: SessionCategory;
  label: string;
  labelEn: string;
  icon: typeof Receipt;
  bg: string;
  text: string;
  border: string;
}

export const SESSION_CATEGORIES: CategoryConfig[] = [
  {
    id: "general",
    label: "Umum",
    labelEn: "General",
    icon: Receipt,
    bg: "bg-[#EBF4FC]",
    text: "text-[#2264A8]",
    border: "border-[#C5E0FA]",
  },
  {
    id: "food",
    label: "Makan & Minum",
    labelEn: "Food & Drinks",
    icon: UtensilsCrossed,
    bg: "bg-[#FEF0E6]",
    text: "text-[#B85722]",
    border: "border-[#F9D2B8]",
  },
  {
    id: "shopping",
    label: "Belanja & Groceries",
    labelEn: "Shopping & Groceries",
    icon: ShoppingBag,
    bg: "bg-[#E9F7EF]",
    text: "text-[#236B44]",
    border: "border-[#BBE5CE]",
  },
  {
    id: "transport",
    label: "Transportasi & Perjalanan",
    labelEn: "Transport & Travel",
    icon: Car,
    bg: "bg-[#F1EEFD]",
    text: "text-[#5D43B8]",
    border: "border-[#D3C8FA]",
  },
  {
    id: "entertainment",
    label: "Hiburan & Tiket",
    labelEn: "Entertainment & Tickets",
    icon: Ticket,
    bg: "bg-[#FFF6DF]",
    text: "text-[#9A6A10]",
    border: "border-[#F5DFA4]",
  },
  {
    id: "other",
    label: "Lainnya",
    labelEn: "Other",
    icon: Sparkles,
    bg: "bg-[#F1F5F9]",
    text: "text-[#475569]",
    border: "border-[#CBD5E1]",
  },
];

export function getCategoryConfig(category?: SessionCategory): CategoryConfig {
  return (
    SESSION_CATEGORIES.find((c) => c.id === category) ?? SESSION_CATEGORIES[0]
  );
}

export function getCategoryLabel(category: SessionCategory | undefined, lang: AppLanguage): string {
  const cfg = getCategoryConfig(category);
  return lang === "en" ? cfg.labelEn : cfg.label;
}

const MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const MONTHS_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatShortDate(isoDate: string, lang: AppLanguage = "id"): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const [, year, month, day] = match;
  const mIdx = Number(month) - 1;
  if (lang === "en") {
    return `${MONTHS_EN[mIdx] ?? month} ${Number(day)}, ${year}`;
  }
  return `${Number(day)} ${MONTHS_ID[mIdx] ?? month} ${year}`;
}
