import type { CurrencyCode } from "../types/bill";

export const CURRENCY_OPTIONS: { code: CurrencyCode; label: string; symbol: string }[] = [
  { code: "IDR", label: "IDR (Rp)", symbol: "Rp" },
  { code: "USD", label: "USD ($)", symbol: "$" },
  { code: "SGD", label: "SGD (S$)", symbol: "S$" },
  { code: "MYR", label: "MYR (RM)", symbol: "RM" },
];

export function formatCurrency(amount: number, currency: CurrencyCode = "IDR"): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const isNeg = safe < 0;
  const abs = Math.abs(safe);

  if (currency === "IDR") {
    const formatted = Math.round(abs).toLocaleString("id-ID");
    return `${isNeg ? "-" : ""}Rp${formatted}`;
  }

  const symbolMap: Record<Exclude<CurrencyCode, "IDR">, string> = {
    USD: "$",
    SGD: "S$",
    MYR: "RM",
  };
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${isNeg ? "-" : ""}${symbolMap[currency]}${formatted}`;
}

export function formatSignedCurrency(amount: number, currency: CurrencyCode = "IDR"): string {
  if (Math.abs(amount) < 0.005) return formatCurrency(0, currency);
  return `${amount > 0 ? "+" : ""}${formatCurrency(amount, currency)}`;
}

export interface ParticipantTheme {
  name: string;
  bg: string;
  border: string;
  text: string;
  bar: string;
  avatarBg: string;
}

export const PARTICIPANT_PALETTE: ParticipantTheme[] = [
  {
    name: "Sky",
    bg: "bg-[#E8F3FD]",
    border: "border-[#B9DAF7]",
    text: "text-[#2264A8]",
    bar: "#5B9EE1",
    avatarBg: "bg-[#5B9EE1]",
  },
  {
    name: "Peach",
    bg: "bg-[#FEF0E6]",
    border: "border-[#F9D2B8]",
    text: "text-[#B85722]",
    bar: "#F19468",
    avatarBg: "bg-[#F19468]",
  },
  {
    name: "Mint",
    bg: "bg-[#E9F7EF]",
    border: "border-[#BBE5CE]",
    text: "text-[#267A4D]",
    bar: "#56B480",
    avatarBg: "bg-[#56B480]",
  },
  {
    name: "Lavender",
    bg: "bg-[#F1EEFD]",
    border: "border-[#D3C8FA]",
    text: "text-[#5D43B8]",
    bar: "#8E7AE6",
    avatarBg: "bg-[#8E7AE6]",
  },
  {
    name: "Butter",
    bg: "bg-[#FEF7E2]",
    border: "border-[#F8E0A0]",
    text: "text-[#9A6A10]",
    bar: "#E6B442",
    avatarBg: "bg-[#E6B442]",
  },
  {
    name: "Rose",
    bg: "bg-[#FDECEF]",
    border: "border-[#F6C5CE]",
    text: "text-[#B13C56]",
    bar: "#E47A92",
    avatarBg: "bg-[#E47A92]",
  },
];

export function getParticipantTheme(colorIndex: number): ParticipantTheme {
  return PARTICIPANT_PALETTE[Math.abs(colorIndex) % PARTICIPANT_PALETTE.length];
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
