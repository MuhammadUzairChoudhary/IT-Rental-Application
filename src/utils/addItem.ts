/** The "Add item" steps: what has been chosen so far and what is still missing. */
import { BRANDS, SHOWN_SPECS, fieldsOf, findType } from '../constants/catalog';
import type { CategorySpecField } from '../constants/categorySpecs';
import type { GearCondition } from '../types/gear';
import type { ListingSaveInput } from '../types/listing';
import type { CatalogSearchResult } from './catalogSearch';
import { rupeesToMinor } from './listingForm';

export const STEP_COUNT = 8;
export const MIN_PHOTOS = 2;

export interface AddItemDraft {
  step: number;
  categoryId: string | null;
  subId: string | null;
  typeId: string | null;
  brand: string;
  model: string;
  series?: string | null;
  searchQuery?: string;
  entryMode?: 'search' | 'browse';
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
    subId: null,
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

/** Resolves spec fields for the current type and brand, applying type overrides and brand-specific options. */
export function specFields(draft: AddItemDraft): CategorySpecField[] {
  const found = findType(draft.typeId);
  const set = found?.type.specs;
  if (!set) return [];
  const shown = SHOWN_SPECS[set];
  const overrides = found.type.specOverrides;
  return fieldsOf(set)
    .filter((field) => !shown || shown.includes(field.key))
    .map((field) => {
      const options = overrides?.[field.key] ?? (draft.brand ? field.byBrand?.[draft.brand] : undefined) ?? field.options;
      return options === field.options ? field : { ...field, options };
    });
}

export function brandsFor(draft: AddItemDraft): Record<string, string[]> {
  const found = findType(draft.typeId);
  const set = found?.type.specs;
  const all = (set && BRANDS[set]) || {};
  const { onlyBrands, excludeBrands } = found?.type ?? {};
  if (!onlyBrands && !excludeBrands) return all;
  return Object.fromEntries(
    Object.entries(all).filter(([brand]) => {
      if (onlyBrands && !onlyBrands.includes(brand)) return false;
      if (excludeBrands && excludeBrands.includes(brand)) return false;
      return true;
    }),
  );
}

/** Auto-fills any spec field that has only one valid option, and clears stale ones. */
function syncSpecs(draft: AddItemDraft, baseSpecs: Record<string, string>): Record<string, string> {
  const fields = specFields(draft);
  const next: Record<string, string> = {};
  for (const field of fields) {
    const current = baseSpecs[field.key];
    if (current && field.options.includes(current)) next[field.key] = current;
    else if (field.options.length === 1) next[field.key] = field.options[0]!;
  }
  return next;
}

/** Choosing a different kind of equipment forgets what only fitted the old one. */
export function chooseType(draft: AddItemDraft, typeId: string): Partial<AddItemDraft> {
  const found = findType(typeId);
  if (!found) return {};
  const same = findType(draft.typeId)?.type.specs === found.type.specs;
  const nextDraft: AddItemDraft = {
    ...draft,
    categoryId: found.category.id,
    subId: found.subcategory.id,
    typeId,
    ...(same ? {} : { brand: '', model: '', specs: {} }),
  };
  const brands = brandsFor(nextDraft);
  const brandKeys = Object.keys(brands);
  const brand = brandKeys.length === 1 ? brandKeys[0]! : nextDraft.brand && brands[nextDraft.brand] ? nextDraft.brand : '';
  const model = brand === nextDraft.brand ? nextDraft.model : '';
  const resolvedDraft = { ...nextDraft, brand, model };
  const specs = syncSpecs(resolvedDraft, same ? nextDraft.specs : {});
  const specsChanged = !same || Object.keys(specs).length !== Object.keys(draft.specs).length || Object.entries(specs).some(([k, v]) => draft.specs[k] !== v);
  return {
    categoryId: found.category.id,
    subId: found.subcategory.id,
    typeId,
    ...(brand !== draft.brand ? { brand } : {}),
    ...(model !== draft.model ? { model } : {}),
    ...(specsChanged ? { specs } : {}),
  };
}

/** Selecting a brand resets incompatible models and updates brand-dependent spec options. */
export function selectBrand(draft: AddItemDraft, brand: string): Partial<AddItemDraft> {
  const model = brand === draft.brand ? draft.model : '';
  const nextDraft = { ...draft, brand, model };
  return {
    brand,
    model,
    specs: syncSpecs(nextDraft, draft.specs),
  };
}

/** Auto-fills category, type, brand, series, and model from a search-first catalog selection. */
export function applyCatalogSelection(
  draft: AddItemDraft,
  result: CatalogSearchResult,
): Partial<AddItemDraft> {
  const typePatch = chooseType(draft, result.typeId);
  const afterType: AddItemDraft = { ...draft, ...typePatch };
  if (result.kind === 'model') {
    const brandPatch = selectBrand(afterType, result.brand);
    return {
      ...typePatch,
      ...brandPatch,
      model: result.model,
      series: result.series,
      entryMode: 'search',
    };
  }
  return {
    ...typePatch,
    series: result.series,
    entryMode: 'search',
  };
}

export const unitsOf = (draft: AddItemDraft) => Math.max(1, Math.floor(Number(draft.units) || 1));

export const itemName = (draft: AddItemDraft) => `${draft.brand} ${draft.model}`.trim();

/** What stops this step from being left, or null when it is complete. */
export function missing(draft: AddItemDraft, step: number): string | null {
  switch (step) {
    case 0:
      return draft.categoryId ? null : 'Choose a category';
    case 1:
      return draft.subId ? null : 'Choose a subcategory';
    case 2:
      return draft.typeId ? null : 'Choose an equipment type';
    case 3: {
      if (!draft.brand.trim()) return 'Choose the brand';
      if (!draft.model.trim()) return 'Choose the model';
      const unset = specFields(draft).find((field) => field.required && !draft.specs[field.key]);
      if (unset) return `Choose the ${unset.label.toLowerCase()}`;
      return draft.pickup.trim() ? null : 'Choose a pickup location';
    }
    case 4:
      return draft.condition ? null : 'Choose a condition grade';
    case 5:
      return draft.photos.length >= MIN_PHOTOS ? null : `Add at least ${MIN_PHOTOS} photos`;
    case 6:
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
  for (const field of specFields(draft)) if (draft.specs[field.key]) specs[field.key] = draft.specs[field.key]!;
  const daily = rupeesToMinor(draft.daily)!;
  const deposit = rupeesToMinor(draft.deposit || '0')!;
  const salePrice = draft.sell ? rupeesToMinor(draft.salePrice) : null;
  const name = itemName(draft);

  return {
    gear: {
      category: type.gear,
      name,
      // The description is optional on screen but never empty in the database.
      description: draft.description.trim() || [name, ...Object.values(specs)].join(', '),
      condition: draft.condition!,
      // The design does not ask what a replacement costs, so take the best figure there is.
      replacementValue: salePrice || deposit || daily * 30,
      brand: draft.brand.trim(),
      model: draft.model.trim(),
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
