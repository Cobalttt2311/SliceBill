import { useState } from "react";
import { Check, ChevronDown, Gift, Wallet } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";
import { useBillStore } from "../../store/useBillStore";
import type { BillSessionRecord } from "../../types/bill";
import { getInitials, getParticipantTheme } from "../../utils/currency";
import { CurrencyInput } from "../common/CurrencyInput";

interface ExtraOptionsCardsProps {
  session: BillSessionRecord;
}

export function ExtraOptionsCards({ session }: ExtraOptionsCardsProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);

  const updateSubsidy = useBillStore((s) => s.updateSubsidy);
  const updatePaymentInfo = useBillStore((s) => s.updatePaymentInfo);

  const [showSubsidy, setShowSubsidy] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const currency = session.meta.currency;
  const { subsidy, paymentInfo } = session;

  const toggleWaivedParticipant = (id: string) => {
    const exists = subsidy.waivedParticipantIds.includes(id);
    const next = exists
      ? subsidy.waivedParticipantIds.filter((wid) => wid !== id)
      : [...subsidy.waivedParticipantIds, id];
    updateSubsidy({ waivedParticipantIds: next });
  };

  const hasPaymentDetails = Boolean(
    paymentInfo.bankName.trim() ||
      paymentInfo.accountNumber.trim() ||
      paymentInfo.accountHolder.trim()
  );

  return (
    <div className="space-y-4">
      {/* Treat / Subsidy Card */}
      <section className="overflow-hidden rounded-[28px] bg-white shadow-[0_4px_20px_rgba(74,144,217,0.05)]">
        <button
          type="button"
          onClick={() => setShowSubsidy((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left transition hover:bg-[#FAFCFF]"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#EBF4FC] text-[#4A90D9]">
              <Gift className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-[#1E293B]">
                {t.subsidyTitle}
              </p>
              <p className="text-[11px] text-[#64748B]">
                {subsidy.enabled ? t.subsidyActive : t.subsidyOptional}
              </p>
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[#64748B] transition-transform duration-200 ${
              showSubsidy ? "rotate-180" : ""
            }`}
          />
        </button>

        {showSubsidy && (
          <div className="animate-fade-in space-y-3 border-t border-[#F1F5F9] p-5 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#1E293B]">{t.enableSubsidy}</p>
                <p className="text-[11px] text-[#64748B]">{t.enableSubsidySub}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={subsidy.enabled}
                onClick={() => updateSubsidy({ enabled: !subsidy.enabled })}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                  subsidy.enabled ? "bg-[#4A90D9]" : "bg-[#CBD5E1]"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                    subsidy.enabled ? "translate-x-4.5" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {subsidy.enabled && (
              <div className="animate-fade-in space-y-3 rounded-2xl bg-[#F8FBFF] p-3.5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={subsidy.donorName}
                    onChange={(e) => updateSubsidy({ donorName: e.target.value })}
                    placeholder={t.donorPlaceholder}
                    className="rounded-xl bg-white px-3 py-2 text-xs font-medium text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
                  />
                  <div className="inline-flex rounded-xl bg-[#EAF1F8] p-1">
                    <button
                      type="button"
                      onClick={() => updateSubsidy({ type: "fixed" })}
                      className={`flex-1 rounded-lg py-1 text-xs font-bold transition ${
                        subsidy.type === "fixed"
                          ? "bg-white text-[#2264A8] shadow-2xs"
                          : "text-[#64748B]"
                      }`}
                    >
                      {t.fixedAmountOpt}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSubsidy({ type: "waiver" })}
                      className={`flex-1 rounded-lg py-1 text-xs font-bold transition ${
                        subsidy.type === "waiver"
                          ? "bg-white text-[#2264A8] shadow-2xs"
                          : "text-[#64748B]"
                      }`}
                    >
                      {t.waivePeopleOpt}
                    </button>
                  </div>
                </div>

                {subsidy.type === "fixed" ? (
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#64748B]">
                      {t.treatAmountLabel} ({currency})
                    </label>
                    <CurrencyInput
                      value={subsidy.amount}
                      currency={currency}
                      onChange={(val) => updateSubsidy({ amount: val })}
                      className="w-full rounded-xl bg-white px-3.5 py-2 text-sm font-extrabold text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-2 block text-[11px] font-semibold text-[#64748B]">
                      {t.pickWaivedLabel}
                    </label>
                    {session.participants.length === 0 ? (
                      <p className="rounded-2xl bg-white px-4 py-4 text-center text-xs text-[#94A3B8]">
                        {t.addFriendsFirst}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {session.participants.map((p) => {
                          const theme = getParticipantTheme(p.colorIndex);
                          const waived = subsidy.waivedParticipantIds.includes(p.id);
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => toggleWaivedParticipant(p.id)}
                              className={`flex items-center justify-between gap-2.5 rounded-2xl border-2 p-2.5 text-left transition-all duration-150 active:scale-[0.98] ${
                                waived
                                  ? `${theme.bg} ${theme.border}`
                                  : "border-transparent bg-white hover:border-[#DCEAF7]"
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                                    waived ? theme.avatarBg : "bg-[#CBD5E1]"
                                  }`}
                                >
                                  {getInitials(p.name)}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate font-display text-xs font-bold text-[#1E293B]">
                                    {p.name}
                                  </p>
                                  <p className="text-[10px] font-medium text-[#64748B]">
                                    {waived ? t.waivedStatus : t.tapToWaive}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition ${
                                  waived
                                    ? `${theme.avatarBg} text-white`
                                    : "border-2 border-[#CBD5E1] bg-white text-transparent"
                                }`}
                              >
                                <Check className="h-3 w-3" />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Payment Info Card */}
      <section className="overflow-hidden rounded-[28px] bg-white shadow-[0_4px_20px_rgba(74,144,217,0.05)]">
        <button
          type="button"
          onClick={() => setShowPayment((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left transition hover:bg-[#FAFCFF]"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#EBF4FC] text-[#4A90D9]">
              <Wallet className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-[#1E293B]">
                {t.paymentInfoTitle}
              </p>
              <p className="text-[11px] text-[#64748B]">
                {hasPaymentDetails ? t.paymentReady : t.paymentOptional}
              </p>
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[#64748B] transition-transform duration-200 ${
              showPayment ? "rotate-180" : ""
            }`}
          />
        </button>

        {showPayment && (
          <div className="animate-fade-in space-y-3 border-t border-[#F1F5F9] p-5 pt-4">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#64748B]">
                {t.bankEwalletLabel}
              </label>
              <input
                type="text"
                value={paymentInfo.bankName}
                onChange={(e) => updatePaymentInfo({ bankName: e.target.value })}
                placeholder={t.bankEwalletPlaceholder}
                className="w-full rounded-xl bg-[#F4F8FC] px-3.5 py-2.5 text-xs font-medium text-[#1E293B] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
              />
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#64748B]">
                  {t.accountNumberLabel}
                </label>
                <input
                  type="text"
                  value={paymentInfo.accountNumber}
                  onChange={(e) => updatePaymentInfo({ accountNumber: e.target.value })}
                  placeholder={t.accountNumberPlaceholder}
                  className="tabular-nums w-full rounded-xl bg-[#F4F8FC] px-3.5 py-2.5 text-xs font-medium text-[#1E293B] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#64748B]">
                  {t.accountHolderLabel}
                </label>
                <input
                  type="text"
                  value={paymentInfo.accountHolder}
                  onChange={(e) => updatePaymentInfo({ accountHolder: e.target.value })}
                  placeholder={t.accountHolderPlaceholder}
                  className="w-full rounded-xl bg-[#F4F8FC] px-3.5 py-2.5 text-xs font-medium text-[#1E293B] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
