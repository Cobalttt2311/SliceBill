import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import type { SessionCategory } from "../../types/bill";
import { getCategoryConfig, getCategoryLabel, SESSION_CATEGORIES } from "../../utils/categories";

interface CategorySelectProps {
  value: SessionCategory;
  onChange: (category: SessionCategory) => void;
}

export function CategorySelect({ value, onChange }: CategorySelectProps) {
  const lang = useLanguageStore((s) => s.lang);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = getCategoryConfig(value);
  const SelectedIcon = selected.icon;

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
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${selected.bg} ${selected.text}`}
          >
            <SelectedIcon className="h-3.5 w-3.5" />
          </span>
          <span className="truncate">{getCategoryLabel(selected.id, lang)}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="animate-fade-in absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-2xl border border-[#DCEAF7] bg-white p-1.5 shadow-xl">
          {SESSION_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = cat.id === selected.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onChange(cat.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition ${
                  active
                    ? "bg-[#EBF4FC] text-[#2264A8]"
                    : "text-[#334155] hover:bg-[#F8FBFF]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${cat.bg} ${cat.text}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate">{getCategoryLabel(cat.id, lang)}</span>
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
