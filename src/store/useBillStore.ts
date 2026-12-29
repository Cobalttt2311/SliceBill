import { create } from "zustand";
import type {
  Adjustment,
  BillItem,
  BillSessionRecord,
  CurrencyCode,
  CustomInputType,
  DonorSubsidy,
  ItemAssignment,
  ParticipantPreset,
  PaymentInfo,
  RoundingStep,
  SessionCategory,
  SessionMeta,
  SplitMode,
  WorkspacePersistedState,
} from "../types/bill";
import { createEmptySession } from "./demoBill";
import {
  clearWorkspaceStorage,
  loadWorkspaceWithLifecycle,
  saveWorkspaceToStorage,
} from "./storageLifecycle";

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export interface CreateSessionInput {
  title: string;
  currency: CurrencyCode;
  category?: SessionCategory;
  splitMode: SplitMode;
  participantNames: string[];
  payerNames?: string[];
  paidByName?: Record<string, number>;
  notes?: string;
}

interface BillStore extends WorkspacePersistedState {
  // Multi-session management
  createSession: (input: CreateSessionInput) => string;
  openSession: (sessionId: string) => void;
  closeActiveSession: () => void;
  deleteSession: (sessionId: string) => void;
  clearAllSessions: () => void;
  dismissPrivacyNotice: () => void;

  // Presets (shared across sessions)
  savePreset: (label: string, names: string[]) => void;
  deletePreset: (presetId: string) => void;
  applyPresetToActive: (presetId: string) => void;

  // Active session mutations
  updateMeta: (patch: Partial<SessionMeta>) => void;
  addParticipant: (name: string) => void;
  updateParticipantName: (id: string, name: string) => void;
  removeParticipant: (id: string) => void;
  toggleParticipantEqualActive: (id: string) => void;
  togglePaymentStatus: (id: string) => void;

  setSplitMode: (mode: SplitMode) => void;
  setEqualTotal: (amount: number) => void;
  addItem: (item: Omit<BillItem, "id">) => string;
  updateItem: (id: string, patch: Partial<Omit<BillItem, "id">>) => void;
  removeItem: (id: string) => void;
  setItemAssignments: (itemId: string, assignments: ItemAssignment[]) => void;

  setCustomTargetTotal: (amount: number) => void;
  setCustomInputType: (type: CustomInputType) => void;
  setCustomAllocation: (participantId: string, value: number) => void;
  distributeCustomEqually: () => void;

  setPayerId: (participantId: string | null) => void;
  togglePayer: (participantId: string, suggestedAmount?: number) => void;
  setPaidAmount: (participantId: string, amount: number) => void;
  updateSubsidy: (patch: Partial<DonorSubsidy>) => void;
  addAdjustment: (adj: Omit<Adjustment, "id">) => void;
  updateAdjustment: (id: string, patch: Partial<Omit<Adjustment, "id">>) => void;
  removeAdjustment: (id: string) => void;
  setRoundingStep: (step: RoundingStep) => void;
  updatePaymentInfo: (patch: Partial<PaymentInfo>) => void;
}

function extractPersisted(store: BillStore): WorkspacePersistedState {
  return {
    sessions: store.sessions,
    activeSessionId: store.activeSessionId,
    presets: store.presets,
    privacyNoticeDismissed: store.privacyNoticeDismissed,
  };
}

const hydrated = loadWorkspaceWithLifecycle();
const initialState: WorkspacePersistedState = {
  sessions: hydrated?.sessions ?? [],
  activeSessionId: hydrated?.activeSessionId ?? null,
  presets: hydrated?.presets ?? [],
  privacyNoticeDismissed: hydrated?.privacyNoticeDismissed ?? false,
};

