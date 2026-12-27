import { CATALOG } from '../constants/catalog';
import { brandsFor, chooseType, emptyDraft, firstGap, toSaveInput, type AddItemDraft } from '../utils/addItem';
import { listingToForm, validateListingForm } from '../utils/listingForm';
import type { Listing } from '../types/listing';

const complete: AddItemDraft = {
  ...emptyDraft('Blue Area, Islamabad'),
  categoryId: 'computers',
  subId: 'Laptops',
  typeId: 'Business laptops',
  brand: 'Dell',
  model: 'Latitude 5420',
  specs: { cpu: 'Intel Core i5', ram: '16 GB', storage: '512 GB SSD', screenSize: '14"' },
  condition: 'b',
  units: '5',
  photos: ['a.jpg', 'b.jpg'],
  daily: '1500',
  deposit: '15000',
  damage: '5000',
};

/** Categories the database accepts (migration 00001). */
const STORED = ['laptops', 'desktops', 'monitors', 'projectors', 'networking', 'printers', 'audio_video', 'accessories', 'other'];

describe('add item steps', () => {
  it('only offers categories the database accepts, each with brands to pick', () => {
    for (const category of CATALOG) {
      for (const sub of category.subcategories) {
        for (const type of sub.types) {
          expect(STORED).toContain(type.gear);
          expect(Object.keys(brandsFor({ ...complete, typeId: type.id })).length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('points at the first unfinished step', () => {
    expect(firstGap(emptyDraft())?.step).toBe(0);
    expect(firstGap({ ...complete, photos: ['a.jpg'] })?.step).toBe(5);
    expect(firstGap({ ...complete, sell: true })?.step).toBe(6);
    expect(firstGap(complete)).toBeNull();
  });

  it('saves paisa, stock and a description even when none was written', () => {
    const { gear, listing } = toSaveInput(complete, true);
    expect(listing).toMatchObject({ dailyPrice: 150000, depositAmount: 1500000, damageFeeFixed: 500000, stock: 5, salePrice: null });
    expect(gear.name).toBe('Dell Latitude 5420');
    expect(gear.description.length).toBeGreaterThanOrEqual(10);
    expect(gear.replacementValue).toBe(1500000);
  });

  it('forgets specs only when the new type asks for different ones', () => {
    expect(chooseType(complete, 'Ultrabooks').specs).toBeUndefined();
    expect(chooseType(complete, 'Office monitors').specs).toEqual({});
  });

  it('makes listings the edit screen can save again without losing specs', () => {
    for (const draft of [complete, { ...complete, typeId: 'Tablets', specs: { os: 'iPadOS', ram: '8 GB' } }]) {
      const { gear, listing } = toSaveInput(draft, true);
      const form = listingToForm({ ...listing, gearItem: gear } as unknown as Listing);
      const { input, errors } = validateListingForm(form, true);
      expect(errors).toEqual({});
      expect(input?.gear.specifications).toEqual(gear.specifications);
    }
  });
});
