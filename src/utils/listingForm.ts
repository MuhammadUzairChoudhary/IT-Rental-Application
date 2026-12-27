import type { GearCategory, GearCondition } from '../types/gear';
import type { Listing, ListingSaveInput } from '../types/listing';
import {
  ALL_CATEGORY_LABELS,
  getCategorySpecs,
  validateCategorySpecs,
} from '../constants/categorySpecs';

export const CATEGORY_LABELS: Record<GearCategory, string> = ALL_CATEGORY_LABELS;

export const CONDITION_LABELS: Record<GearCondition, string> = {
  a: 'Grade A - like new',
  b: 'Grade B - good',
  c: 'Grade C - worn',
};

/** Everything the shop types in. Prices are whole rupees, as text. */
export interface ListingFormValues {
  category: GearCategory | null;
  name: string;
  brand: string;
  model: string;
  description: string;
  condition: GearCondition | null;
  specs: Record<string, string>;
  includedComponents: string;
  dailyPrice: string;
  depositAmount: string;
  damageFee: string;
  stock: string;
  salePrice: string;
  replacementValue: string;
  pickupArea: string;
}

export type ListingFormErrors = Partial<Record<Exclude<keyof ListingFormValues, 'specs'>, string>> & {
  specs?: Record<string, string>;
};

export function emptyListingForm(pickupArea = ''): ListingFormValues {
  return {
    category: null,
    name: '',
    brand: '',
    model: '',
    description: '',
    condition: null,
    specs: {},
    includedComponents: '',
    dailyPrice: '',
    depositAmount: '',
    damageFee: '',
    stock: '1',
    salePrice: '',
    replacementValue: '',
    pickupArea,
  };
}

const toRupees = (minor: number | null | undefined): string =>
  minor === null || minor === undefined ? '' : String(minor / 100);

export function listingToForm(listing: Listing): ListingFormValues {
  const gear = listing.gearItem;
  const specs: Record<string, string> = {};
  for (const [k, v] of Object.entries(gear?.specifications ?? {})) {
    if (v !== undefined && v !== null && v !== '') specs[k] = String(v);
  }
  return {
    category: gear?.category ?? null,
    name: gear?.name ?? '',
    brand: gear?.brand ?? '',
    model: gear?.model ?? '',
    description: gear?.description ?? '',
    condition: gear?.condition ?? null,
    specs,
    includedComponents: (gear?.includedComponents ?? []).join(', '),
    dailyPrice: toRupees(listing.dailyPrice),
    depositAmount: toRupees(listing.depositAmount),
    damageFee: toRupees(listing.damageFeeFixed),
    stock: String(listing.stock ?? 1),
    salePrice: toRupees(listing.salePrice),
    replacementValue: toRupees(gear?.replacementValue),
    pickupArea: listing.pickupArea ?? '',
  };
}

/** "85,000" -> 8500000 (paisa). Returns null when it is not a valid amount. */
export function rupeesToMinor(text: string): number | null {
  const cleaned = text.replace(/[,\s]/g, '').replace(/^rs\.?/i, '');
  if (cleaned === '' || !/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(parseFloat(cleaned) * 100);
}

const clean = (text: string): string | null => {
  const trimmed = text.trim();
  return trimmed === '' ? null : trimmed;
};

/**
 * Checks the form and, when it is good, turns it into what the repository
 * saves. Amounts become integer paisa.
 */
export function validateListingForm(
  values: ListingFormValues,
  publish: boolean,
): { errors: ListingFormErrors; input: ListingSaveInput | null } {
  const errors: ListingFormErrors = {};

  if (!values.category) errors.category = 'Choose a category';
  if (!values.name.trim()) errors.name = 'Name is required';
  if (!values.condition) errors.condition = 'Choose a condition grade';
  if (values.description.trim().length < 10) {
    errors.description = 'Describe the item in at least 10 characters';
  }

  const dailyPrice = rupeesToMinor(values.dailyPrice);
  if (dailyPrice === null || dailyPrice <= 0) errors.dailyPrice = 'Enter the rent per day';

  const depositAmount = rupeesToMinor(values.depositAmount);
  if (depositAmount === null) errors.depositAmount = 'Enter the deposit (0 if none)';

  const damageFee = rupeesToMinor(values.damageFee);
  if (damageFee === null) errors.damageFee = 'Enter the damage fee (0 if none)';

  const stock = Number(values.stock.trim() || '1');
  if (!Number.isInteger(stock) || stock < 1) errors.stock = 'Enter how many you have (1 or more)';

  let salePrice: number | null = null;
  if (values.salePrice.trim() !== '') {
    salePrice = rupeesToMinor(values.salePrice);
    if (salePrice === null || salePrice <= 0) errors.salePrice = 'Enter a valid buy price';
  }

  // Replacement value defaults to the buy price when the shop gives one.
  let replacementValue = rupeesToMinor(values.replacementValue);
  if (values.replacementValue.trim() === '' && salePrice) replacementValue = salePrice;
  if (replacementValue === null || replacementValue <= 0) {
    errors.replacementValue = 'Enter what it costs to replace';
  }

  if (values.category) {
    const specErrors = validateCategorySpecs(values.category, values.specs);
    if (Object.keys(specErrors).length > 0) {
      errors.specs = specErrors;
    }
  }

  if (Object.keys(errors).length > 0) return { errors, input: null };

  const fields = getCategorySpecs(values.category);
  // With no fields to check against, keep whatever the listing already says.
  const specifications: Record<string, string> = fields.length === 0 ? { ...values.specs } : {};
  for (const field of fields) {
    const val = (values.specs[field.key] ?? '').trim();
    if (val) specifications[field.key] = val;
  }

  const components = values.includedComponents
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  return {
    errors,
    input: {
      gear: {
        category: values.category!,
        name: values.name.trim(),
        description: values.description.trim(),
        condition: values.condition!,
        replacementValue: replacementValue!,
        brand: clean(values.brand),
        model: clean(values.model),
        specifications: Object.keys(specifications).length > 0 ? specifications : null,
        includedComponents: components.length > 0 ? components : null,
      },
      listing: {
        dailyPrice: dailyPrice!,
        depositAmount: depositAmount!,
        salePrice,
        damageFeeFixed: damageFee!,
        stock,
        pickupArea: clean(values.pickupArea),
        publishedStatus: publish ? 'published' : 'draft',
      },
    },
  };
}
