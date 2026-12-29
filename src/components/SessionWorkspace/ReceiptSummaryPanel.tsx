import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Pencil,
  Share2,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";
import { useBillStore } from "../../store/useBillStore";
import type { BillSessionRecord, CalculationResult } from "../../types/bill";
import { formatShortDate, getCategoryConfig, getCategoryLabel } from "../../utils/categories";
import {
  formatCurrency,
  formatSignedCurrency,
  getInitials,
  getParticipantTheme,
} from "../../utils/currency";
import { ExportModal } from "./ExportModal";

interface ReceiptSummaryPanelProps {
  session: BillSessionRecord;
  calculation: CalculationResult;
  onEditMeta: () => void;
}

export function ReceiptSummaryPanel({
  session,
  calculation,
  onEditMeta,
}: ReceiptSummaryPanelProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);
  const togglePaymentStatus = useBillStore((s) => s.togglePaymentStatus);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [mobileOpen, setMobileOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const currency = session.meta.currency;
  const categoryCfg = getCategoryConfig(session.meta.category);
  const CategoryIcon = categoryCfg.icon;
  const payerCount = calculation.breakdowns.filter((b) => b.isPayer).length;
  const paidDiff = Math.round(calculation.totalPaidByPayers - calculation.sumRoundedShares);

  const payable = calculation.breakdowns.filter((b) => !b.isPayer && !b.isWaived);
  const paidCount = payable.filter((b) => b.paymentStatus === "paid").length;
  const allPaid = payable.length > 0 && paidCount === payable.length;

  const toggleExpand = (id: string) =>
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const content = (
    <div className="space-y-3.5">
      {/* Rich Category + Session Info Card above Total Tagihan */}
      <button
        type="button"
        onClick={onEditMeta}
        className="group relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-[28px] border border-[#DCEAF7] bg-white p-4 text-left shadow-[0_6px_22px_rgba(74,144,217,0.07)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B9DAF7] hover:shadow-[0_10px_28px_rgba(74,144,217,0.12)] active:scale-[0.99]"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${categoryCfg.bg} ${categoryCfg.border} ${categoryCfg.text}`}
          >
            <CategoryIcon className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${categoryCfg.bg} ${categoryCfg.text}`}
            >
              {getCategoryLabel(session.meta.category, lang)}
            </span>
            <h2 className="mt-1 truncate font-display text-base font-extrabold text-[#1E293B] group-hover:text-[#2264A8]">
              {session.meta.title || t.newBillTitle}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F8FC] px-2.5 py-0.5">
                <Calendar className="h-3 w-3 text-[#4A90D9]" />
                {formatShortDate(session.meta.date, lang)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F8FC] px-2.5 py-0.5">
                <Users className="h-3 w-3 text-[#4A90D9]" />
                {session.participants.length} {t.peopleUnit}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F8FC] px-2.5 py-0.5 font-semibold text-[#335C85]">
                <Coins className="h-3 w-3 text-[#4A90D9]" />
                {currency}
              </span>
            </div>
          </div>
        </div>

        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F8FC] text-[#64748B] transition group-hover:bg-[#EBF4FC] group-hover:text-[#3678BF]">
          <Pencil className="h-3.5 w-3.5" />
        </span>
      </button>

      {/* Receipt Card */}
      <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_8px_28px_rgba(74,144,217,0.08)]">
        {/* Soft Sky Ticket Header */}
        <div className="bg-gradient-to-br from-[#5B9EE1] via-[#74B3F0] to-[#98CBF8] p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white/85">{t.totalBill}</span>
            {calculation.issues.length === 0 && calculation.breakdowns.length > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#267A4D]">
                <CheckCircle2 className="h-3 w-3" />
                {t.balancedBadge}
              </span>
            ) : calculation.issues.length > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF8EB] px-2.5 py-0.5 text-[11px] font-bold text-[#B46915]">
                <AlertTriangle className="h-3 w-3" />
                {calculation.issues.length} {t.notesCount}
              </span>
            ) : null}
          </div>

          <p className="tabular-nums mt-1 font-display text-3xl font-extrabold tracking-tight">
            {formatCurrency(calculation.exactGrandTotal, currency)}
          </p>

          {session.meta.notes.trim() && (
            <p className="mt-2 rounded-xl bg-white/15 px-3 py-1.5 text-[11px] text-white/95">
              {session.meta.notes}
            </p>
          )}
        </div>

        {/* Receipt Perforation Divider */}
        <div className="receipt-divider px-5 py-4">
          {/* Validation Warnings */}
          {calculation.issues.length > 0 && (
            <div className="mb-3 space-y-1.5">
              {calculation.issues.map((issue, idx) => (
                <div
                  key={`${issue.code}-${idx}`}
                  className={`flex items-start gap-2 rounded-2xl px-3 py-2 text-[11px] font-medium ${
                    issue.severity === "error"
                      ? "bg-[#FEF3F2] text-[#B43D30]"
                      : "bg-[#FFF8EB] text-[#9A5B13]"
                  }`}
                >
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{issue.message}</span>
                </div>
              ))}
            </div>
          )}

          {/* Mismatch note if multiple payers paid != total bill */}
          {payerCount > 0 &&
            calculation.sumRoundedShares > 0 &&
            Math.abs(paidDiff) > 1 && (
              <div className="mb-3 flex items-start gap-2 rounded-2xl bg-[#FFF8EB] px-3 py-2 text-[11px] font-medium text-[#9A5B13]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span className="tabular-nums">
                  {paidDiff < 0
                    ? `Total yang dibayar pembayar (${formatCurrency(
                        calculation.totalPaidByPayers,
                        currency
                      )}) masih kurang ${formatCurrency(
                        Math.abs(paidDiff),
                        currency
                      )} dari total tagihan.`
                    : `Total yang dibayar pembayar kelebihan ${formatCurrency(
                        paidDiff,
                        currency
                      )} dari total tagihan.`}
                </span>
              </div>
            )}

          {/* All Paid Badge */}
          {allPaid && (
            <div className="mb-3 flex items-center gap-2.5 rounded-2xl bg-[#EFFAF3] px-3 py-2.5">
              <img
                src="/assets/checkmark.webp"
                alt="Semua Lunas"
                className="h-9 w-9 shrink-0 object-contain"
              />
              <div>
                <p className="font-display text-xs font-bold text-[#1E6B42]">
                  {t.allPaidTitle}
                </p>
                <p className="text-[11px] text-[#2D7D52]">{t.allPaidSub}</p>
              </div>
            </div>
          )}

          {/* Multi-Payer Transfer List */}
          {calculation.settlements.length > 0 && (
            <div className="mb-4 rounded-2xl bg-[#F4F8FC] p-3">
              <p className="mb-2 text-[11px] font-bold text-[#335C85]">
                {t.transferDetails}
              </p>
              <div className="space-y-1.5">
                {calculation.settlements.map((t, idx) => (
                  <div
                    key={`${t.fromId}-${t.toId}-${idx}`}
                    className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs shadow-2xs"
                  >
                    <div className="flex min-w-0 items-center gap-1.5 font-semibold text-[#1E293B]">
                      <span className="truncate">{t.fromName}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#4A90D9]" />
                      <span className="truncate text-[#2264A8]">{t.toName}</span>
                    </div>
                    <span className="tabular-nums shrink-0 font-display font-extrabold text-[#1E293B]">
                      {formatCurrency(t.amount, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Per-Participant Clean Rows (Receipt Card stays clean without checkbox) */}
          {calculation.breakdowns.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#94A3B8]">
              {t.addFriendsForBreakdown}
            </p>
          ) : (
            <div className="divide-y divide-[#F1F5F9]">
              {calculation.breakdowns.map((b) => {
                const theme = getParticipantTheme(b.colorIndex);
                const isExpanded = Boolean(expandedIds[b.participantId]);

                return (
                  <div key={b.participantId} className="py-3 first:pt-1 last:pb-1">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleExpand(b.participantId)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${theme.avatarBg}`}
                        >
                          {getInitials(b.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-display text-sm font-bold text-[#1E293B]">
                              {b.name}
                            </span>
                            {b.isPayer ? (
                              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#EBF4FC] px-2 py-0.5 text-[10px] font-bold text-[#3678BF]">
                                <Wallet className="h-2.5 w-2.5" />
                                {t.payer}
                              </span>
                            ) : (
                              <span className="shrink-0 rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-semibold text-[#64748B]">
                                {t.covered}
                              </span>
                            )}
                          </div>
                          {b.isPayer ? (
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                              <span className="tabular-nums rounded-md bg-[#EBF4FC] px-2 py-0.5 font-semibold text-[#2264A8]">
                                {t.paidLabel} {formatCurrency(b.paidAmount, currency)}
                              </span>
                              {b.netBalance > 0.5 && (
                                <span className="tabular-nums rounded-md bg-[#E9F7EF] px-2 py-0.5 font-semibold text-[#267A4D]">
                                  {t.receiveLabel} {formatCurrency(b.netBalance, currency)}
                                </span>
                              )}
                            </div>
                          ) : (
                            <p className="inline-flex items-center gap-0.5 text-[11px] text-[#94A3B8]">
                              <span>{t.detailLabel}</span>
                              {isExpanded ? (
                                <ChevronUp className="h-3 w-3" />
                              ) : (
                                <ChevronDown className="h-3 w-3" />
                              )}
                            </p>
                          )}
                        </div>
                      </button>

                      <span className="tabular-nums shrink-0 font-display text-sm font-extrabold text-[#1E293B]">
                        {formatCurrency(b.roundedTotal, currency)}
                      </span>
                    </div>

                    {isExpanded && (
                      <div className="animate-fade-in mt-2 space-y-1 rounded-2xl bg-[#F8FBFF] px-3 py-2 text-[11px] text-[#475569]">
                        <div className="flex justify-between">
                          <span>{t.subtotalLabel}</span>
                          <span className="tabular-nums font-semibold">
                            {formatCurrency(b.baseSubtotal, currency)}
                          </span>
                        </div>
                        {Math.abs(b.itemAdjustmentsNet) > 0.005 && (
                          <div className="flex justify-between">
                            <span>{t.itemAdjLabel}</span>
                            <span className="tabular-nums font-semibold">
                              {formatSignedCurrency(b.itemAdjustmentsNet, currency)}
                            </span>
                          </div>
                        )}
                        {b.billCharges > 0 && (
                          <div className="flex justify-between">
                            <span>{t.taxChargeLabel}</span>
                            <span className="tabular-nums font-semibold">
                              +{formatCurrency(b.billCharges, currency)}
                            </span>
                          </div>
                        )}
                        {b.billDiscounts > 0 && (
                          <div className="flex justify-between text-[#267A4D]">
                            <span>{t.discountLabel}</span>
                            <span className="tabular-nums font-semibold">
                              -{formatCurrency(b.billDiscounts, currency)}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Payment Info Preview if filled */}
          {(session.paymentInfo.bankName.trim() ||
            session.paymentInfo.accountNumber.trim() ||
            session.paymentInfo.accountHolder.trim()) && (
            <div className="mt-4 rounded-2xl bg-[#F4F8FC] p-3 text-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#3678BF]">
                {t.transferInfoLabel}
              </p>
              <div className="mt-1 space-y-0.5">
                {(session.paymentInfo.bankName || session.paymentInfo.accountNumber) && (
                  <p className="truncate font-bold text-[#1E293B]">
                    {session.paymentInfo.bankName} {session.paymentInfo.accountNumber}
                  </p>
                )}
                {session.paymentInfo.accountHolder && (
                  <p className="truncate text-[11px] text-[#64748B]">
                    a.n. {session.paymentInfo.accountHolder}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Share & Export Button */}
          {calculation.breakdowns.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setExportOpen(true);
              }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#4A90D9] py-3 text-xs font-bold text-white shadow-[0_8px_20px_rgba(74,144,217,0.25)] transition-all duration-200 hover:bg-[#3678BF] active:scale-95 sm:text-sm"
            >
              <Share2 className="h-4 w-4" />
              <span>{t.shareSaveBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Dedicated Status Pembayaran Card (Outside Receipt Card) */}
      {payable.length > 0 && (
        <div className="rounded-[28px] bg-white p-5 shadow-[0_8px_28px_rgba(74,144,217,0.08)]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-extrabold text-[#1E293B]">
                {t.paymentStatusTitle}
              </h3>
              <p className="text-[11px] text-[#64748B]">{t.paymentStatusSub}</p>
            </div>
            <span
              className={`tabular-nums rounded-full px-2.5 py-1 text-[11px] font-bold ${
                allPaid
                  ? "bg-[#E9F7EF] text-[#1E6B42]"
                  : "bg-[#EBF4FC] text-[#3678BF]"
              }`}
            >
              {paidCount}/{payable.length} {t.paidBadge}
            </span>
          </div>

          <div className="space-y-2">
            {payable.map((b) => {
              const isPaid = b.paymentStatus === "paid";
              return (
                <button
                  key={b.participantId}
                  type="button"
                  role="checkbox"
                  aria-checked={isPaid}
                  onClick={() => togglePaymentStatus(b.participantId)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-150 active:scale-[0.99] ${
                    isPaid
                      ? "border-[#BBE5CE] bg-[#EFFAF3]"
                      : "border-[#E6F0FA] bg-[#F8FBFF] hover:border-[#B9DAF7]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isPaid
                          ? "border-[#267A4D] bg-[#267A4D] text-white"
                          : "border-[#94A3B8] bg-white text-transparent"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span
                      className={`truncate font-display text-xs font-bold sm:text-sm ${
                        isPaid ? "text-[#1E6B42]" : "text-[#1E293B]"
                      }`}
                    >
                      {b.name}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`tabular-nums text-xs font-extrabold ${
                        isPaid ? "text-[#267A4D]" : "text-[#1E293B]"
                      }`}
                    >
                      {formatCurrency(b.roundedTotal, currency)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isPaid
                          ? "bg-[#D7F1E2] text-[#1E6B42]"
                          : "bg-white text-[#64748B] ring-1 ring-[#E2ECF7]"
                      }`}
                    >
                      {isPaid ? t.paidStatusDone : t.paidStatusPending}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Summary */}
      <aside className="hidden lg:sticky lg:top-20 lg:block lg:self-start">{content}</aside>

      {/* Mobile Floating Bottom Bar */}
      <div className="fixed inset-x-4 bottom-4 z-30 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex w-full items-center justify-between rounded-full bg-[#1E293B] py-2.5 pl-5 pr-2.5 text-white shadow-xl"
        >
          <div className="text-left">
            <span className="block text-[10px] text-white/70">
              Total ({session.participants.length} {t.peopleUnit})
            </span>
            <span className="tabular-nums font-display text-base font-extrabold">
              {formatCurrency(calculation.exactGrandTotal, currency)}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#4A90D9] px-4 py-2 text-xs font-bold text-white">
            <span>{t.viewReceiptMobile}</span>
            <ChevronUp className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>

      {/* Mobile Sheet */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="animate-fade-in max-h-[85vh] w-full overflow-y-auto rounded-t-[32px] bg-[#F7FAFE] p-4 pb-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between px-2">
              <span className="font-display text-sm font-extrabold text-[#1E293B]">
                {t.receiptSummaryTitle}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#64748B]"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {content}
          </div>
        </div>
      )}

      <ExportModal
        open={exportOpen}
        session={session}
        calculation={calculation}
        onClose={() => setExportOpen(false)}
      />
    </>
  );
}
