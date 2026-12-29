import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Info,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";
import { useBillStore } from "../../store/useBillStore";
import { calculateBill } from "../../engine/calculator";
import type {
  AdjustmentDirection,
  AdjustmentUnit,
  BillSessionRecord,
  CurrencyCode,
  Participant,
  SessionCategory,
  SplitMode,
} from "../../types/bill";
import {
  formatCurrency,
  getInitials,
  getParticipantTheme,
} from "../../utils/currency";
import { CategorySelect } from "../../components/common/CategorySelect";
import { CurrencySelect } from "../../components/common/CurrencySelect";
import { CurrencyInput } from "../../components/common/CurrencyInput";
import { LanguageToggle } from "../../components/common/LanguageToggle";
import { EqualCanvas } from "../../components/SessionWorkspace/EqualCanvas";
import { ItemizedCanvas } from "../../components/SessionWorkspace/ItemizedCanvas";
import { CustomCanvas } from "../../components/SessionWorkspace/CustomCanvas";
import { ExtraOptionsCards } from "../../components/SessionWorkspace/ExtraOptionsCards";
import { ReceiptSummaryPanel } from "../../components/SessionWorkspace/ReceiptSummaryPanel";
import { CopyrightFooter } from "../../components/common/CopyrightFooter";

interface SessionWorkspacePageProps {
  session: BillSessionRecord;
  onBackToHub: () => void;
}

