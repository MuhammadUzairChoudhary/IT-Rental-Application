export type ConditionRecordType = 'pickup' | 'return';
export type ConditionConfirmationStatus =
  | 'pending'
  | 'confirmed_by_renter'
  | 'confirmed_by_owner'
  | 'disputed';

export type ConditionCheckItem =
  | 'powers_on'
  | 'screen'
  | 'keyboard_trackpad'
  | 'ports'
  | 'battery'
  | 'charger_accessories';

export interface ConditionCheckResult {
  item: ConditionCheckItem;
  pass: boolean;
  note: string | null;
}

export interface ConditionRecord {
  id: string;
  rentalId: string;
  recordType: ConditionRecordType;
  submittedBy: string;
  notes: string | null;
  checkResults: ConditionCheckResult[] | null;
  confirmationStatus: ConditionConfirmationStatus;
  createdAt: string;
  images?: ConditionImage[];
}

export interface ConditionImage {
  id: string;
  conditionRecordId: string;
  storagePath: string;
  sortOrder: number;
  createdAt: string;
}

export type CreateConditionRecordInput = Pick<
  ConditionRecord,
  'rentalId' | 'recordType' | 'notes' | 'checkResults'
>;
