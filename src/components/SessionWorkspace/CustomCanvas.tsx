import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";
import { useBillStore } from "../../store/useBillStore";
import type { BillSessionRecord } from "../../types/bill";
import { formatCurrency, getInitials, getParticipantTheme } from "../../utils/currency";
import { CurrencyInput } from "../common/CurrencyInput";

interface CustomCanvasProps {
  session: BillSessionRecord;
}

export function CustomCanvas({ session }: CustomCanvasProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);

  const setCustomTargetTotal = useBillStore((s) => s.setCustomTargetTotal);
  const setCustomInputType = useBillStore((s) => s.setCustomInputType);
  const setCustomAllocation = useBillStore((s) => s.setCustomAllocation);
  const distributeCustomEqually = useBillStore((s) => s.distributeCustomEqually);

  const currency = session.meta.currency;
  const allocatedSum = session.participants.reduce(
    (sum, p) => sum + (session.customAllocations[p.id] ?? 0),
    0
  );
  const expected =
    session.customInputType === "percentage" ? 100 : session.customTargetTotal;
  const diff = Number((allocatedSum - expected).toFixed(2));
  const isBalanced =
    session.participants.length > 0 && Math.abs(allocatedSum - expected) <= 0.01;

  return (
    <div className="animate-fade-in space-y-4">
      {/* Compact Target Total + Mode Toggle */}
      <div className="rounded-[28px] bg-white p-5 shadow-[0_4px_20px_rgba(74,144,217,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <label className="block text-[11px] font-semibold text-[#64748B]">
              {t.totalBill} ({currency})
            </label>
            <CurrencyInput
              value={session.customTargetTotal}
              currency={currency}
              onChange={setCustomTargetTotal}
              ariaLabel="Total Tagihan Custom"
              className="mt-0.5 w-full bg-transparent font-display text-2xl font-extrabold text-[#1E293B] placeholder:text-[#CBD5E1] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full bg-[#F1F6FC] p-1">
              <button
                type="button"
                onClick={() => setCustomInputType("amount")}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-all duration-200 active:scale-95 ${
                  session.customInputType === "amount"
                    ? "bg-white text-[#2264A8] shadow-2xs"
                    : "text-[#64748B]"
                }`}
              >
                {currency}
              </button>
              <button
                type="button"
                onClick={() => setCustomInputType("percentage")}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-all duration-200 active:scale-95 ${
                  session.customInputType === "percentage"
                    ? "bg-white text-[#2264A8] shadow-2xs"
                    : "text-[#64748B]"
                }`}
              >
                %
              </button>
            </div>
            <button
              type="button"
              onClick={distributeCustomEqually}
              disabled={session.participants.length === 0}
              className="rounded-full bg-[#EBF4FC] px-3 py-1.5 text-xs font-bold text-[#3678BF] transition-all duration-200 hover:bg-[#DCECFB] active:scale-95 disabled:opacity-40"
            >
              {t.splitEquallyBtn}
            </button>
          </div>
        </div>

        {/* Stacked Proportional Bar */}
        {session.participants.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="flex h-2.5 w-full gap-1 overflow-hidden rounded-full bg-[#EEF3F8]">
              {session.participants.map((p) => {
                const raw = session.customAllocations[p.id] ?? 0;
                const pct =
                  session.customInputType === "percentage"
                    ? raw
                    : session.customTargetTotal > 0
                      ? (raw / session.customTargetTotal) * 100
                      : 0;
                if (pct <= 0) return null;
                return (
                  <div
                    key={p.id}
                    style={{
                      width: `${Math.min(100, pct)}%`,
                      backgroundColor: getParticipantTheme(p.colorIndex).bar,
                    }}
                    className="h-full rounded-full transition-all duration-200"
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  isBalanced ? "text-[#267A4D]" : "text-[#B46915]"
                }`}
              >
                {isBalanced ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t.balanced}
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {session.customInputType === "percentage"
                      ? diff > 0
                        ? `${t.percentOver} ${diff.toFixed(1)}%`
                        : `${t.percentUnder} ${Math.abs(diff).toFixed(1)}%`
                      : diff > 0
                        ? `${t.amountOver} ${formatCurrency(diff, currency)}`
                        : `${t.amountUnder} ${formatCurrency(Math.abs(diff), currency)}`}
                  </>
                )}
              </span>

              <span className="tabular-nums font-bold text-[#475569]">
                {session.customInputType === "percentage"
                  ? `${allocatedSum.toFixed(1)}% / 100%`
                  : `${formatCurrency(allocatedSum, currency)}`}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Participant Sliders */}
      <div className="space-y-2.5">
        {session.participants.map((p) => {
          const theme = getParticipantTheme(p.colorIndex);
          const value = session.customAllocations[p.id] ?? 0;
          const computed =
            session.customInputType === "percentage"
              ? (session.customTargetTotal * value) / 100
              : value;
          const maxSlider =
            session.customInputType === "percentage"
              ? 100
              : Math.max(session.customTargetTotal, value, 1000);
          const formattedText = formatCurrency(value, currency);

          return (
            <div
              key={p.id}
              className="animate-fade-in rounded-3xl bg-white p-4 shadow-[0_4px_16px_rgba(74,144,217,0.04)] transition-shadow duration-200 hover:shadow-[0_6px_22px_rgba(74,144,217,0.08)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${theme.avatarBg}`}
                  >
                    {getInitials(p.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-[#1E293B]">
                      {p.name}
                    </p>
                    <p className="tabular-nums text-[11px] text-[#64748B]">
                      {session.customInputType === "percentage"
                        ? formatCurrency(computed, currency)
                        : session.customTargetTotal > 0
                          ? `${((value / session.customTargetTotal) * 100).toFixed(0)}%`
                          : "0%"}
                    </p>
                  </div>
                </div>

                {session.customInputType === "percentage" ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={value || ""}
                      onChange={(e) => setCustomAllocation(p.id, Number(e.target.value) || 0)}
                      placeholder="0"
                      className="tabular-nums w-20 rounded-xl bg-[#F4F8FC] px-3 py-1.5 text-right font-display text-sm font-extrabold text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
                    />
                    <span className="w-5 text-xs font-bold text-[#94A3B8]">%</span>
                  </div>
                ) : (
                  <div
                    style={{ width: `${Math.max(12, formattedText.length + 3)}ch` }}
                    className="max-w-full shrink-0"
                  >
                    <CurrencyInput
                      value={value}
                      currency={currency}
                      onChange={(val) => setCustomAllocation(p.id, val)}
                      ariaLabel={`Nominal ${p.name}`}
                      className="w-full rounded-xl bg-[#F4F8FC] px-3.5 py-1.5 text-right font-display text-sm font-extrabold text-[#1E293B] transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
                    />
                  </div>
                )}
              </div>

              <div className="mt-3">
                <input
                  type="range"
                  min={0}
                  max={maxSlider}
                  step={
                    session.customInputType === "percentage"
                      ? 1
                      : currency === "IDR"
                        ? 500
                        : 1
                  }
                  value={value}
                  onChange={(e) => setCustomAllocation(p.id, Number(e.target.value) || 0)}
                  style={{ accentColor: theme.bar }}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#EDF2F7]"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
