export type CurrencyCode = "IDR" | "USD" | "SGD" | "MYR";
export type SplitMode = "equal" | "itemized" | "custom";
export type CustomInputType = "amount" | "percentage";
export type AdjustmentUnit = "percent" | "fixed";
export type AdjustmentScope = "bill" | "item";
export type AdjustmentDirection = "charge" | "discount";
export type RoundingStep = 0 | 100 | 500 | 1000;
export type PaymentStatus = "pending" | "paid";

export interface Participant {
  id: string;
  name: string;
  colorIndex: number; // 0..5 pastel palette index
  isActiveInEqual: boolean;
  paymentStatus: PaymentStatus;
}

export interface ParticipantPreset {
  id: string;
  label: string;
  names: string[];
}

export interface ItemAssignment {
  participantId: string;
  weight: number; // integer >= 1 (e.g., 1, 2, 3)
}

export interface BillItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  assignments: ItemAssignment[];
}

export interface Adjustment {
  id: string;
  label: string;
  direction: AdjustmentDirection;
  unit: AdjustmentUnit;
  value: number;
  scope: AdjustmentScope;
  targetItemId?: string;
}

export interface DonorSubsidy {
  enabled: boolean;
  donorName: string;
  type: "fixed" | "waiver";
  amount: number; // used when type === "fixed"
  waivedParticipantIds: string[]; // used when type === "waiver"
}

export interface PaymentInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  eWallet: string;
  qrisDataUrl: string | null;
}

export type SessionCategory =
  | "general"
  | "food"
  | "shopping"
  | "transport"
  | "entertainment"
  | "other";

export interface SessionMeta {
  title: string;
  date: string; // YYYY-MM-DD
  currency: CurrencyCode;
  category?: SessionCategory;
  notes: string;
}

export interface BillSessionState {
  meta: SessionMeta;
  participants: Participant[];
  presets: ParticipantPreset[];
  splitMode: SplitMode;
  equalTotal: number;
  items: BillItem[];
  customTargetTotal: number;
  customInputType: CustomInputType;
  customAllocations: Record<string, number>; // participantId -> amount or percent
  payerId: string | null;
  payerIds?: string[];
  paidAmounts?: Record<string, number>;
  subsidy: DonorSubsidy;
  adjustments: Adjustment[];
  roundingStep: RoundingStep;
  paymentInfo: PaymentInfo;
  privacyNoticeDismissed: boolean;
}

export interface BillSessionRecord extends BillSessionState {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspacePersistedState {
  sessions: BillSessionRecord[];
  activeSessionId: string | null;
  presets: ParticipantPreset[];
  privacyNoticeDismissed: boolean;
}

export interface ParticipantBreakdown {
  participantId: string;
  name: string;
  colorIndex: number;
  baseSubtotal: number;
  itemAdjustmentsNet: number;
  billCharges: number;
  billDiscounts: number;
  subsidyCredit: number;
  exactTotal: number;
  roundedTotal: number;
  paidAmount: number;
  netBalance: number; // paidAmount - roundedTotal (>0 receives, <0 owes)
  netTransferToPayer: number; // >0 owes payer, 0 if payer or waived
  isPayer: boolean;
  isWaived: boolean;
  paymentStatus: PaymentStatus;
}

export interface SettlementTransfer {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amount: number;
}

export interface ValidationIssue {
  code:
    | "NO_PARTICIPANTS"
    | "NO_ACTIVE_EQUAL"
    | "UNASSIGNED_ITEMS"
    | "CUSTOM_MISMATCH"
    | "NEGATIVE_TOTAL";
  severity: "warning" | "error";
  message: string;
}

export interface CalculationResult {
  itemsSubtotal: number;
  itemAdjustmentsNet: number;
  billChargesTotal: number;
  billDiscountsTotal: number;
  subsidyTotal: number;
  exactGrandTotal: number;
  sumRoundedShares: number;
  roundingRemainder: number; // sumRoundedShares - exactGrandTotal
  totalPaidByPayers: number;
  breakdowns: ParticipantBreakdown[];
  settlements: SettlementTransfer[];
  issues: ValidationIssue[];
  isBalanced: boolean;
}
