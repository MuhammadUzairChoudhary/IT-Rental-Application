import { CATALOG, TYPES, findType, typeIdOf } from '../constants/catalog';
import { chooseType, emptyDraft, firstGap, toSaveInput, type AddItemDraft } from '../utils/addItem';
import { listingToForm, validateListingForm } from '../utils/listingForm';
import type { Listing } from '../types/listing';

const complete: AddItemDraft = {
  ...emptyDraft('Blue Area, Islamabad'),
  categoryId: 'computers',
  typeId: 'laptops',
  brand: 'Dell',
  model: 'Latitude 5420',
  specs: { use: 'Business', cpu: 'Intel Core i5', ram: '16 GB', storage: '512 GB SSD', screenSize: '14"' },
  condition: 'b',
  units: '5',
  photos: ['a.jpg', 'b.jpg'],
  daily: '1500',
  deposit: '15000',
  damage: '5000',
};

describe('equipment catalogue', () => {
  it('gives every type one id, brands to pick and fields with choices', () => {
    expect(new Set(TYPES.map((t) => t.id)).size).toBe(TYPES.length);
    expect(new Set(CATALOG.map((c) => c.id)).size).toBe(CATALOG.length);
    for (const type of TYPES) {
      // The same shape the database accepts (migration 00004).
      expect(type.id).toMatch(/^[a-z0-9_]{2,40}$/);
      expect(Object.keys(type.brands).length).toBeGreaterThan(0);
      expect(new Set(type.fields.map((f) => f.key)).size).toBe(type.fields.length);
      for (const field of type.fields) expect(field.options.length).toBeGreaterThan(0);
    }
  });

  it('places items saved under the old broad categories', () => {
    expect(typeIdOf({ category: 'networking', name: 'Cisco CBS250 24-Port Switch' })).toBe('switches');
    expect(typeIdOf({ category: 'networking', name: 'TP-Link Archer AX55' })).toBe('routers');
    expect(typeIdOf({ category: 'other', name: 'Apple iPad Air M1' })).toBe('tablets');
    expect(typeIdOf({ category: 'accessories', name: 'Logitech MX Keys Combo' })).toBe('keyboards');
    expect(typeIdOf({ category: 'laptops', name: 'Dell XPS 15' })).toBe('laptops');
    expect(findType(typeIdOf({ category: 'something_new', name: 'x' }))).not.toBeNull();
  });
});

describe('add item steps', () => {
  it('names an item with no model after its type, and lets it be listed', () => {
    const cable = { ...complete, ...chooseType(complete, 'network_cables'), brand: 'UGREEN', specs: { category: 'Cat6', length: '5 m' } } as AddItemDraft;
    expect(firstGap(cable)).toBeNull();
    const { gear } = toSaveInput(cable, true);
    expect(gear).toMatchObject({ category: 'network_cables', name: 'UGREEN Network cable', model: null });
  });

  it('points at the first unfinished step', () => {
    expect(firstGap(emptyDraft())?.step).toBe(0);
    expect(firstGap({ ...complete, photos: ['a.jpg'] })?.step).toBe(4);
    expect(firstGap({ ...complete, sell: true })?.step).toBe(5);
    expect(firstGap(complete)).toBeNull();
  });

  it('saves paisa, stock and a description even when none was written', () => {
    const { gear, listing } = toSaveInput(complete, true);
    expect(listing).toMatchObject({ dailyPrice: 150000, depositAmount: 1500000, damageFeeFixed: 500000, stock: 5, salePrice: null });
    expect(gear.name).toBe('Dell Latitude 5420');
    expect(gear.description.length).toBeGreaterThanOrEqual(10);
    expect(gear.replacementValue).toBe(1500000);
  });

  it('forgets brand and specs only when the type changes', () => {
    expect(chooseType(complete, 'laptops').specs).toBeUndefined();
    expect(chooseType(complete, 'monitors').specs).toEqual({});
  });

  it('makes listings the edit screen can save again without losing specs', () => {
    for (const draft of [complete, { ...complete, typeId: 'tablets', specs: { os: 'iPadOS', ram: '8 GB', storage: '128 GB', screenSize: '11"', connectivity: 'Wi-Fi only' } }]) {
      const { gear, listing } = toSaveInput(draft, true);
      const form = listingToForm({ ...listing, gearItem: gear } as unknown as Listing);
      const { input, errors } = validateListingForm(form, true);
      expect(errors).toEqual({});
      expect(input?.gear.specifications).toEqual(gear.specifications);
    }
  });
});
