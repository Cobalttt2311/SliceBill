import { useState } from "react";
import { ArrowRight, Calendar, Plus, Trash2, Users } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";
import { useBillStore } from "../../store/useBillStore";
import { calculateBill } from "../../engine/calculator";
import type { SplitMode } from "../../types/bill";
import { formatShortDate, getCategoryConfig, getCategoryLabel } from "../../utils/categories";
import { formatCurrency, getInitials, getParticipantTheme } from "../../utils/currency";
import { CreateSessionModal } from "../../components/SessionsHub/CreateSessionModal";
import { CopyrightFooter } from "../../components/common/CopyrightFooter";
import { LanguageToggle } from "../../components/common/LanguageToggle";

interface SessionsHubPageProps {
  onBackToLanding: () => void;
}

export function SessionsHubPage({ onBackToLanding }: SessionsHubPageProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);

  const sessions = useBillStore((s) => s.sessions);
  const presets = useBillStore((s) => s.presets);
  const openSession = useBillStore((s) => s.openSession);
  const deleteSession = useBillStore((s) => s.deleteSession);
  const deletePreset = useBillStore((s) => s.deletePreset);

  const [createOpen, setCreateOpen] = useState(false);
  const [presetSeedNames, setPresetSeedNames] = useState<string[] | undefined>(undefined);

  const modeLabels: Record<SplitMode, string> = {
    equal: t.tabEqual,
    itemized: t.tabItemized,
    custom: t.tabCustom,
  };

  const openNewSession = (seedNames?: string[]) => {
    setPresetSeedNames(seedNames);
    setCreateOpen(true);
  };

  return (
    <div className="animate-fade-in flex min-h-screen flex-col bg-[#F7FAFE] text-[#1E293B]">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#F7FAFE]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-2 px-4 sm:h-20 sm:px-6">
          <button
            type="button"
            onClick={onBackToLanding}
            className="flex shrink-0 items-center transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            <img
              src="/assets/logo.webp"
              alt="SliceBill"
              className="h-13 w-auto object-contain sm:h-18"
            />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <LanguageToggle />
            <button
              type="button"
              onClick={() => openNewSession()}
              className="inline-flex items-center gap-1 rounded-full bg-[#4A90D9] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition-all duration-200 hover:bg-[#3678BF] active:scale-95 sm:gap-1.5 sm:px-4 sm:py-2"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.createSessionBtn}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 pb-12 pt-4 sm:px-6">
        {/* Soft Sky-Blue Hero Card */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#5B9EE1] via-[#75B4F0] to-[#A6D3FA] p-6 text-white shadow-[0_16px_40px_rgba(74,144,217,0.2)] sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/15" />
          <div className="pointer-events-none absolute -bottom-12 right-24 h-32 w-32 rounded-full bg-white/10" />

          <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-md">
              <p className="text-xs font-semibold text-white/85">{t.hubGreeting}</p>
              <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                {t.hubTitle}
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-white/90 sm:text-sm">
                {t.hubSubtitle}
              </p>

              <button
                type="button"
                onClick={() => openNewSession()}
                className="group mt-5 inline-flex items-center gap-2.5 rounded-full bg-white py-2 pl-5 pr-2 text-sm font-bold text-[#2264A8] shadow-md transition-all duration-200 hover:bg-[#F4F9FE] active:scale-95"
              >
                <span>{t.createNewSession}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4A90D9] text-white transition-transform duration-200 group-hover:translate-x-0.5">
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            </div>

            <div className="hidden shrink-0 sm:block">
              <img
                src="/assets/food.webp"
                alt={t.hubTitle}
                className="animate-float-slow h-32 w-32 object-contain drop-shadow-md"
              />
            </div>
          </div>
        </section>

        {/* Friend Groups Strip */}
        {presets.length > 0 && (
          <section className="animate-fade-in">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#1E293B]">{t.friendGroups}</h2>
              <span className="text-xs text-[#94A3B8]">{t.clickGroupHint}</span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {presets.map((preset) => (
                <div
                  key={preset.id}
                  className="group inline-flex items-center gap-2 rounded-2xl bg-white py-2 pl-3 pr-2 shadow-[0_2px_12px_rgba(74,144,217,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => openNewSession(preset.names)}
                    className="flex items-center gap-2.5 text-left"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EBF4FC] text-[#4A90D9]">
                      <Users className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-display text-xs font-bold text-[#1E293B]">
                        {preset.label}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {preset.names.length} {t.peopleUnit}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePreset(preset.id)}
                    className="rounded-full p-1 text-[#CBD5E1] transition hover:bg-[#FEF2F2] hover:text-[#DC6B5C]"
                    aria-label={preset.label}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Sessions List */}
        <section>
          <div className="mb-3.5 flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-[#1E293B]">
              {t.sessionsList}
              {sessions.length > 0 && (
                <span className="tabular-nums ml-2 rounded-full bg-[#EBF4FC] px-2.5 py-0.5 text-xs font-bold text-[#3678BF]">
                  {sessions.length}
                </span>
              )}
            </h2>
            {sessions.length > 0 && (
              <button
                type="button"
                onClick={() => openNewSession()}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#3678BF] transition hover:underline active:scale-95"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.newSessionLink}</span>
              </button>
            )}
          </div>

          {sessions.length === 0 ? (
            <div className="animate-fade-in flex flex-col items-center justify-center rounded-[28px] bg-white px-6 py-12 text-center shadow-[0_4px_20px_rgba(74,144,217,0.05)]">
              <img
                src="/assets/note.webp"
                alt={t.noSessionsTitle}
                className="h-28 w-28 object-contain drop-shadow-sm"
              />
              <h3 className="mt-3 font-display text-base font-bold text-[#1E293B]">
                {t.noSessionsTitle}
              </h3>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#64748B]">
                {t.noSessionsDesc}
              </p>
              <button
                type="button"
                onClick={() => openNewSession()}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#4A90D9] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:bg-[#3678BF] active:scale-95"
              >
                <Plus className="h-4 w-4" />
                <span>{t.createFirstSession}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.map((sess) => {
                const calc = calculateBill(sess);
                const categoryCfg = getCategoryConfig(sess.meta.category);
                const CategoryIcon = categoryCfg.icon;
                const payable = calc.breakdowns.filter((b) => !b.isPayer && !b.isWaived);
                const paidCount = payable.filter((b) => b.paymentStatus === "paid").length;

                return (
                  <div
                    key={sess.id}
                    className="animate-fade-in group flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-[0_4px_18px_rgba(74,144,217,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(74,144,217,0.1)] sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <button
                      type="button"
                      onClick={() => openSession(sess.id)}
                      className="flex min-w-0 flex-1 items-center gap-3.5 text-left sm:gap-4"
                    >
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-transform duration-200 group-hover:scale-105 sm:h-12 sm:w-12 ${categoryCfg.bg} ${categoryCfg.border} ${categoryCfg.text}`}
                      >
                        <CategoryIcon className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <h3 className="truncate font-display text-sm font-extrabold text-[#1E293B] sm:text-base">
                            {sess.meta.title || t.untitledBill}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold sm:px-2.5 ${categoryCfg.bg} ${categoryCfg.text}`}
                          >
                            <CategoryIcon className="h-3 w-3" />
                            {getCategoryLabel(sess.meta.category, lang)}
                          </span>
                          <span className="rounded-full bg-[#F4F8FC] px-2 py-0.5 text-[10px] font-bold text-[#4A90D9] sm:px-2.5">
                            {modeLabels[sess.splitMode]}
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B] sm:gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F8FC] px-2.5 py-0.5 text-[11px]">
                            <Calendar className="h-3 w-3 text-[#4A90D9]" />
                            {formatShortDate(sess.meta.date, lang)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F8FC] px-2.5 py-0.5 text-[11px]">
                            <Users className="h-3 w-3 text-[#4A90D9]" />
                            {sess.participants.length} {t.peopleUnit}
                          </span>
                          {payable.length > 0 && (
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                paidCount === payable.length
                                  ? "bg-[#E9F7EF] text-[#267A4D]"
                                  : "bg-[#F4F8FC] text-[#64748B]"
                              }`}
                            >
                              {paidCount}/{payable.length} {t.paidFraction}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#F1F5F9] pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
                      {sess.participants.length > 0 && (
                        <div className="hidden -space-x-2 sm:flex">
                          {sess.participants.slice(0, 4).map((p) => {
                            const theme = getParticipantTheme(p.colorIndex);
                            return (
                              <span
                                key={p.id}
                                className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white ring-2 ring-white ${theme.avatarBg}`}
                                title={p.name}
                              >
                                {getInitials(p.name)}
                              </span>
                            );
                          })}
                          {sess.participants.length > 4 && (
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EBF4FC] text-[10px] font-bold text-[#3678BF] ring-2 ring-white">
                              +{sess.participants.length - 4}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="text-right">
                        <p className="tabular-nums font-display text-sm font-extrabold text-[#1E293B] sm:text-base">
                          {formatCurrency(calc.exactGrandTotal, sess.meta.currency)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => openSession(sess.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F8FC] text-[#4A90D9] transition-all duration-200 group-hover:bg-[#4A90D9] group-hover:text-white active:scale-90"
                        aria-label={sess.meta.title}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteSession(sess.id)}
                        className="rounded-full p-1.5 text-[#CBD5E1] transition hover:bg-[#FEF2F2] hover:text-[#DC6B5C] active:scale-90"
                        aria-label={sess.meta.title}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <CreateSessionModal
        key={createOpen ? (presetSeedNames?.join(",") ?? "new") : "closed"}
        open={createOpen}
        initialNames={presetSeedNames}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {}}
      />

      <CopyrightFooter />
    </div>
  );
}
