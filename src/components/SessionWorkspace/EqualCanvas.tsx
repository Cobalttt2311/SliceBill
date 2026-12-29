import { Check } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";
import { useBillStore } from "../../store/useBillStore";
import type { BillSessionRecord } from "../../types/bill";
import { formatCurrency, getInitials, getParticipantTheme } from "../../utils/currency";
import { CurrencyInput } from "../common/CurrencyInput";

interface EqualCanvasProps {
  session: BillSessionRecord;
}

export function EqualCanvas({ session }: EqualCanvasProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);

  const setEqualTotal = useBillStore((s) => s.setEqualTotal);
  const toggleParticipantEqualActive = useBillStore((s) => s.toggleParticipantEqualActive);

  const currency = session.meta.currency;
  const activeCount = session.participants.filter((p) => p.isActiveInEqual).length;
  const perPerson = activeCount > 0 ? session.equalTotal / activeCount : 0;

  return (
    <div className="animate-fade-in space-y-4">
      <div className="rounded-[28px] bg-gradient-to-br from-[#64A8EB] via-[#7AB8F2] to-[#A7D4FA] p-6 text-center text-white shadow-[0_12px_30px_rgba(74,144,217,0.2)]">
        <p className="text-xs font-semibold text-white/85">
          {t.totalBill} ({currency})
        </p>
        <CurrencyInput
          value={session.equalTotal}
          currency={currency}
          onChange={setEqualTotal}
          ariaLabel={t.totalBill}
          className="mt-2 w-full bg-transparent text-center font-display text-3xl font-extrabold text-white placeholder:text-white/55 focus:outline-none sm:text-4xl"
        />
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold backdrop-blur-xs">
          <span className="tabular-nums">
            {formatCurrency(perPerson, currency)} {t.perPerson}
          </span>
          <span>—</span>
          <span>
            {activeCount} {t.activeParticipants}
          </span>
        </div>
      </div>

      <div className="rounded-[28px] bg-white p-5 shadow-[0_4px_20px_rgba(74,144,217,0.05)]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-[#1E293B]">{t.whoJoins}</h3>
          <span className="text-[11px] text-[#94A3B8]">{t.tapToToggle}</span>
        </div>

        {session.participants.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#64748B]">{t.addFriendsFirstEqual}</p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {session.participants.map((p) => {
              const theme = getParticipantTheme(p.colorIndex);
              const active = p.isActiveInEqual;

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleParticipantEqualActive(p.id)}
                  className={`flex items-center justify-between gap-2.5 rounded-2xl border-2 p-3 text-left transition ${
                    active
                      ? `${theme.bg} ${theme.border}`
                      : "border-transparent bg-[#F6F8FB] opacity-60 hover:opacity-100"
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                        active ? theme.avatarBg : "bg-[#CBD5E1]"
                      }`}
                    >
                      {getInitials(p.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-xs font-bold text-[#1E293B]">
                        {p.name}
                      </p>
                      <p className="tabular-nums truncate text-[11px] font-semibold text-[#475569]">
                        {active ? formatCurrency(perPerson, currency) : t.notJoining}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      active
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
    </div>
  );
}
