import type { BillSessionState } from "../types/bill";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createEmptySession(): BillSessionState {
  return {
    meta: {
      title: "",
      date: todayISO(),
      currency: "IDR",
      category: "general",
      notes: "",
    },
    participants: [],
    presets: [],
    splitMode: "itemized",
    equalTotal: 0,
    items: [],
    customTargetTotal: 0,
    customInputType: "amount",
    customAllocations: {},
    payerId: null,
    subsidy: {
      enabled: false,
      donorName: "",
      type: "fixed",
      amount: 0,
      waivedParticipantIds: [],
    },
    adjustments: [],
    roundingStep: 0,
    paymentInfo: {
      bankName: "",
      accountNumber: "",
      accountHolder: "",
      eWallet: "",
      qrisDataUrl: null,
    },
    privacyNoticeDismissed: false,
  };
}