export const useBillStore = create<BillStore>((set, get) => {
  const persist = () => saveWorkspaceToStorage(extractPersisted(get()));

  const updateActiveSession = (
    updater: (session: BillSessionRecord) => BillSessionRecord
  ) => {
    set((s) => {
      if (!s.activeSessionId) return s;
      const now = new Date().toISOString();
      return {
        sessions: s.sessions.map((sess) =>
          sess.id === s.activeSessionId ? { ...updater(sess), updatedAt: now } : sess
        ),
      };
    });
    persist();
  };

  return {
    ...initialState,

    createSession: ({
      title,
      currency,
      category,
      splitMode,
      participantNames,
      payerNames,
      paidByName,
      notes,
    }) => {
      const now = new Date().toISOString();
      const base = createEmptySession();
      const cleanNames = participantNames
        .map((n) => n.trim())
        .filter(Boolean);

      const participants = cleanNames.map((name, idx) => ({
        id: uid(`p${idx}`),
        name,
        colorIndex: idx % 6,
        isActiveInEqual: true,
        paymentStatus: "pending" as const,
      }));

      const lowerPayerSet = new Set((payerNames ?? []).map((n) => n.trim().toLowerCase()));
      const matchedPayerIds = participants
        .filter((p) => lowerPayerSet.has(p.name.toLowerCase()))
        .map((p) => p.id);

      const finalPayerIds =
        matchedPayerIds.length > 0
          ? matchedPayerIds
          : participants[0]
            ? [participants[0].id]
            : [];

      const paidAmounts: Record<string, number> = {};
      if (paidByName) {
        for (const p of participants) {
          const val = paidByName[p.name];
          if (typeof val === "number" && val > 0) {
            paidAmounts[p.id] = val;
          }
        }
      }

      const newId = uid("sess");
      const newSession: BillSessionRecord = {
        ...base,
        id: newId,
        createdAt: now,
        updatedAt: now,
        meta: {
          ...base.meta,
          title: title.trim() || "Tagihan Baru",
          currency,
          category: category ?? "general",
          notes: notes?.trim() ?? "",
        },
        participants,
        splitMode,
        payerId: finalPayerIds[0] ?? null,
        payerIds: finalPayerIds,
        paidAmounts,
      };

      set((s) => ({
        sessions: [newSession, ...s.sessions],
        activeSessionId: newId,
      }));
      persist();
      return newId;
    },

    openSession: (sessionId) => {
      set({ activeSessionId: sessionId });
      persist();
    },

    closeActiveSession: () => {
      set({ activeSessionId: null });
      persist();
    },

    deleteSession: (sessionId) => {
      set((s) => ({
        sessions: s.sessions.filter((sess) => sess.id !== sessionId),
        activeSessionId: s.activeSessionId === sessionId ? null : s.activeSessionId,
      }));
      persist();
    },

    clearAllSessions: () => {
      clearWorkspaceStorage();
      set((s) => ({
        sessions: [],
        activeSessionId: null,
        presets: s.presets,
      }));
      persist();
    },

    dismissPrivacyNotice: () => {
      set({ privacyNoticeDismissed: true });
      persist();
    },

    savePreset: (rawLabel, names) => {
      const label = rawLabel.trim();
      const cleanNames = names.map((n) => n.trim()).filter(Boolean);
      if (!label || cleanNames.length === 0) return;
      const preset: ParticipantPreset = {
        id: uid("preset"),
        label,
        names: cleanNames,
      };
      set((s) => ({ presets: [...s.presets, preset] }));
      persist();
    },

    deletePreset: (presetId) => {
      set((s) => ({ presets: s.presets.filter((p) => p.id !== presetId) }));
      persist();
    },

    applyPresetToActive: (presetId) => {
      const preset = get().presets.find((p) => p.id === presetId);
      if (!preset) return;
      updateActiveSession((sess) => {
        const existingLower = new Set(sess.participants.map((p) => p.name.toLowerCase()));
        const added = preset.names
          .filter((name) => !existingLower.has(name.toLowerCase()))
          .map((name, idx) => ({
            id: uid(`p${idx}`),
            name,
            colorIndex: (sess.participants.length + idx) % 6,
            isActiveInEqual: true,
            paymentStatus: "pending" as const,
          }));
        const nextParticipants = [...sess.participants, ...added];
        return {
          ...sess,
          participants: nextParticipants,
          payerId: sess.payerId ?? nextParticipants[0]?.id ?? null,
        };
      });
    },

    updateMeta: (patch) => {
      updateActiveSession((sess) => ({
        ...sess,
        meta: { ...sess.meta, ...patch },
      }));
    },

    addParticipant: (rawName) => {
      const name = rawName.trim();
      if (!name) return;
      updateActiveSession((sess) => {
        const nextId = uid("p");
        const nextParticipants = [
          ...sess.participants,
          {
            id: nextId,
            name,
            colorIndex: sess.participants.length % 6,
            isActiveInEqual: true,
            paymentStatus: "pending" as const,
          },
        ];
        return {
          ...sess,
          participants: nextParticipants,
          payerId: sess.payerId ?? nextId,
        };
      });
    },

    updateParticipantName: (id, rawName) => {
      const name = rawName.trim();
      if (!name) return;
      updateActiveSession((sess) => ({
        ...sess,
        participants: sess.participants.map((p) => (p.id === id ? { ...p, name } : p)),
      }));
    },

    removeParticipant: (id) => {
      updateActiveSession((sess) => {
        const nextParticipants = sess.participants.filter((p) => p.id !== id);
        const nextItems = sess.items.map((item) => ({
          ...item,
          assignments: item.assignments.filter((a) => a.participantId !== id),
        }));
        const nextCustom = { ...sess.customAllocations };
        delete nextCustom[id];

        const nextPaid = { ...(sess.paidAmounts ?? {}) };
        delete nextPaid[id];
        const nextPayerIds = (sess.payerIds ?? (sess.payerId ? [sess.payerId] : [])).filter(
          (pid) => pid !== id
        );

        return {
          ...sess,
          participants: nextParticipants,
          items: nextItems,
          customAllocations: nextCustom,
          payerId: nextPayerIds[0] ?? null,
          payerIds: nextPayerIds,
          paidAmounts: nextPaid,
          subsidy: {
            ...sess.subsidy,
            waivedParticipantIds: sess.subsidy.waivedParticipantIds.filter((wid) => wid !== id),
          },
        };
      });
    },

    toggleParticipantEqualActive: (id) => {
      updateActiveSession((sess) => ({
        ...sess,
        participants: sess.participants.map((p) =>
          p.id === id ? { ...p, isActiveInEqual: !p.isActiveInEqual } : p
        ),
      }));
    },

    togglePaymentStatus: (id) => {
      updateActiveSession((sess) => ({
        ...sess,
        participants: sess.participants.map((p) =>
          p.id === id
            ? { ...p, paymentStatus: p.paymentStatus === "paid" ? "pending" : "paid" }
            : p
        ),
      }));
    },

    setSplitMode: (splitMode) => {
      updateActiveSession((sess) => ({ ...sess, splitMode }));
    },

    setEqualTotal: (equalTotal) => {
      updateActiveSession((sess) => ({ ...sess, equalTotal: Math.max(0, equalTotal) }));
    },

    addItem: (item) => {
      const newId = uid("item");
      updateActiveSession((sess) => ({
        ...sess,
        items: [...sess.items, { ...item, id: newId }],
      }));
      return newId;
    },

    updateItem: (id, patch) => {
      updateActiveSession((sess) => ({
        ...sess,
        items: sess.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      }));
    },

    removeItem: (id) => {
      updateActiveSession((sess) => ({
        ...sess,
        items: sess.items.filter((item) => item.id !== id),
        adjustments: sess.adjustments.filter((a) => a.targetItemId !== id),
      }));
    },

    setItemAssignments: (itemId, assignments) => {
      updateActiveSession((sess) => ({
        ...sess,
        items: sess.items.map((item) =>
          item.id === itemId ? { ...item, assignments } : item
        ),
      }));
    },

    setCustomTargetTotal: (customTargetTotal) => {
      updateActiveSession((sess) => ({
        ...sess,
        customTargetTotal: Math.max(0, customTargetTotal),
      }));
    },

    setCustomInputType: (customInputType) => {
      updateActiveSession((sess) => {
        if (sess.customInputType === customInputType) return sess;

        const nextAllocations: Record<string, number> = {};
        const target = sess.customTargetTotal;

        if (target > 0) {
          for (const p of sess.participants) {
            const current = sess.customAllocations[p.id] ?? 0;
            if (customInputType === "percentage") {
              nextAllocations[p.id] = Number(((current / target) * 100).toFixed(2));
            } else {
              const rawAmount = (target * current) / 100;
              nextAllocations[p.id] =
                sess.meta.currency === "IDR"
                  ? Math.round(rawAmount)
                  : Number(rawAmount.toFixed(2));
            }
          }
        } else {
          Object.assign(nextAllocations, sess.customAllocations);
        }

        return {
          ...sess,
          customInputType,
          customAllocations: nextAllocations,
        };
      });
    },

    setCustomAllocation: (participantId, value) => {
      updateActiveSession((sess) => ({
        ...sess,
        customAllocations: {
          ...sess.customAllocations,
          [participantId]: Math.max(0, value),
        },
      }));
    },

    distributeCustomEqually: () => {
      updateActiveSession((sess) => {
        const count = sess.participants.length;
        if (count === 0) return sess;
        const next: Record<string, number> = {};
        if (sess.customInputType === "percentage") {
          const base = Math.floor(10000 / count) / 100;
          let sum = 0;
          sess.participants.forEach((p, idx) => {
            if (idx === count - 1) {
              next[p.id] = Number((100 - sum).toFixed(2));
            } else {
              next[p.id] = base;
              sum += base;
            }
          });
        } else {
          const base = Math.floor(sess.customTargetTotal / count);
          let remainder = Math.round(sess.customTargetTotal - base * count);
          sess.participants.forEach((p) => {
            const extra = remainder > 0 ? 1 : 0;
            if (remainder > 0) remainder--;
            next[p.id] = base + extra;
          });
        }
        return { ...sess, customAllocations: next };
      });
    },

    setPayerId: (payerId) => {
      updateActiveSession((sess) => ({
        ...sess,
        payerId,
        payerIds: payerId ? [payerId] : [],
      }));
    },

    togglePayer: (participantId, suggestedAmount) => {
      updateActiveSession((sess) => {
        const currentIds = sess.payerIds ?? (sess.payerId ? [sess.payerId] : []);
        const exists = currentIds.includes(participantId);
        const nextIds = exists
          ? currentIds.filter((id) => id !== participantId)
          : [...currentIds, participantId];

        const nextPaid = { ...(sess.paidAmounts ?? {}) };
        if (exists) {
          delete nextPaid[participantId];
        } else if (typeof suggestedAmount === "number" && suggestedAmount > 0 && !nextPaid[participantId]) {
          nextPaid[participantId] = suggestedAmount;
        }

        return {
          ...sess,
          payerId: nextIds[0] ?? null,
          payerIds: nextIds,
          paidAmounts: nextPaid,
        };
      });
    },

    setPaidAmount: (participantId, amount) => {
      updateActiveSession((sess) => {
        const currentIds = sess.payerIds ?? (sess.payerId ? [sess.payerId] : []);
        const nextIds = currentIds.includes(participantId)
          ? currentIds
          : [...currentIds, participantId];
        return {
          ...sess,
          payerId: nextIds[0] ?? null,
          payerIds: nextIds,
          paidAmounts: {
            ...(sess.paidAmounts ?? {}),
            [participantId]: Math.max(0, amount),
          },
        };
      });
    },

    updateSubsidy: (patch) => {
      updateActiveSession((sess) => ({
        ...sess,
        subsidy: { ...sess.subsidy, ...patch },
      }));
    },

    addAdjustment: (adj) => {
      updateActiveSession((sess) => ({
        ...sess,
        adjustments: [...sess.adjustments, { ...adj, id: uid("adj") }],
      }));
    },

    updateAdjustment: (id, patch) => {
      updateActiveSession((sess) => ({
        ...sess,
        adjustments: sess.adjustments.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }));
    },

    removeAdjustment: (id) => {
      updateActiveSession((sess) => ({
        ...sess,
        adjustments: sess.adjustments.filter((a) => a.id !== id),
      }));
    },

    setRoundingStep: (roundingStep) => {
      updateActiveSession((sess) => ({ ...sess, roundingStep }));
    },

    updatePaymentInfo: (patch) => {
      updateActiveSession((sess) => ({
        ...sess,
        paymentInfo: { ...sess.paymentInfo, ...patch },
      }));
    },
  };
});
