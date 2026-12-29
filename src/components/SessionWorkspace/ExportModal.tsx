import { useRef, useState } from "react";
import { toJpeg, toPng } from "html-to-image";
import { Check, Copy, Download, X } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";
import type { BillSessionRecord, CalculationResult } from "../../types/bill";
import { formatShortDate, getCategoryConfig, getCategoryLabel } from "../../utils/categories";
import { formatCurrency, getInitials, getParticipantTheme } from "../../utils/currency";

interface ExportModalProps {
  open: boolean;
  session: BillSessionRecord;
  calculation: CalculationResult;
  onClose: () => void;
}

export function ExportModal({ open, session, calculation, onClose }: ExportModalProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);
  const cardRef = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState<"png" | "jpg" | null>(null);

  if (!open) return null;

  const currency = session.meta.currency;
  const categoryCfg = getCategoryConfig(session.meta.category);
  const CategoryIcon = categoryCfg.icon;
  const { paymentInfo } = session;
  const hasPayment = Boolean(
    paymentInfo.bankName.trim() ||
      paymentInfo.accountNumber.trim() ||
      paymentInfo.accountHolder.trim()
  );

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose();
    }, 170);
  };

  const buildPlainText = (): string => {
    const lines: string[] = [];
    const catLabel = getCategoryLabel(session.meta.category, lang);
    lines.push(`*${session.meta.title || t.newBillTitle}* (${catLabel})`);
    lines.push(`${t.datePrefix}: ${formatShortDate(session.meta.date, lang)}`);
    lines.push(`${t.totalBill}: *${formatCurrency(calculation.exactGrandTotal, currency)}*`);
    lines.push("");

    if (calculation.breakdowns.length > 0) {
      lines.push(`*${t.perPersonSection}:*`);
      calculation.breakdowns.forEach((b) => {
        const tag = b.isPayer ? ` (${t.payer})` : b.isWaived ? ` (${t.freeTag})` : "";
        const status =
          !b.isPayer && !b.isWaived && b.paymentStatus === "paid"
            ? ` ✅ ${t.paidBadge}`
            : "";
        lines.push(`- ${b.name}: ${formatCurrency(b.roundedTotal, currency)}${tag}${status}`);
      });
    }

    if (calculation.settlements.length > 0) {
      lines.push("");
      lines.push(`*${t.transferDetails}:*`);
      calculation.settlements.forEach((tRow) => {
        lines.push(`- ${tRow.fromName} → ${tRow.toName}: *${formatCurrency(tRow.amount, currency)}*`);
      });
    }

    if (paymentInfo.bankName.trim() || paymentInfo.accountNumber.trim() || paymentInfo.accountHolder.trim()) {
      lines.push("");
      lines.push(`*${t.paymentInfoSection}:*`);
      if (paymentInfo.bankName.trim() || paymentInfo.accountNumber.trim()) {
        lines.push(`${paymentInfo.bankName} ${paymentInfo.accountNumber}`.trim());
      }
      if (paymentInfo.accountHolder.trim()) {
        lines.push(`a.n. ${paymentInfo.accountHolder}`);
      }
    }

    if (session.meta.notes.trim()) {
      lines.push("");
      lines.push(`${t.notesPrefix}: ${session.meta.notes}`);
    }

    lines.push("");
    lines.push(`_${t.sharedWith}_`);
    return lines.join("\n");
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadImage = async (format: "png" | "jpg") => {
    if (!cardRef.current) return;
    setDownloading(format);
    try {
      const slug = (session.meta.title || "slicebill")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const filename = `${slug || "slicebill"}-${session.meta.date}.${format}`;

      const dataUrl =
        format === "png"
          ? await toPng(cardRef.current, { pixelRatio: 2, backgroundColor: "#F4F8FC" })
          : await toJpeg(cardRef.current, {
              pixelRatio: 2,
              quality: 0.95,
              backgroundColor: "#F4F8FC",
            });

      const link = document.createElement("a");
      link.download = filename;
      link.href = dataUrl;
      link.click();
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-xs sm:items-center sm:p-4 ${
        closing ? "animate-backdrop-out" : "animate-backdrop-in"
      }`}
      onClick={handleClose}
    >
      <div
        className={`max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-[32px] bg-[#F7FAFE] p-5 shadow-2xl sm:rounded-[32px] sm:p-6 ${
          closing ? "animate-modal-out" : "animate-modal-in"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/assets/photo.webp" alt="" className="h-9 w-9 object-contain" />
            <div>
              <h3 className="font-display text-base font-extrabold text-[#1E293B]">
                {t.exportModalTitle}
              </h3>
              <p className="text-[11px] text-[#64748B]">{t.exportModalSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#64748B] transition hover:text-[#1E293B] active:scale-90"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Exportable Card Preview */}
        <div ref={cardRef} className="rounded-[28px] bg-[#F4F8FC] p-2">
          <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
            <div className="bg-gradient-to-br from-[#5B9EE1] via-[#74B3F0] to-[#98CBF8] p-5 text-white">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
                  <CategoryIcon className="h-3 w-3" />
                  {getCategoryLabel(session.meta.category, lang)}
                </span>
                <span className="text-[11px] font-semibold text-white/90">
                  {formatShortDate(session.meta.date, lang)}
                </span>
              </div>

              <h4 className="mt-2.5 font-display text-lg font-extrabold">
                {session.meta.title || t.newBillTitle}
              </h4>
              <p className="tabular-nums mt-1 font-display text-2xl font-extrabold">
                {formatCurrency(calculation.exactGrandTotal, currency)}
              </p>
            </div>

            <div className="space-y-3 p-4">
              {calculation.breakdowns.length > 0 && (
                <div className="space-y-2">
                  {calculation.breakdowns.map((b) => {
                    const theme = getParticipantTheme(b.colorIndex);
                    return (
                      <div
                        key={b.participantId}
                        className="flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white ${theme.avatarBg}`}
                          >
                            {getInitials(b.name)}
                          </span>
                          <span className="font-bold text-[#1E293B]">{b.name}</span>
                          <span className="rounded-full bg-[#F4F8FC] px-2 py-0.5 text-[10px] font-semibold text-[#4A90D9]">
                            {b.isPayer ? t.payer : b.isWaived ? t.freeTag : t.covered}
                          </span>
                        </div>
                        <span className="tabular-nums font-display font-extrabold text-[#1E293B]">
                          {formatCurrency(b.roundedTotal, currency)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {calculation.settlements.length > 0 && (
                <div className="rounded-2xl bg-[#F4F8FC] p-3">
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#3678BF]">
                    {t.transferToPayer}
                  </p>
                  <div className="space-y-1">
                    {calculation.settlements.map((t, i) => (
                      <div key={i} className="flex justify-between text-xs font-semibold">
                        <span className="text-[#334155]">
                          {t.fromName} → {t.toName}
                        </span>
                        <span className="tabular-nums font-bold text-[#1E293B]">
                          {formatCurrency(t.amount, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hasPayment && (
                <div className="rounded-2xl border border-[#E6F0FA] p-3 text-xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#4A90D9]">
                    {t.paymentInfoSection}
                  </p>
                  <div className="mt-1 space-y-0.5">
                    {(paymentInfo.bankName || paymentInfo.accountNumber) && (
                      <p className="font-bold text-[#1E293B]">
                        {paymentInfo.bankName} {paymentInfo.accountNumber}
                      </p>
                    )}
                    {paymentInfo.accountHolder && (
                      <p className="text-[11px] text-[#64748B]">a.n. {paymentInfo.accountHolder}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-2.5 text-[10px] text-[#94A3B8]">
                <img
                  src="/assets/logo.webp"
                  alt="SliceBill"
                  className="h-7 w-auto object-contain"
                />
                <span>{session.participants.length} {t.peopleUnit}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white py-3 text-xs font-bold text-[#1E293B] shadow-xs transition hover:bg-[#EBF4FC] active:scale-95"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#267A4D]" />
                <span className="text-[#267A4D]">{t.copied}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#4A90D9]" />
                <span>{t.copyText}</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={downloading !== null}
            onClick={() => handleDownloadImage("png")}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#4A90D9] py-3 text-xs font-bold text-white shadow-xs transition hover:bg-[#3678BF] active:scale-95 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>{downloading === "png" ? "..." : "PNG"}</span>
          </button>

          <button
            type="button"
            disabled={downloading !== null}
            onClick={() => handleDownloadImage("jpg")}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#1E293B] py-3 text-xs font-bold text-white shadow-xs transition hover:bg-[#334155] active:scale-95 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>{downloading === "jpg" ? "..." : "JPG"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