export function SessionWorkspacePage({
  session,
  onBackToHub,
}: SessionWorkspacePageProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);

  const modeTabs: { id: SplitMode; label: string }[] = [
    { id: "equal", label: t.tabEqual },
    { id: "itemized", label: t.tabItemized },
    { id: "custom", label: t.tabCustom },
  ];

  const updateMeta = useBillStore((s) => s.updateMeta);
  const addParticipant = useBillStore((s) => s.addParticipant);
  const updateParticipantName = useBillStore((s) => s.updateParticipantName);
  const removeParticipant = useBillStore((s) => s.removeParticipant);
  const togglePayer = useBillStore((s) => s.togglePayer);
  const setPaidAmount = useBillStore((s) => s.setPaidAmount);
  const setSplitMode = useBillStore((s) => s.setSplitMode);
  const addAdjustment = useBillStore((s) => s.addAdjustment);
  const removeAdjustment = useBillStore((s) => s.removeAdjustment);

  const [metaModalOpen, setMetaModalOpen] = useState(false);
  const [showPesertaInfo, setShowPesertaInfo] = useState(false);
  const [addingPerson, setAddingPerson] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [renameInput, setRenameInput] = useState("");

  // Compact Taxes & Discounts drawer
  const [showTaxes, setShowTaxes] = useState(false);
  const [adjLabel, setAdjLabel] = useState("");
  const [adjDirection, setAdjDirection] = useState<AdjustmentDirection>("charge");
  const [adjUnit, setAdjUnit] = useState<AdjustmentUnit>("percent");
  const [adjValue, setAdjValue] = useState(0);

  const calculation = useMemo(() => calculateBill(session), [session]);
  const breakdownMap = useMemo(
    () => new Map(calculation.breakdowns.map((b) => [b.participantId, b])),
    [calculation.breakdowns]
  );

  const selectedPerson: Participant | null =
    session.participants.find((p) => p.id === selectedPersonId) ?? null;

  const currency = session.meta.currency;

  const handleAddPerson = (e: FormEvent) => {
    e.preventDefault();
    if (!newPersonName.trim()) return;
    addParticipant(newPersonName);
    setNewPersonName("");
    setAddingPerson(false);
  };

  const openPersonModal = (person: Participant) => {
    setSelectedPersonId(person.id);
    setRenameInput(person.name);
  };

  const handleRenamePerson = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedPerson || !renameInput.trim()) return;
    updateParticipantName(selectedPerson.id, renameInput);
    setSelectedPersonId(null);
  };

  const handleAddAdjustment = (e: FormEvent) => {
    e.preventDefault();
    if (adjValue <= 0) return;
    addAdjustment({
      label: adjLabel.trim() || (adjDirection === "charge" ? "Pajak / Biaya" : "Diskon"),
      direction: adjDirection,
      unit: adjUnit,
      value: adjValue,
      scope: "bill",
    });
    setAdjLabel("");
    setAdjValue(0);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFE] text-[#1E293B]">
      {/* Minimalist Top Bar */}
      <header className="sticky top-0 z-20 bg-[#F7FAFE]/90 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 sm:h-20 sm:px-6">
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={onBackToHub}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#475569] shadow-[0_2px_10px_rgba(74,144,217,0.08)] transition-all duration-200 hover:bg-[#EBF4FC] hover:text-[#2264A8] active:scale-95 sm:h-10 sm:w-10"
              aria-label="Back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center justify-center">
            <img
              src="/assets/logo.webp"
              alt="SliceBill"
              className="h-13 w-auto object-contain sm:h-18"
            />
          </div>

          <div className="flex items-center justify-end gap-1.5 sm:gap-2">
            <LanguageToggle />
            <button
              type="button"
              onClick={() => setMetaModalOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#475569] shadow-[0_2px_10px_rgba(74,144,217,0.08)] transition-all duration-200 hover:bg-[#EBF4FC] hover:text-[#2264A8] active:scale-95 sm:h-10 sm:w-10"
              title={t.sessionDetails}
              aria-label={t.sessionDetails}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-2 sm:px-6 lg:pb-12">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Focused Canvas (7 cols) */}
          <div className="space-y-5 lg:col-span-7">
            {/* Participant Cards */}
            <section>
              <div className="mb-2.5 flex items-center gap-2 px-1">
                <span className="font-display text-sm font-bold text-[#1E293B]">
                  {t.participants}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPesertaInfo((v) => !v)}
                  className={`flex h-5 w-5 items-center justify-center rounded-full transition-colors ${
                    showPesertaInfo
                      ? "bg-[#4A90D9] text-white"
                      : "bg-[#E2ECF7] text-[#4A90D9] hover:bg-[#CFE2F4]"
                  }`}
                  aria-label="Info"
                >
                  <Info className="h-3 w-3" />
                </button>
              </div>

              {showPesertaInfo && (
                <div className="animate-fade-in mb-3 rounded-2xl bg-[#EBF4FC] px-3.5 py-2 text-xs text-[#335C85]">
                  {t.participantsHint}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {session.participants.map((p) => {
                  const theme = getParticipantTheme(p.colorIndex);
                  const b = breakdownMap.get(p.id);
                  const isPaid = p.paymentStatus === "paid";
                  const activePayerIds =
                    session.payerIds ?? (session.payerId ? [session.payerId] : []);
                  const isPayer = activePayerIds.includes(p.id);
                  const explicitPaid = session.paidAmounts?.[p.id] ?? 0;
                  const remainingToPay = Math.max(
                    0,
                    Math.round(calculation.sumRoundedShares - calculation.totalPaidByPayers)
                  );

                  return (
                    <div
                      key={p.id}
                      className={`rounded-2xl border p-3 transition ${theme.bg} ${theme.border}`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => openPersonModal(p)}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${theme.avatarBg}`}
                          >
                            {getInitials(p.name)}
                          </span>
                          <div className="min-w-0">
                            <p className={`truncate font-display text-xs font-bold ${theme.text}`}>
                              {p.name}
                            </p>
                            <p className="tabular-nums text-xs font-extrabold text-[#1E293B]">
                              {formatCurrency(b?.roundedTotal ?? 0, currency)}
                            </p>
                          </div>
                        </button>

                        {isPaid && !isPayer && (
                          <span className="rounded-full bg-[#D7F1E2] px-2 py-0.5 text-[10px] font-bold text-[#1E6B42]">
                            {t.paidBadge}
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between rounded-xl bg-white/80 px-2.5 py-1.5">
                        <div className="flex items-center gap-1.5">
                          {isPayer && (
                            <img
                              src="/assets/wallet.webp"
                              alt=""
                              className="animate-pop-in h-4 w-4 object-contain"
                            />
                          )}
                          <span
                            className={`text-[11px] font-semibold ${
                              isPayer ? "text-[#2264A8]" : "text-[#64748B]"
                            }`}
                          >
                            {isPayer ? t.payer : t.covered}
                          </span>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={isPayer}
                          aria-label={p.name}
                          onClick={() => togglePayer(p.id, remainingToPay)}
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                            isPayer ? "bg-[#4A90D9]" : "bg-[#CBD5E1]"
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                              isPayer ? "translate-x-4.5" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>

                      {isPayer && activePayerIds.length > 1 && (
                        <div className="animate-fade-in mt-2">
                          <label className="mb-1 block text-[10px] font-semibold text-[#335C85]">
                            {t.howMuchPaid}
                          </label>
                          <CurrencyInput
                            value={explicitPaid}
                            currency={currency}
                            onChange={(val) => setPaidAmount(p.id, val)}
                            ariaLabel={p.name}
                            className="w-full rounded-xl bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/30"
                          />
                        </div>
                      )}
                      {isPayer && activePayerIds.length === 1 && (
                        <p className="mt-1.5 text-center text-[10px] font-semibold text-[#3678BF]">
                          {t.paysAll}
                        </p>
                      )}
                    </div>
                  );
                })}

                {/* Card Add Participant */}
                {addingPerson ? (
                  <form
                    onSubmit={handleAddPerson}
                    className="flex flex-col justify-between rounded-2xl border-2 border-[#4A90D9] bg-white p-3 shadow-xs"
                  >
                    <input
                      type="text"
                      value={newPersonName}
                      onChange={(e) => setNewPersonName(e.target.value)}
                      placeholder={t.friendNamePlaceholder}
                      autoFocus
                      className="w-full rounded-xl bg-[#F4F8FC] px-3 py-2 text-xs font-semibold text-[#1E293B] focus:outline-none"
                    />
                    <div className="mt-2 flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAddingPerson(false);
                          setNewPersonName("");
                        }}
                        className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#64748B] hover:bg-[#F4F8FC]"
                      >
                        {t.cancel}
                      </button>
                      <button
                        type="submit"
                        disabled={!newPersonName.trim()}
                        className="rounded-full bg-[#4A90D9] px-3 py-1 text-[11px] font-bold text-white disabled:opacity-40"
                      >
                        {t.save}
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingPerson(true)}
                    className="flex min-h-[100px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[#B9DAF7] bg-white/80 p-3 text-xs font-bold text-[#4A90D9] transition hover:border-[#4A90D9] hover:bg-[#EBF4FC]/60"
                  >
                    <img src="/assets/add.webp" alt="" className="h-8 w-8 object-contain" />
                    <span>{t.addFriend}</span>
                  </button>
                )}
              </div>
            </section>

            {/* Clean Pill Mode Switcher */}
            <div
              className="grid grid-cols-3 rounded-full bg-[#EAF1F8] p-1"
              role="tablist"
              aria-label="Split Mode"
            >
              {modeTabs.map((tab) => {
                const active = session.splitMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSplitMode(tab.id)}
                    className={`rounded-full py-2 text-xs font-bold transition sm:text-sm ${
                      active
                        ? "bg-white text-[#1E293B] shadow-[0_2px_8px_rgba(30,41,59,0.08)]"
                        : "text-[#64748B] hover:text-[#1E293B]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Active Split Canvas */}
            {session.splitMode === "equal" && <EqualCanvas session={session} />}
            {session.splitMode === "itemized" && <ItemizedCanvas session={session} />}
            {session.splitMode === "custom" && <CustomCanvas session={session} />}

            {/* Compact Pajak & Diskon Section (uses taxes.webp) */}
            <section className="overflow-hidden rounded-[28px] bg-white shadow-[0_4px_20px_rgba(74,144,217,0.05)]">
              <button
                type="button"
                onClick={() => setShowTaxes((v) => !v)}
                className="flex w-full items-center justify-between px-5 py-3.5 text-left transition hover:bg-[#FAFCFF]"
              >
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/taxes.webp"
                    alt="Pajak dan Diskon"
                    className="h-9 w-9 shrink-0 object-contain drop-shadow-xs"
                  />
                  <div>
                    <p className="font-display text-sm font-bold text-[#1E293B]">
                      {t.taxesTitle}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {session.adjustments.length === 0
                        ? t.taxesOptional
                        : `${session.adjustments.length} ${t.taxesActive}`}
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-[#64748B] transition-transform ${
                    showTaxes ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showTaxes && (
                <div className="animate-fade-in border-t border-[#F1F5F9] p-4 pt-4 sm:p-5">
                  <form onSubmit={handleAddAdjustment} className="grid grid-cols-2 gap-2 sm:grid-cols-12">
                    <input
                      type="text"
                      value={adjLabel}
                      onChange={(e) => setAdjLabel(e.target.value)}
                      placeholder={t.taxesPlaceholder}
                      className="col-span-2 rounded-xl bg-[#F4F8FC] px-3 py-2.5 text-xs text-[#1E293B] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25 sm:col-span-4 sm:py-2"
                    />
                    <select
                      value={adjDirection}
                      onChange={(e) => setAdjDirection(e.target.value as AdjustmentDirection)}
                      className="col-span-1 rounded-xl bg-[#F4F8FC] px-2.5 py-2.5 text-xs font-semibold text-[#1E293B] focus:outline-none sm:col-span-2 sm:py-2"
                    >
                      <option value="charge">{t.chargeOpt}</option>
                      <option value="discount">{t.discountOpt}</option>
                    </select>
                    <select
                      value={adjUnit}
                      onChange={(e) => setAdjUnit(e.target.value as AdjustmentUnit)}
                      className="col-span-1 rounded-xl bg-[#F4F8FC] px-2.5 py-2.5 text-xs font-semibold text-[#1E293B] focus:outline-none sm:col-span-2 sm:py-2"
                    >
                      <option value="percent">%</option>
                      <option value="fixed">{currency}</option>
                    </select>

                    {adjUnit === "percent" ? (
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={adjValue || ""}
                        onChange={(e) => setAdjValue(Number(e.target.value) || 0)}
                        placeholder="10%"
                        className="tabular-nums col-span-1 rounded-xl bg-[#F4F8FC] px-3 py-2.5 text-xs font-bold text-[#1E293B] focus:bg-white focus:outline-none sm:col-span-2 sm:py-2"
                      />
                    ) : (
                      <CurrencyInput
                        value={adjValue}
                        currency={currency}
                        onChange={setAdjValue}
                        className="col-span-1 rounded-xl bg-[#F4F8FC] px-3 py-2.5 text-xs font-bold text-[#1E293B] focus:bg-white focus:outline-none sm:col-span-2 sm:py-2"
                      />
                    )}

                    <button
                      type="submit"
                      disabled={adjValue <= 0}
                      className="col-span-1 rounded-xl bg-[#4A90D9] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#3678BF] disabled:opacity-40 sm:col-span-2 sm:py-2"
                    >
                      {t.addBtn}
                    </button>
                  </form>

                  {session.adjustments.length > 0 && (
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {session.adjustments.map((adj) => {
                        const isCharge = adj.direction === "charge";
                        return (
                          <div
                            key={adj.id}
                            className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 transition ${
                              isCharge
                                ? "border-[#C5E0FA] bg-[#F4F9FE]"
                                : "border-[#BBE5CE] bg-[#EFFAF3]"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="truncate font-display text-xs font-bold text-[#1E293B]">
                                {adj.label}
                              </p>
                              <p
                                className={`tabular-nums text-xs font-extrabold ${
                                  isCharge ? "text-[#2264A8]" : "text-[#267A4D]"
                                }`}
                              >
                                {isCharge ? "+" : "-"}
                                {adj.unit === "percent"
                                  ? `${adj.value}%`
                                  : formatCurrency(adj.value, currency)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeAdjustment(adj.id)}
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#94A3B8] shadow-2xs transition hover:bg-[#FEF2F2] hover:text-[#DC6B5C] active:scale-90"
                              aria-label={`Hapus ${adj.label}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </section>

            <ExtraOptionsCards session={session} />
          </div>

          {/* Right Receipt Summary (5 cols) */}
          <div className="lg:col-span-5">
            <ReceiptSummaryPanel
              session={session}
              calculation={calculation}
              onEditMeta={() => setMetaModalOpen(true)}
            />
          </div>
        </div>
      </main>

      {/* Edit Session Meta Modal */}
      {metaModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs"
          onClick={() => setMetaModalOpen(false)}
        >
          <div
            className="animate-fade-in max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-[28px] bg-white p-5 shadow-2xl sm:rounded-[32px] sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold text-[#1E293B]">
                {t.sessionDetails}
              </h3>
              <button
                type="button"
                onClick={() => setMetaModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F8FC] text-[#64748B]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#64748B]">
                  {t.eventNameLabel}
                </label>
                <input
                  type="text"
                  value={session.meta.title}
                  onChange={(e) => updateMeta({ title: e.target.value })}
                  className="w-full rounded-2xl bg-[#F4F8FC] px-4 py-2.5 text-sm font-medium text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">
                    {t.dateLabel}
                  </label>
                  <input
                    type="date"
                    value={session.meta.date}
                    onChange={(e) => updateMeta({ date: e.target.value })}
                    className="h-12 w-full rounded-2xl bg-[#F4F8FC] px-3.5 text-sm font-medium text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">
                    {t.currencyLabel}
                  </label>
                  <CurrencySelect
                    value={session.meta.currency}
                    onChange={(c: CurrencyCode) => updateMeta({ currency: c })}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#64748B]">
                  {t.categoryLabel}
                </label>
                <CategorySelect
                  value={session.meta.category ?? "general"}
                  onChange={(category: SessionCategory) => updateMeta({ category })}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#64748B]">
                  {t.notesLabel}
                </label>
                <input
                  type="text"
                  value={session.meta.notes}
                  onChange={(e) => updateMeta({ notes: e.target.value })}
                  placeholder={t.notesPlaceholder}
                  className="w-full rounded-2xl bg-[#F4F8FC] px-4 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMetaModalOpen(false)}
              className="mt-5 w-full rounded-full bg-[#4A90D9] py-3 text-sm font-bold text-white transition hover:bg-[#3678BF]"
            >
              {t.done}
            </button>
          </div>
        </div>
      )}

      {/* Participant Rename / Delete Modal */}
      {selectedPerson && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs"
          onClick={() => setSelectedPersonId(null)}
        >
          <div
            className="animate-fade-in max-h-[88dvh] w-full max-w-sm overflow-y-auto rounded-[28px] bg-white p-5 shadow-2xl sm:rounded-[32px] sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                    getParticipantTheme(selectedPerson.colorIndex).avatarBg
                  }`}
                >
                  {getInitials(selectedPerson.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-display text-base font-extrabold text-[#1E293B]">
                    {selectedPerson.name}
                  </h3>
                  <p className="tabular-nums text-xs font-semibold text-[#64748B]">
                    {formatCurrency(
                      breakdownMap.get(selectedPerson.id)?.roundedTotal ?? 0,
                      currency
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPersonId(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F8FC] text-[#64748B]"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleRenamePerson} className="mt-4 flex gap-2">
              <input
                type="text"
                value={renameInput}
                onChange={(e) => setRenameInput(e.target.value)}
                className="flex-1 rounded-2xl bg-[#F4F8FC] px-3.5 py-2 text-sm font-medium text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-2xl bg-[#4A90D9] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#3678BF]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{t.change}</span>
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                removeParticipant(selectedPerson.id);
                setSelectedPersonId(null);
              }}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl py-2 text-xs font-semibold text-[#DC6B5C] transition hover:bg-[#FEF3F2]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.removeFromSession}</span>
            </button>
          </div>
        </div>
      )}
      <CopyrightFooter className="pb-24 lg:pb-8" />
    </div>
  );
}
