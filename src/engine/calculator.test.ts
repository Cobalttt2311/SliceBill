import { describe, expect, it } from "vitest";
import { createEmptySession } from "../store/demoBill";
import { calculateBill } from "./calculator";

describe("SplitSky Deterministic Calculation Engine", () => {
  it("FR-13: Equal mode splits evenly among active participants only", () => {
    const state = createEmptySession();
    state.splitMode = "equal";
    state.equalTotal = 100000;
    state.participants = [
      { id: "a", name: "Ada", colorIndex: 0, isActiveInEqual: true, paymentStatus: "pending" },
      { id: "b", name: "Bola", colorIndex: 1, isActiveInEqual: true, paymentStatus: "pending" },
      { id: "c", name: "Chen", colorIndex: 2, isActiveInEqual: false, paymentStatus: "pending" },
    ];
    state.payerId = "a";

    const res = calculateBill(state);
    expect(res.isBalanced).toBe(true);
    expect(res.exactGrandTotal).toBe(100000);
    expect(res.breakdowns.find((x) => x.participantId === "a")?.roundedTotal).toBe(50000);
    expect(res.breakdowns.find((x) => x.participantId === "b")?.netTransferToPayer).toBe(50000);
    expect(res.breakdowns.find((x) => x.participantId === "c")?.roundedTotal).toBe(0);
  });

  it("FR-11 & FR-12: Itemized mode respects weighted shared items (2:1)", () => {
    const state = createEmptySession();
    state.splitMode = "itemized";
    state.participants = [
      { id: "a", name: "Raka", colorIndex: 0, isActiveInEqual: true, paymentStatus: "pending" },
      { id: "b", name: "Nadia", colorIndex: 1, isActiveInEqual: true, paymentStatus: "pending" },
    ];
    state.items = [
      {
        id: "i1",
        name: "Sharing Pizza",
        quantity: 1,
        unitPrice: 90000,
        assignments: [
          { participantId: "a", weight: 2 },
          { participantId: "b", weight: 1 },
        ],
      },
    ];

    const res = calculateBill(state);
    expect(res.itemsSubtotal).toBe(90000);
    expect(res.breakdowns.find((x) => x.participantId === "a")?.baseSubtotal).toBe(60000);
    expect(res.breakdowns.find((x) => x.participantId === "b")?.baseSubtotal).toBe(30000);
  });

  it("FR-14 & FR-15: Custom mode flags mismatch when manual total != target", () => {
    const state = createEmptySession();
    state.splitMode = "custom";
    state.customTargetTotal = 100000;
    state.customInputType = "amount";
    state.participants = [
      { id: "a", name: "Raka", colorIndex: 0, isActiveInEqual: true, paymentStatus: "pending" },
      { id: "b", name: "Nadia", colorIndex: 1, isActiveInEqual: true, paymentStatus: "pending" },
    ];
    state.customAllocations = { a: 40000, b: 40000 };

    const res = calculateBill(state);
    expect(res.isBalanced).toBe(false);
    expect(res.issues.some((i) => i.code === "CUSTOM_MISMATCH")).toBe(true);
  });

  it("FR-18..21: Proportional bill discount, tax %, and fixed delivery charge", () => {
    const state = createEmptySession();
    state.splitMode = "itemized";
    state.participants = [
      { id: "a", name: "A", colorIndex: 0, isActiveInEqual: true, paymentStatus: "pending" },
      { id: "b", name: "B", colorIndex: 1, isActiveInEqual: true, paymentStatus: "pending" },
    ];
    state.items = [
      {
        id: "i1",
        name: "Steak",
        quantity: 1,
        unitPrice: 150000,
        assignments: [{ participantId: "a", weight: 1 }],
      },
      {
        id: "i2",
        name: "Pasta",
        quantity: 1,
        unitPrice: 50000,
        assignments: [{ participantId: "b", weight: 1 }],
      },
    ];
    // Total subtotal = 200.000 (A = 75%, B = 25%)
    // Discount 20.000 -> basis 180.000
    // Tax 10% of 180.000 = 18.000 + Ongkir 12.000 = charges 30.000
    // Grand total = 180.000 + 30.000 = 210.000 -> A = 157.500, B = 52.500
    state.adjustments = [
      { id: "d1", label: "Voucher", direction: "discount", unit: "fixed", value: 20000, scope: "bill" },
      { id: "c1", label: "Tax", direction: "charge", unit: "percent", value: 10, scope: "bill" },
      { id: "c2", label: "Ongkir", direction: "charge", unit: "fixed", value: 12000, scope: "bill" },
    ];

    const res = calculateBill(state);
    expect(res.exactGrandTotal).toBe(210000);
    expect(res.breakdowns.find((x) => x.participantId === "a")?.exactTotal).toBe(157500);
    expect(res.breakdowns.find((x) => x.participantId === "b")?.exactTotal).toBe(52500);
  });

  it("FR-17, FR-22, FR-23: Subsidy waiver & Rp1000 rounding with transparent remainder", () => {
    const state = createEmptySession();
    state.splitMode = "equal";
    state.equalTotal = 100000;
    state.roundingStep = 1000;
    state.participants = [
      { id: "a", name: "A", colorIndex: 0, isActiveInEqual: true, paymentStatus: "pending" },
      { id: "b", name: "B", colorIndex: 1, isActiveInEqual: true, paymentStatus: "pending" },
      { id: "c", name: "C", colorIndex: 2, isActiveInEqual: true, paymentStatus: "pending" },
    ];
    state.payerId = "a";
    state.subsidy = {
      enabled: true,
      donorName: "Boss",
      type: "waiver",
      amount: 0,
      waivedParticipantIds: ["c"],
    };

    const res = calculateBill(state);
    // Exact per person = 33.333,33. C waived -> C = 0.
    // A & B each rounded to Rp1.000 -> 33.000 each -> sumRounded = 66.000
    // Exact grand total after waiver = 66.666,67 -> remainder = -667
    expect(res.breakdowns.find((x) => x.participantId === "c")?.roundedTotal).toBe(0);
    expect(res.breakdowns.find((x) => x.participantId === "b")?.roundedTotal).toBe(33000);
    expect(res.roundingRemainder).toBe(-667);
  });

  it("menghitung multi-pembayar dan daftar transfer (A bayar 100, B bayar 200, total 300)", () => {
    const state = createEmptySession();
    state.splitMode = "equal";
    state.equalTotal = 300;
    state.participants = [
      { id: "a", name: "A", colorIndex: 0, isActiveInEqual: true, paymentStatus: "pending" },
      { id: "b", name: "B", colorIndex: 1, isActiveInEqual: true, paymentStatus: "pending" },
      { id: "c", name: "C", colorIndex: 2, isActiveInEqual: true, paymentStatus: "pending" },
      { id: "d", name: "D", colorIndex: 3, isActiveInEqual: true, paymentStatus: "pending" },
    ];
    state.payerIds = ["a", "b"];
    state.paidAmounts = { a: 100, b: 200 };

    const res = calculateBill(state);
    expect(res.totalPaidByPayers).toBe(300);
    expect(res.breakdowns.find((x) => x.participantId === "a")?.netBalance).toBe(25);
    expect(res.breakdowns.find((x) => x.participantId === "b")?.netBalance).toBe(125);
    expect(res.breakdowns.find((x) => x.participantId === "c")?.netTransferToPayer).toBe(75);
    expect(res.breakdowns.find((x) => x.participantId === "d")?.netTransferToPayer).toBe(75);

    const totalTransferred = res.settlements.reduce((s, t) => s + t.amount, 0);
    expect(totalTransferred).toBe(150);
  });

  it("menjaga 2 angka desimal untuk mata uang USD saat tanpa pembulatan", () => {
    const state = createEmptySession();
    state.meta.currency = "USD";
    state.splitMode = "equal";
    state.equalTotal = 10.5;
    state.participants = [
      { id: "a", name: "Alice", colorIndex: 0, isActiveInEqual: true, paymentStatus: "pending" },
      { id: "b", name: "Bob", colorIndex: 1, isActiveInEqual: true, paymentStatus: "pending" },
    ];

    const res = calculateBill(state);
    expect(res.breakdowns[0].roundedTotal).toBe(5.25);
    expect(res.breakdowns[1].roundedTotal).toBe(5.25);
  });
});
