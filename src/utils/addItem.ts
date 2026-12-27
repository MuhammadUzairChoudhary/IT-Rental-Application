/** The "Add item" steps: what has been chosen so far and what is still missing. */
import { findType, type SpecField } from '../constants/catalog';
import type { GearCondition } from '../types/gear';
import type { ListingSaveInput } from '../types/listing';
import { rupeesToMinor } from './listingForm';

export const STEP_COUNT = 7;
export const MIN_PHOTOS = 2;

export interface AddItemDraft {
  step: number;
  categoryId: string | null;
  typeId: string | null;
  brand: string;
  model: string;
  specs: Record<string, string>;
  pickup: string;
  description: string;
  condition: GearCondition | null;
  units: string;
  photos: string[];
  daily: string;
  deposit: string;
  damage: string;
  sell: boolean;
  salePrice: string;
}

export function emptyDraft(pickup = ''): AddItemDraft {
  return {
    step: 0,
    categoryId: null,
    typeId: null,
    brand: '',
    model: '',
    specs: {},
    pickup,
    description: '',
    condition: null,
    units: '1',
    photos: [],
    daily: '',
    deposit: '',
    damage: '',
    sell: false,
    salePrice: '',
  };
}

/** Choosing a different kind of equipment forgets what only fitted the old one. */
export function chooseType(draft: AddItemDraft, typeId: string): Partial<AddItemDraft> {
  const found = findType(typeId);
  if (!found) return {};
  return {
    categoryId: found.category.id,
    typeId,
    ...(draft.typeId === typeId ? {} : { brand: '', model: '', specs: {} }),
  };
}

export function specFields(draft: AddItemDraft): SpecField[] {
  return findType(draft.typeId)?.type.fields ?? [];
}

export const unitsOf = (draft: AddItemDraft) => Math.max(1, Math.floor(Number(draft.units) || 1));

/** "Dell Latitude 5420", or "UGREEN HDMI cable" for an item with no model. */
export const itemName = (draft: AddItemDraft) =>
  `${draft.brand} ${draft.model.trim() || (findType(draft.typeId)?.type.one ?? '')}`.trim();

/** What stops this step from being left, or null when it is complete. */
export function missing(draft: AddItemDraft, step: number): string | null {
  switch (step) {
    case 0:
      return draft.categoryId ? null : 'Choose a category';
    case 1:
      return findType(draft.typeId) ? null : 'Choose the equipment type';
    case 2: {
      if (!draft.brand.trim()) return 'Choose the brand';
      if (!draft.model.trim() && !findType(draft.typeId)?.type.modelOptional) return 'Choose the model';
      const unset = specFields(draft).find((field) => field.required && !draft.specs[field.key]);
      if (unset) return `Choose the ${unset.label.toLowerCase()}`;
      return draft.pickup.trim() ? null : 'Choose a pickup location';
    }
    case 3:
      return draft.condition ? null : 'Choose a condition grade';
    case 4:
      return draft.photos.length >= MIN_PHOTOS ? null : `Add at least ${MIN_PHOTOS} photos`;
    case 5:
      if (!rupeesToMinor(draft.daily)) return 'Enter the rent per day';
      if (rupeesToMinor(draft.deposit || '0') === null) return 'Enter the security deposit';
      if (rupeesToMinor(draft.damage || '0') === null) return 'Enter the damage cap';
      return draft.sell && !rupeesToMinor(draft.salePrice) ? 'Enter the buy price' : null;
    default:
      return null;
  }
}

/** The first step that is not finished, if any. */
export function firstGap(draft: AddItemDraft): { step: number; message: string } | null {
  for (let step = 0; step < STEP_COUNT - 1; step += 1) {
    const message = missing(draft, step);
    if (message) return { step, message };
  }
  return null;
}

/** For a complete draft only; see firstGap. */
export function toSaveInput(draft: AddItemDraft, publish: boolean): ListingSaveInput {
  const { type } = findType(draft.typeId)!;
  const specs: Record<string, string> = {};
  for (const field of specFields(draft)) {
    const value = draft.specs[field.key];
    if (value) specs[field.key] = value;
  }
  const daily = rupeesToMinor(draft.daily)!;
  const deposit = rupeesToMinor(draft.deposit || '0')!;
  const salePrice = draft.sell ? rupeesToMinor(draft.salePrice) : null;
  const name = itemName(draft);

  return {
    gear: {
      category: type.id,
      name,
      // The description is optional on screen but never empty in the database.
      description: draft.description.trim() || [name, ...Object.values(specs)].join(', '),
      condition: draft.condition!,
      // The design does not ask what a replacement costs, so take the best figure there is.
      replacementValue: salePrice || deposit || daily * 30,
      brand: draft.brand.trim(),
      model: draft.model.trim() || null,
      specifications: Object.keys(specs).length > 0 ? specs : null,
      includedComponents: null,
    },
    listing: {
      dailyPrice: daily,
      depositAmount: deposit,
      salePrice,
      damageFeeFixed: rupeesToMinor(draft.damage || '0')!,
      stock: unitsOf(draft),
      pickupArea: draft.pickup.trim(),
      publishedStatus: publish ? 'published' : 'draft',
    },
  };
}
