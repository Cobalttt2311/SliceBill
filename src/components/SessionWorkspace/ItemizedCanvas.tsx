import { useState, type FormEvent } from "react";
import { AlertCircle, Plus } from "lucide-react";
import { useLanguageStore } from "../../i18n/useLanguage";
import { getTranslations } from "../../i18n/translations";
import { useBillStore } from "../../store/useBillStore";
import type { BillSessionRecord } from "../../types/bill";
import { formatCurrency, getInitials, getParticipantTheme } from "../../utils/currency";
import { CurrencyInput } from "../common/CurrencyInput";
import { ItemAssignmentModal } from "./ItemAssignmentModal";

interface ItemizedCanvasProps {
  session: BillSessionRecord;
}

export function ItemizedCanvas({ session }: ItemizedCanvasProps) {
  const lang = useLanguageStore((s) => s.lang);
  const t = getTranslations(lang);

  const addItem = useBillStore((s) => s.addItem);
  const updateItem = useBillStore((s) => s.updateItem);
  const removeItem = useBillStore((s) => s.removeItem);
  const setItemAssignments = useBillStore((s) => s.setItemAssignments);

  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");
  const [unitPrice, setUnitPrice] = useState(0);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const currency = session.meta.currency;
  const activeItem = session.items.find((i) => i.id === selectedItemId) ?? null;

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanQty = Math.max(1, Number(qty) || 1);
    if (!cleanName || unitPrice <= 0) return;

    const newId = addItem({
      name: cleanName,
      quantity: cleanQty,
      unitPrice,
      assignments: [],
    });

    setName("");
    setQty("1");
    setUnitPrice(0);
    if (session.participants.length > 0) {
      setSelectedItemId(newId);
    }
  };

  return (
    <div className="animate-fade-in space-y-4">
      <form
        onSubmit={handleAdd}
        className="rounded-[28px] bg-white p-4 shadow-[0_4px_20px_rgba(74,144,217,0.05)]"
      >
        <div className="mb-3 flex items-center gap-2.5">
          <img
            src="/assets/note.webp"
            alt={t.addItemTitle}
            className="h-9 w-9 shrink-0 object-contain drop-shadow-xs"
          />
          <div>
            <h3 className="font-display text-sm font-bold text-[#1E293B]">{t.addItemTitle}</h3>
            <p className="text-[11px] text-[#64748B]">{t.addItemSub}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.itemNamePlaceholder}
            className="rounded-2xl bg-[#F4F8FC] px-4 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25 sm:col-span-5"
          />
          <div className="grid grid-cols-12 gap-2 sm:col-span-7">
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              aria-label="Qty"
              title="Qty"
              className="tabular-nums col-span-3 rounded-2xl bg-[#F4F8FC] px-2 py-2.5 text-center text-sm font-semibold text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25"
            />
            <CurrencyInput
              value={unitPrice}
              currency={currency}
              onChange={setUnitPrice}
              ariaLabel="Unit Price"
              className="col-span-9 rounded-2xl bg-[#F4F8FC] px-3 py-2.5 text-sm font-semibold text-[#1E293B] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4A90D9]/25 sm:col-span-5"
            />
            <button
              type="submit"
              disabled={!name.trim() || unitPrice <= 0}
              className="col-span-12 inline-flex items-center justify-center gap-1 rounded-2xl bg-[#4A90D9] px-3 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#3678BF] disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-4"
            >
              <Plus className="h-4 w-4" />
              <span>{t.addBtn}</span>
            </button>
          </div>
        </div>
      </form>

      {session.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[28px] bg-white px-6 py-10 text-center shadow-[0_4px_20px_rgba(74,144,217,0.05)]">
          <img src="/assets/note.webp" alt={t.noItemsTitle} className="h-24 w-24 object-contain" />
          <p className="mt-3 font-display text-sm font-bold text-[#1E293B]">{t.noItemsTitle}</p>
          <p className="mt-0.5 text-xs text-[#64748B]">{t.noItemsSub}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_4px_20px_rgba(74,144,217,0.05)]">
          <div className="divide-y divide-[#F1F5F9]">
            {session.items.map((item) => {
              const subtotal = item.quantity * item.unitPrice;
              const assignedPeople = item.assignments
                .map((a) => session.participants.find((p) => p.id === a.participantId))
                .filter(Boolean);
              const totalWeight = item.assignments.reduce((sum, a) => sum + a.weight, 0);
              const isUnassigned = assignedPeople.length === 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItemId(item.id)}
                  className="group flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-[#F8FBFF]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-10 w-1.5 shrink-0 flex-col overflow-hidden rounded-full">
                      {assignedPeople.length > 0 ? (
                        assignedPeople.map((p) => (
                          <span
                            key={p!.id}
                            className="flex-1"
                            style={{ backgroundColor: getParticipantTheme(p!.colorIndex).bar }}
                          />
                        ))
                      ) : (
                        <span className="flex-1 bg-[#E6B442]" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[#1E293B] group-hover:text-[#2264A8]">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {isUnassigned ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#C27816]">
                            <AlertCircle className="h-3 w-3" />
                            {t.tapToPickOwner}
                          </span>
                        ) : (
                          <span>
                            {item.quantity > 1 ? `Qty ${item.quantity} — ` : ""}
                            {t.splitTo} {assignedPeople.map((p) => p!.name).join(", ")}
                            {totalWeight > assignedPeople.length
                              ? ` (${totalWeight} ${t.portions})`
                              : ""}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    {assignedPeople.length > 0 && (
                      <div className="flex -space-x-2">
                        {assignedPeople.slice(0, 3).map((p) => {
                          const tTheme = getParticipantTheme(p!.colorIndex);
                          return (
                            <span
                              key={p!.id}
                              className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white ring-2 ring-white ${tTheme.avatarBg}`}
                            >
                              {getInitials(p!.name)}
                            </span>
                          );
                        })}
                        {assignedPeople.length > 3 && (
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EBF4FC] text-[10px] font-bold text-[#3678BF] ring-2 ring-white">
                            +{assignedPeople.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    <span className="tabular-nums font-display text-sm font-extrabold text-[#1E293B]">
                      {formatCurrency(subtotal, currency)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeItem && (
        <ItemAssignmentModal
          key={activeItem.id}
          item={activeItem}
          participants={session.participants}
          currency={currency}
          onUpdateItem={(patch) => updateItem(activeItem.id, patch)}
          onSetAssignments={(assignments) => setItemAssignments(activeItem.id, assignments)}
          onDeleteItem={() => removeItem(activeItem.id)}
          onClose={() => setSelectedItemId(null)}
        />
      )}
    </div>
  );
}
