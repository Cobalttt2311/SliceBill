import { useState, type ChangeEvent } from "react";
import type { CurrencyCode } from "../../types/bill";

interface CurrencyInputProps {
  value: number;
  currency: CurrencyCode;
  onChange: (value: number) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

const PREFIX_MAP: Record<CurrencyCode, string> = {
  IDR: "Rp ",
  USD: "$ ",
  SGD: "S$ ",
  MYR: "RM ",
};

function formatInputDisplay(value: number, currency: CurrencyCode): string {
  if (!value || value <= 0) return "";
  if (currency === "IDR") {
    return `${PREFIX_MAP.IDR}${Math.round(value).toLocaleString("id-ID")}`;
  }
  return `${PREFIX_MAP[currency]}${value.toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;
}

export function CurrencyInput({
  value,
  currency,
  onChange,
  placeholder,
  className = "",
  ariaLabel,
}: CurrencyInputProps) {
  const [focused, setFocused] = useState(false);
  const [decimalDraft, setDecimalDraft] = useState("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    if (currency === "IDR") {
      const digitsOnly = raw.replace(/\D/g, "");
      onChange(digitsOnly ? Number(digitsOnly) : 0);
      return;
    }

    // For USD/SGD/MYR allow typing decimals smoothly (e.g. "10." or "10.05")
    const cleaned = raw.replace(/[^0-9.]/g, "");
    const parts = cleaned.split(".");
    const normalized =
      parts.length > 1 ? `${parts[0]}.${parts.slice(1).join("").slice(0, 2)}` : cleaned;

    if (!normalized) {
      setDecimalDraft("");
      onChange(0);
      return;
    }

    const num = Number(normalized);
    const intFormatted = (parts[0] ? Number(parts[0]) : 0).toLocaleString("en-US");
    const display =
      parts.length > 1
        ? `${PREFIX_MAP[currency]}${intFormatted}.${parts[1].slice(0, 2)}`
        : `${PREFIX_MAP[currency]}${intFormatted}`;
    setDecimalDraft(display);
    onChange(Number.isFinite(num) ? num : 0);
  };

  const displayValue =
    currency !== "IDR" && focused
      ? decimalDraft
      : formatInputDisplay(value, currency);

  return (
    <input
      type="text"
      inputMode={currency === "IDR" ? "numeric" : "decimal"}
      value={displayValue}
      onFocus={() => {
        setFocused(true);
        if (currency !== "IDR") {
          setDecimalDraft(formatInputDisplay(value, currency));
        }
      }}
      onBlur={() => setFocused(false)}
      onChange={handleChange}
      placeholder={placeholder ?? `${PREFIX_MAP[currency]}0`}
      aria-label={ariaLabel}
      className={`tabular-nums ${className}`}
    />
  );
}
