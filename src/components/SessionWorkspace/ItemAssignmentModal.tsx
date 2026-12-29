import { useState } from "react";
import { createPortal } from "react-dom";
import { Check, Minus, Pencil, Plus, Trash2, Utensils, X } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";
import type { BillItem, CurrencyCode, ItemAssignment, Participant } from "../../types/bill";
import { formatCurrency, getInitials, getParticipantTheme } from "../../utils/currency";
import { CurrencyInput } from "../common/CurrencyInput";

interface ItemAssignmentModalProps {
  item: BillItem;
  participants: Participant[];
  currency: CurrencyCode;
  onUpdateItem: (patch: Partial<Omit<BillItem, "id">>) => void;
  onSetAssignments: (assignments: ItemAssignment[]) => void;
  onDeleteItem: () => void;
  onClose: () => void;
}

export function ItemAssignmentModal({
  item,
  participants,
  currency,
  onUpdateItem,
  onSetAssignments,
  onDeleteItem,
  onClose,
}: ItemAssignmentModalProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);

  const [editingMeta, setEditingMeta] = useState(false);
  const [editName, setEditName] = useState(item.name);
  const [editQty, setEditQty] = useState(String(item.quantity));
  const [editPrice, setEditPrice] = useState(item.unitPrice);

  const subtotal = item.quantity * item.unitPrice;
  const totalWeight = item.assignments.reduce((sum, a) => sum + a.weight, 0);

  const toggleParticipant = (participantId: string) => {
    const exists = item.assignments.some((a) => a.participantId === participantId);
    if (exists) {
      onSetAssignments(item.assignments.filter((a) => a.participantId !== participantId));
    } else {
      onSetAssignments([...item.assignments, { participantId, weight: 1 }]);
    }
  };

  const changeWeight = (participantId: string, delta: number) => {
    const next = item.assignments
      .map((a) =>
        a.participantId === participantId ? { ...a, weight: a.weight + delta } : a
      )
      .filter((a) => a.weight > 0);
    onSetAssignments(next);
  };

  const saveMeta = () => {
    const cleanName = editName.trim();
    const cleanQty = Math.max(1, Number(editQty) || 1);
    if (cleanName && editPrice > 0) {
      onUpdateItem({ name: cleanName, quantity: cleanQty, unitPrice: editPrice });
    }
    setEditingMeta(false);
  };

  const [closing, setClosing] = useState(false);

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose();
    }, 170);
  };

  const assignedList = item.assignments
    .map((a) => ({
      assignment: a,
      participant: participants.find((p) => p.id === a.participantId),
    }))
    .filter((x) => Boolean(x.participant));

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs ${
        closing ? "animate-backdrop-out" : "animate-backdrop-in"
      }`}
      onClick={handleClose}
    >
      <div
        className={`max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-[28px] bg-white p-5 shadow-2xl sm:rounded-[32px] sm:p-6 ${
          closing ? "animate-modal-out" : "animate-modal-in"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#E2E8F0] sm:hidden" />

        {editingMeta ? (
          <div className="space-y-2.5 rounded-2xl bg-[#F4F8FC] p-3.5">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Nama item"
              className="w-full rounded-xl bg-white px-3 py-2 text-sm font-semibold text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/30"
            />
            <div className="grid grid-cols-12 gap-2">
              <input
                type="number"
                min={1}
                value={editQty}
                onChange={(e) => setEditQty(e.target.value)}
                className="tabular-nums col-span-4 rounded-xl bg-white px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/30"
                placeholder="Qty"
              />
              <CurrencyInput
                value={editPrice}
                currency={currency}
                onChange={setEditPrice}
                className="col-span-8 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/30"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingMeta(false)}
                className="rounded-full px-3 py-1 text-xs font-semibold text-[#64748B]"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={saveMeta}
                className="rounded-full bg-[#4A90D9] px-4 py-1 text-xs font-bold text-white"
              >
                {t.save}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EBF4FC] text-[#4A90D9]">
                <Utensils className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate font-display text-lg font-extrabold text-[#1E293B]">
                  {item.name}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {item.quantity} × {formatCurrency(item.unitPrice, currency)} — {t.pickWhoPays}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="tabular-nums font-display text-lg font-extrabold text-[#1E293B]">
                {formatCurrency(subtotal, currency)}
              </p>
              <div className="mt-0.5 flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => setEditingMeta(true)}
                  className="rounded-full p-1 text-[#94A3B8] transition hover:bg-[#F4F8FC] hover:text-[#3678BF]"
                  title="Edit item"
                  aria-label="Edit item"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteItem();
                    handleClose();
                  }}
                  className="rounded-full p-1 text-[#94A3B8] transition hover:bg-[#FEF2F2] hover:text-[#DC6B5C]"
                  title="Hapus item"
                  aria-label="Hapus item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-full p-1 text-[#94A3B8] transition hover:bg-[#F4F8FC] hover:text-[#1E293B]"
                  aria-label="Tutup"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {participants.length > 0 && (
          <div className="mt-4 flex items-center justify-end gap-3 text-[11px]">
            <button
              type="button"
              onClick={() =>
                onSetAssignments(participants.map((p) => ({ participantId: p.id, weight: 1 })))
              }
              className="font-bold text-[#3678BF] hover:underline"
            >
              {t.selectAll}
            </button>
            {item.assignments.length > 0 && (
              <button
                type="button"
                onClick={() => onSetAssignments([])}
                className="font-medium text-[#94A3B8] hover:text-[#DC6B5C]"
              >
                {t.clearAll}
              </button>
            )}
          </div>
        )}

        {participants.length === 0 ? (
          <p className="mt-5 rounded-2xl bg-[#F4F8FC] px-4 py-6 text-center text-xs text-[#64748B]">
            {t.noParticipantsInSession}
          </p>
        ) : (
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            {participants.map((p) => {
              const assignment = item.assignments.find((a) => a.participantId === p.id);
              const isSelected = Boolean(assignment);
              const theme = getParticipantTheme(p.colorIndex);
              const share =
                isSelected && totalWeight > 0
                  ? (subtotal * assignment!.weight) / totalWeight
                  : 0;

              return (
                <div
                  key={p.id}
                  onClick={() => toggleParticipant(p.id)}
                  className={`cursor-pointer rounded-2xl border-2 p-3 transition select-none ${
                    isSelected
                      ? `${theme.bg} ${theme.border}`
                      : "border-transparent bg-[#F6F8FB] opacity-75 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white ${
                        isSelected ? theme.avatarBg : "bg-[#CBD5E1]"
                      }`}
                    >
                      {getInitials(p.name)}
                    </span>

                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full transition ${
                        isSelected
                          ? `${theme.avatarBg} text-white`
                          : "border-2 border-[#CBD5E1] bg-white text-transparent"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-1">
                    <p
                      className={`truncate font-display text-sm font-bold ${
                        isSelected ? "text-[#1E293B]" : "text-[#94A3B8]"
                      }`}
                    >
                      {p.name}
                    </p>
                    <p
                      className={`tabular-nums text-xs font-extrabold ${
                        isSelected ? "text-[#1E293B]" : "text-[#94A3B8]"
                      }`}
                    >
                      {isSelected ? formatCurrency(share, currency) : "—"}
                    </p>
                  </div>

                  {isSelected && assignment && (
                    <div
                      className="mt-2 flex items-center justify-between rounded-full bg-white/80 px-2 py-0.5 text-[11px]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="font-medium text-[#64748B]">{t.portionLabel}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => changeWeight(p.id, -1)}
                          className="flex h-5 w-5 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B]"
                          aria-label={`Kurangi porsi ${p.name}`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="tabular-nums min-w-[20px] text-center font-bold text-[#1E293B]">
                          ×{assignment.weight}
                        </span>
                        <button
                          type="button"
                          onClick={() => changeWeight(p.id, 1)}
                          className="flex h-5 w-5 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B]"
                          aria-label={`Tambah porsi ${p.name}`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-5 space-y-2">
          <div className="flex h-2 w-full gap-1 overflow-hidden rounded-full bg-[#EDF2F7]">
            {assignedList.map(({ assignment, participant }) => {
              const theme = getParticipantTheme(participant!.colorIndex);
              const pct = totalWeight > 0 ? (assignment.weight / totalWeight) * 100 : 0;
              return (
                <div
                  key={participant!.id}
                  style={{ width: `${pct}%`, backgroundColor: theme.bar }}
                  className="h-full rounded-full transition-all duration-200"
                />
              );
            })}
          </div>

          <p className="tabular-nums text-[11px] text-[#64748B]">
            {totalWeight > 0
              ? `${formatCurrency(subtotal, currency)} ÷ ${totalWeight} ${t.portions} = ${formatCurrency(
                  subtotal / totalWeight,
                  currency
                )} / ${t.portionLabel.toLowerCase()}`
              : t.pickAtLeastOne}
          </p>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="mt-5 w-full rounded-full bg-[#4A90D9] py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(74,144,217,0.28)] transition-all duration-200 hover:bg-[#3678BF] active:scale-95"
        >
          {item.assignments.length > 0
            ? `${t.applyToPeople} ${item.assignments.length} ${t.peopleUnit}`
            : t.done}
        </button>
      </div>
    </div>,
    document.body
  );
}
