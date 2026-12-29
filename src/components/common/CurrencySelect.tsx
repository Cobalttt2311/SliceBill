import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { CurrencyCode } from "../../types/bill";
import { CURRENCY_OPTIONS } from "../../utils/currency";

interface CurrencySelectProps {
  value: CurrencyCode;
  onChange: (currency: CurrencyCode) => void;
}

export function CurrencySelect({ value, onChange }: CurrencySelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected =
    CURRENCY_OPTIONS.find((c) => c.code === value) ?? CURRENCY_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex h-12 w-full items-center justify-between gap-2 rounded-2xl bg-[#F4F8FC] px-3 text-left text-sm font-semibold text-[#1E293B] transition hover:bg-[#EDF4FC] focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/30"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-xl bg-[#EBF4FC] px-1.5 text-[11px] font-extrabold text-[#2264A8]">
            {selected.symbol}
          </span>
          <span className="truncate">{selected.code}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="animate-fade-in absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-2xl border border-[#DCEAF7] bg-white p-1.5 shadow-xl">
          {CURRENCY_OPTIONS.map((opt) => {
            const active = opt.code === selected.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  onChange(opt.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition ${
                  active
                    ? "bg-[#EBF4FC] text-[#2264A8]"
                    : "text-[#334155] hover:bg-[#F8FBFF]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-lg bg-[#F4F8FC] px-1 text-[10px] font-extrabold text-[#3678BF]">
                    {opt.symbol}
                  </span>
                  <span className="truncate">{opt.label}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#4A90D9]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
