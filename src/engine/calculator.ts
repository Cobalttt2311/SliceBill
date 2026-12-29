import type {
  BillSessionState,
  CalculationResult,
  ParticipantBreakdown,
  SettlementTransfer,
  ValidationIssue,
} from "../types/bill";
import { distributeByWeights, roundToStep } from "./rounding";

/**
 * Engine kalkulasi split bill murni & deterministik (FR-12 s/d FR-24, FR-26).
 */
export function calculateBill(state: BillSessionState): CalculationResult {
  const {
    participants,
    splitMode,
    equalTotal,
    items,
    customTargetTotal,
    customInputType,
    customAllocations,
    payerId,
    payerIds,
    paidAmounts,
    subsidy,
    adjustments,
    roundingStep,
  } = state;

  const issues: ValidationIssue[] = [];

  if (participants.length === 0) {
    issues.push({
      code: "NO_PARTICIPANTS",
      severity: "warning",
      message: "Tambahkan minimal satu peserta untuk mulai menghitung pembagian tagihan.",
    });
  }

  const baseSubtotals: Record<string, number> = {};
  const itemAdjNetByParticipant: Record<string, number> = {};
  participants.forEach((p) => {
    baseSubtotals[p.id] = 0;
    itemAdjNetByParticipant[p.id] = 0;
  });

  let itemsSubtotal = 0;
  let itemAdjustmentsNet = 0;

  // =========================================================================
  // 1. HITUNG SUBTOTAL DASAR SESUAI MODE (FR-12, FR-13, FR-14, FR-15)
  // =========================================================================
  if (splitMode === "equal") {
    itemsSubtotal = Math.max(0, equalTotal);
    const active = participants.filter((p) => p.isActiveInEqual);
    if (participants.length > 0 && active.length === 0) {
      issues.push({
        code: "NO_ACTIVE_EQUAL",
        severity: "error",
        message: "Pilih minimal satu peserta aktif pada mode Equal.",
      });
    } else if (active.length > 0) {
      const shares = distributeByWeights(
        itemsSubtotal,
        active.map((p) => ({ id: p.id, weight: 1 }))
      );
      for (const p of active) {
        baseSubtotals[p.id] = shares[p.id] ?? 0;
      }
    }
  } else if (splitMode === "itemized") {
    let unassignedCount = 0;
    const itemAdjustments = adjustments.filter((a) => a.scope === "item" && a.targetItemId);

    for (const item of items) {
      const lineTotal = Math.max(0, item.quantity) * Math.max(0, item.unitPrice);
      itemsSubtotal += lineTotal;

      const validAssignments = item.assignments.filter(
        (a) => a.weight > 0 && participants.some((p) => p.id === a.participantId)
      );

      if (validAssignments.length === 0) {
        if (lineTotal > 0) unassignedCount++;
        continue;
      }

      const baseDist = distributeByWeights(
        lineTotal,
        validAssignments.map((a) => ({ id: a.participantId, weight: a.weight }))
      );
      for (const a of validAssignments) {
        baseSubtotals[a.participantId] += baseDist[a.participantId] ?? 0;
      }

      // Terapkan penyesuaian tingkat item (FR-20)
      const relatedAdjs = itemAdjustments.filter((a) => a.targetItemId === item.id);
      let lineAdjNet = 0;
      for (const adj of relatedAdjs) {
        const delta =
          adj.unit === "percent" ? (lineTotal * adj.value) / 100 : adj.value;
        lineAdjNet += adj.direction === "discount" ? -delta : delta;
      }
      // Jangan sampai penyesuaian membuat item negatif
      if (lineTotal + lineAdjNet < 0) {
        lineAdjNet = -lineTotal;
      }
      itemAdjustmentsNet += lineAdjNet;

      if (Math.abs(lineAdjNet) > 0) {
        const adjDist = distributeByWeights(
          lineAdjNet,
          validAssignments.map((a) => ({ id: a.participantId, weight: a.weight }))
        );
        for (const a of validAssignments) {
          itemAdjNetByParticipant[a.participantId] += adjDist[a.participantId] ?? 0;
        }
      }
    }

    if (unassignedCount > 0) {
      issues.push({
        code: "UNASSIGNED_ITEMS",
        severity: "warning",
        message: `${unassignedCount} item belum dipilih pemiliknya.`,
      });
    }
  } else if (splitMode === "custom") {
    itemsSubtotal = Math.max(0, customTargetTotal);

    if (customInputType === "percentage") {
      const totalPercent = participants.reduce(
        (acc, p) => acc + Math.max(0, customAllocations[p.id] ?? 0),
        0
      );
      participants.forEach((p) => {
        const pct = Math.max(0, customAllocations[p.id] ?? 0);
        baseSubtotals[p.id] = (itemsSubtotal * pct) / 100;
      });
      if (participants.length > 0 && Math.abs(totalPercent - 100) > 0.01) {
        const diff = Number((100 - totalPercent).toFixed(2));
        issues.push({
          code: "CUSTOM_MISMATCH",
          severity: "error",
          message:
            diff > 0
              ? `Persentase pembagian masih kurang ${diff}% (total ${totalPercent.toFixed(1)}%).`
              : `Persentase pembagian kelebihan ${Math.abs(diff)}% (total ${totalPercent.toFixed(1)}%).`,
        });
      }
    } else {
      let sumManual = 0;
      participants.forEach((p) => {
        const val = Math.max(0, customAllocations[p.id] ?? 0);
        baseSubtotals[p.id] = val;
        sumManual += val;
      });
      if (participants.length > 0 && Math.abs(sumManual - itemsSubtotal) > 0.5) {
        const diff = Math.round(itemsSubtotal - sumManual);
        issues.push({
          code: "CUSTOM_MISMATCH",
          severity: "error",
          message:
            diff > 0
              ? `Jumlah pembagian masih kurang Rp ${diff.toLocaleString("id-ID")} dari total tagihan.`
              : `Jumlah pembagian kelebihan Rp ${Math.abs(diff).toLocaleString("id-ID")} dari total tagihan.`,
        });
      }
    }
  }

  // Basis proporsional setelah item-level adjustments
  const effectiveSubtotals: Record<string, number> = {};
  let totalEffectiveSubtotal = 0;
  for (const p of participants) {
    const eff = Math.max(0, (baseSubtotals[p.id] ?? 0) + (itemAdjNetByParticipant[p.id] ?? 0));
    effectiveSubtotals[p.id] = eff;
    totalEffectiveSubtotal += eff;
  }

  // =========================================================================
  // 2. PENYESUAIAN TINGKAT TAGIHAN (PER BILL) SECARA PROPORSIONAL (FR-18..21)
  // Urutan deterministik: Diskon/Voucher -> Biaya Persentase -> Biaya Tetap
  // =========================================================================
  const billAdjs = adjustments.filter((a) => a.scope === "bill");
  const billDiscountsList = billAdjs.filter((a) => a.direction === "discount");
  const billPercentCharges = billAdjs.filter((a) => a.direction === "charge" && a.unit === "percent");
  const billFixedCharges = billAdjs.filter((a) => a.direction === "charge" && a.unit === "fixed");

  const propWeights =
    totalEffectiveSubtotal > 0
      ? participants.map((p) => ({ id: p.id, weight: effectiveSubtotals[p.id] }))
      : participants.map((p) => ({ id: p.id, weight: 1 }));

  let billDiscountsTotal = 0;
  for (const adj of billDiscountsList) {
    const val =
      adj.unit === "percent" ? (totalEffectiveSubtotal * adj.value) / 100 : adj.value;
    billDiscountsTotal += Math.max(0, val);
  }
  billDiscountsTotal = Math.min(billDiscountsTotal, totalEffectiveSubtotal);

  const postDiscountBasis = Math.max(0, totalEffectiveSubtotal - billDiscountsTotal);

  let billChargesTotal = 0;
  for (const adj of billPercentCharges) {
    billChargesTotal += Math.max(0, (postDiscountBasis * adj.value) / 100);
  }
  for (const adj of billFixedCharges) {
    billChargesTotal += Math.max(0, adj.value);
  }

  const distDiscounts = distributeByWeights(billDiscountsTotal, propWeights);
  const distCharges = distributeByWeights(billChargesTotal, propWeights);

  // =========================================================================
  // 3. TOTAL SEBELUM SUBSIDI + SUBSIDI DONATUR (FR-17)
  // =========================================================================
  const preSubsidyByParticipant: Record<string, number> = {};
  let preSubsidyGrandTotal = 0;
  for (const p of participants) {
    const val = Math.max(
      0,
      effectiveSubtotals[p.id] - (distDiscounts[p.id] ?? 0) + (distCharges[p.id] ?? 0)
    );
    preSubsidyByParticipant[p.id] = val;
    preSubsidyGrandTotal += val;
  }

  const subsidyCreditByParticipant: Record<string, number> = {};
  participants.forEach((p) => {
    subsidyCreditByParticipant[p.id] = 0;
  });

  let subsidyTotal = 0;
  if (subsidy.enabled && participants.length > 0) {
    if (subsidy.type === "fixed" && subsidy.amount > 0) {
      const capped = Math.min(subsidy.amount, preSubsidyGrandTotal);
      subsidyTotal = capped;
      const subWeights =
        preSubsidyGrandTotal > 0
          ? participants.map((p) => ({ id: p.id, weight: preSubsidyByParticipant[p.id] }))
          : participants.map((p) => ({ id: p.id, weight: 1 }));
      const distSub = distributeByWeights(capped, subWeights);
      for (const p of participants) {
        subsidyCreditByParticipant[p.id] = distSub[p.id] ?? 0;
      }
    } else if (subsidy.type === "waiver" && subsidy.waivedParticipantIds.length > 0) {
      for (const p of participants) {
        if (subsidy.waivedParticipantIds.includes(p.id)) {
          const credit = preSubsidyByParticipant[p.id] ?? 0;
          subsidyCreditByParticipant[p.id] = credit;
          subsidyTotal += credit;
        }
      }
    }
  }

  // =========================================================================
  // 4. PEMBULATAN & REKONSILIASI SELISIH (FR-22, FR-23, FR-24, FR-26)
  // =========================================================================
  let exactGrandTotal = 0;
  let sumRoundedShares = 0;

  const activePayerIds = payerIds ?? (payerId ? [payerId] : []);

  const allowDecimals = state.meta.currency !== "IDR";

  const draftBreakdowns = participants.map((p) => {
    const exactTotal = Math.max(
      0,
      (preSubsidyByParticipant[p.id] ?? 0) - (subsidyCreditByParticipant[p.id] ?? 0)
    );
    const isWaived =
      subsidy.enabled &&
      subsidy.type === "waiver" &&
      subsidy.waivedParticipantIds.includes(p.id);
    const roundedTotal = isWaived
      ? 0
      : roundToStep(exactTotal, roundingStep, allowDecimals);

    exactGrandTotal += exactTotal;
    sumRoundedShares += roundedTotal;

    const isPayer = activePayerIds.includes(p.id);
    return { p, exactTotal, roundedTotal, isWaived, isPayer };
  });

  // Hitung nominal yang sudah dibayarkan masing-masing pembayar
  // Jika pembayar hanya 1 orang, otomatis dia yang membayar seluruh tagihan
  const singleImplicitPayer = activePayerIds.length === 1 ? activePayerIds[0] : null;

  let totalPaidByPayers = 0;
  const breakdowns: ParticipantBreakdown[] = draftBreakdowns.map(
    ({ p, exactTotal, roundedTotal, isWaived, isPayer }) => {
      const paidAmount = isPayer
        ? singleImplicitPayer === p.id
          ? sumRoundedShares
          : Math.max(0, paidAmounts?.[p.id] ?? 0)
        : 0;

      totalPaidByPayers += paidAmount;
      const netBalance = Number((paidAmount - roundedTotal).toFixed(2));
      const netTransferToPayer = isWaived ? 0 : Math.max(0, -netBalance);

      return {
        participantId: p.id,
        name: p.name,
        colorIndex: p.colorIndex,
        baseSubtotal: baseSubtotals[p.id] ?? 0,
        itemAdjustmentsNet: itemAdjNetByParticipant[p.id] ?? 0,
        billCharges: distCharges[p.id] ?? 0,
        billDiscounts: distDiscounts[p.id] ?? 0,
        subsidyCredit: subsidyCreditByParticipant[p.id] ?? 0,
        exactTotal,
        roundedTotal,
        paidAmount,
        netBalance,
        netTransferToPayer,
        isPayer,
        isWaived,
        paymentStatus: p.paymentStatus,
      };
    }
  );

  // Hitung daftar transfer penyelesaian (siapa bayar ke siapa)
  const settlements: SettlementTransfer[] = [];
  const debtors = breakdowns
    .filter((b) => !b.isWaived && b.netBalance < -0.5)
    .map((b) => ({ id: b.participantId, name: b.name, remaining: -b.netBalance }));
  const creditors = breakdowns
    .filter((b) => b.netBalance > 0.5)
    .map((b) => ({ id: b.participantId, name: b.name, remaining: b.netBalance }));

  let dIdx = 0;
  let cIdx = 0;
  while (dIdx < debtors.length && cIdx < creditors.length) {
    const debtor = debtors[dIdx];
    const creditor = creditors[cIdx];
    const transfer = Math.min(debtor.remaining, creditor.remaining);
    if (transfer > 0.5) {
      settlements.push({
        fromId: debtor.id,
        fromName: debtor.name,
        toId: creditor.id,
        toName: creditor.name,
        amount: Math.round(transfer),
      });
    }
    debtor.remaining -= transfer;
    creditor.remaining -= transfer;
    if (debtor.remaining <= 0.5) dIdx++;
    if (creditor.remaining <= 0.5) cIdx++;
  }

  const roundingRemainder = Math.round(sumRoundedShares - exactGrandTotal);

  if (exactGrandTotal < 0) {
    issues.push({
      code: "NEGATIVE_TOTAL",
      severity: "error",
      message: "Total tagihan menghasilkan nilai negatif. Periksa kembali nominal diskon.",
    });
  }

  const hasErrorOrUnassigned = issues.some(
    (i) => i.severity === "error" || i.code === "UNASSIGNED_ITEMS"
  );

  return {
    itemsSubtotal,
    itemAdjustmentsNet,
    billChargesTotal,
    billDiscountsTotal,
    subsidyTotal,
    exactGrandTotal,
    sumRoundedShares,
    roundingRemainder,
    totalPaidByPayers,
    breakdowns,
    settlements,
    issues,
    isBalanced: !hasErrorOrUnassigned,
  };
}
