import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";
import { useBillStore } from "../../store/useBillStore";
import type { CurrencyCode, SessionCategory, SplitMode } from "../../types/bill";
import { CategorySelect } from "../common/CategorySelect";
import { CurrencySelect } from "../common/CurrencySelect";

interface CreateSessionModalProps {
  open: boolean;
  initialNames?: string[];
  onClose: () => void;
  onCreated: () => void;
}

export function CreateSessionModal({
  open,
  initialNames,
  onClose,
  onCreated,
}: CreateSessionModalProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);
  const createSession = useBillStore((s) => s.createSession);

  const [step, setStep] = useState<1 | 2>(1);
  const [title, setTitle] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("IDR");
  const [category, setCategory] = useState<SessionCategory>("general");
  const [selectedMode, setSelectedMode] = useState<SplitMode | null>(null);
  const [closing, setClosing] = useState(false);

  if (!open) return null;

  const modeOptions: {
    id: SplitMode;
    title: string;
    desc: string;
    img: string;
  }[] = [
    { id: "equal", title: t.modeEqualTitle, desc: t.modeEqualDesc, img: "/assets/equal.webp" },
    { id: "itemized", title: t.modeItemizedTitle, desc: t.modeItemizedDesc, img: "/assets/food.webp" },
    { id: "custom", title: t.modeCustomTitle, desc: t.modeCustomDesc, img: "/assets/percentage.webp" },
  ];

  const resetAndClose = () => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      setStep(1);
      setTitle("");
      setCurrency("IDR");
      setCategory("general");
      setSelectedMode(null);
      onClose();
    }, 170);
  };

  const handleConfirmCreate = () => {
    if (!selectedMode) return;
    const seedNames = initialNames ?? [];

    createSession({
      title: title.trim() || t.newBillTitle,
      currency,
      category,
      splitMode: selectedMode,
      participantNames: seedNames,
      payerNames: seedNames[0] ? [seedNames[0]] : [],
    });

    resetAndClose();
    onCreated();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-slate-900/35 p-0 backdrop-blur-xs sm:items-center sm:p-4 ${
        closing ? "animate-backdrop-out" : "animate-backdrop-in"
      }`}
      onClick={resetAndClose}
    >
      <div
        className={`w-full max-w-md rounded-t-[32px] bg-white p-6 shadow-2xl sm:rounded-[32px] ${
          closing ? "animate-modal-out" : "animate-modal-in"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-[#EBF4FC] px-3 py-1 text-[11px] font-bold text-[#3678BF]">
            {t.stepLabel} {step} / 2
          </span>
          <button
            type="button"
            onClick={resetAndClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F8FC] text-[#64748B] transition hover:bg-[#EBF4FC] hover:text-[#1E293B] active:scale-90"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === 1 && (
          <div className="mt-4 space-y-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#1E293B]">
                {t.createModalTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">{t.createModalSub}</p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#475569]">
                {t.eventNameLabel}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.eventNamePlaceholder}
                autoFocus
                className="w-full rounded-2xl bg-[#F4F8FC] px-4 py-3 text-sm font-medium text-[#1E293B] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/30"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <label className="mb-1.5 block text-xs font-semibold text-[#475569]">
                  {t.categoryLabel}
                </label>
                <CategorySelect value={category} onChange={setCategory} />
              </div>

              <div className="sm:col-span-5">
                <label className="mb-1.5 block text-xs font-semibold text-[#475569]">
                  {t.currencyLabel}
                </label>
                <CurrencySelect value={currency} onChange={setCurrency} />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-full bg-[#4A90D9] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(74,144,217,0.25)] transition-all duration-200 hover:bg-[#3678BF] active:scale-95"
              >
                <span>{t.chooseSplitWay}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-4 space-y-5">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#1E293B]">
                {t.chooseWayTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">{t.chooseWaySub}</p>
            </div>

            <div className="space-y-2.5">
              {modeOptions.map((opt) => {
                const active = selectedMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedMode(opt.id)}
                    className={`flex w-full items-center gap-4 rounded-2xl border p-3.5 text-left transition-all duration-150 active:scale-[0.99] ${
                      active
                        ? "border-[#4A90D9] bg-[#F4F9FE] ring-2 ring-[#4A90D9]/20"
                        : "border-[#EDF2F7] bg-white hover:border-[#CFE2F4] hover:bg-[#FAFCFF]"
                    }`}
                  >
                    <img
                      src={opt.img}
                      alt={opt.title}
                      className="h-12 w-12 shrink-0 object-contain drop-shadow-xs"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-extrabold text-[#1E293B]">
                        {opt.title}
                      </p>
                      <p className="text-xs text-[#64748B]">{opt.desc}</p>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition ${
                        active
                          ? "bg-[#4A90D9] text-white"
                          : "border-2 border-[#CBD5E1] bg-white text-transparent"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F8FC] px-4 py-2.5 text-xs font-semibold text-[#475569] transition hover:bg-[#EBF4FC] active:scale-95"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t.back}</span>
              </button>

              <button
                type="button"
                disabled={!selectedMode}
                onClick={handleConfirmCreate}
                className="inline-flex items-center gap-2 rounded-full bg-[#4A90D9] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(74,144,217,0.25)] transition-all duration-200 hover:bg-[#3678BF] active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>{t.startSession}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
