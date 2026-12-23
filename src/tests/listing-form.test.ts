import {
  emptyListingForm,
  listingToForm,
  rupeesToMinor,
  validateListingForm,
  type ListingFormValues,
} from '../utils/listingForm';
import { MockListingsRepository } from '../repositories/ListingsRepository';

const valid: ListingFormValues = {
  ...emptyListingForm('Blue Area, Islamabad - Shop 12'),
  category: 'laptops',
  name: ' Dell Latitude 5430 ',
  brand: 'Dell',
  description: 'Business laptop with a long battery life',
  condition: 'a',
  specs: {
    cpu: 'Intel Core i5',
    ram: '16 GB',
    storage: '512 GB SSD',
    gpu: 'Integrated',
    screenSize: '14"',
    os: 'Windows 11 Pro',
  },
  includedComponents: 'Charger, , Bag ',
  dailyPrice: '2,500',
  depositAmount: '85000',
  damageFee: '5000',
  salePrice: '85,000',
};

describe('rupeesToMinor', () => {
  it('turns rupees into paisa', () => {
    expect(rupeesToMinor('2,500')).toBe(250000);
    expect(rupeesToMinor('Rs. 10.5')).toBe(1050);
    expect(rupeesToMinor('0')).toBe(0);
  });

  it('rejects text that is not an amount', () => {
    expect(rupeesToMinor('')).toBeNull();
    expect(rupeesToMinor('abc')).toBeNull();
    expect(rupeesToMinor('-5')).toBeNull();
  });
});

describe('validateListingForm', () => {
  it('flags every missing required field', () => {
    const { errors, input } = validateListingForm(emptyListingForm(), true);
    expect(input).toBeNull();
    expect(Object.keys(errors).sort()).toEqual(
      ['category', 'condition', 'dailyPrice', 'damageFee', 'depositAmount', 'description', 'name', 'replacementValue'].sort(),
    );
  });

  it('builds the save input in paisa and tidies the text', () => {
    const { errors, input } = validateListingForm(valid, true);
    expect(errors).toEqual({});
    expect(input?.gear.name).toBe('Dell Latitude 5430');
    expect(input?.gear.includedComponents).toEqual(['Charger', 'Bag']);
    expect(input?.gear.specifications).toEqual({
      cpu: 'Intel Core i5',
      ram: '16 GB',
      storage: '512 GB SSD',
      gpu: 'Integrated',
      screenSize: '14"',
      os: 'Windows 11 Pro',
    });
    expect(input?.gear.brand).toBe('Dell');
    expect(input?.gear.model).toBeNull();
    expect(input?.listing.dailyPrice).toBe(250000);
    expect(input?.listing.depositAmount).toBe(8500000);
    expect(input?.listing.salePrice).toBe(8500000);
    expect(input?.listing.publishedStatus).toBe('published');
  });

  it('uses the buy price as replacement value when none is given', () => {
    const { input } = validateListingForm(valid, false);
    expect(input?.gear.replacementValue).toBe(8500000);
    expect(input?.listing.publishedStatus).toBe('draft');
  });

  it('needs a replacement value for rent-only items', () => {
    const { errors } = validateListingForm({ ...valid, salePrice: '' }, true);
    expect(errors.replacementValue).toBeDefined();
    const ok = validateListingForm({ ...valid, salePrice: '', replacementValue: '90000' }, true);
    expect(ok.input?.listing.salePrice).toBeNull();
  });

  it('rejects a zero rent', () => {
    expect(validateListingForm({ ...valid, dailyPrice: '0' }, true).errors.dailyPrice).toBeDefined();
  });

  it('requires all fixed specs for the chosen category and rejects free-text values', () => {
    const missing = validateListingForm({ ...valid, specs: { ram: '16 GB' } }, true);
    expect(missing.input).toBeNull();
    expect(missing.errors.specs?.cpu).toBeDefined();
    expect(missing.errors.specs?.storage).toBeDefined();

    const freeText = validateListingForm(
      { ...valid, specs: { ...valid.specs, ram: 'custom 99GB' } },
      true,
    );
    expect(freeText.input).toBeNull();
    expect(freeText.errors.specs?.ram).toBeDefined();
  });
});

describe('listing form round trip', () => {
  it('edits an existing listing without changing it', async () => {
    const repo = new MockListingsRepository();
    const listing = (await repo.getListingById('listing-1'))!;
    const { input } = validateListingForm(listingToForm(listing), true);
    expect(input?.listing.dailyPrice).toBe(listing.dailyPrice);
    expect(input?.listing.depositAmount).toBe(listing.depositAmount);
    expect(input?.listing.salePrice).toBe(listing.salePrice);
    expect(input?.gear.replacementValue).toBe(listing.gearItem?.replacementValue);
  });
});

describe('MockListingsRepository shop actions', () => {
  const repo = new MockListingsRepository();
  const { input } = validateListingForm(valid, false);

  it('keeps a new draft out of browse but in the shop list', async () => {
    const created = await repo.createListing('user-1', input!);
    expect(created.publishedStatus).toBe('draft');
    expect((await repo.getFeaturedListings()).some((l) => l.id === created.id)).toBe(false);
    expect((await repo.getOwnerListings('user-1')).some((l) => l.id === created.id)).toBe(true);
  });

  it('shows a listing to renters once published, and hides it when marked unavailable', async () => {
    const created = await repo.createListing('user-3', input!);
    await repo.updateListing(created.id, validateListingForm(valid, true).input!);
    expect((await repo.getFeaturedListings()).some((l) => l.id === created.id)).toBe(true);
    await repo.setListingAvailability(created.id, 'unavailable');
    expect((await repo.getFeaturedListings()).some((l) => l.id === created.id)).toBe(false);
  });

  it('adds and removes photos on a listing', async () => {
    const created = await repo.createListing('user-4', input!);
    const first = await repo.addListingImage(created.id, 'file:///a.jpg', 0);
    await repo.addListingImage(created.id, 'file:///b.jpg', 1);
    expect(first.imageType).toBe('primary');
    expect((await repo.getListingById(created.id))?.images).toHaveLength(2);
    await repo.removeListingImage(created.id, first.id);
    const left = (await repo.getListingById(created.id))?.images;
    expect(left).toHaveLength(1);
    expect(left?.[0]?.storagePath).toBe('file:///b.jpg');
  });

  it('refuses to update a listing that does not exist', async () => {
    await expect(repo.updateListing('nope', input!)).rejects.toThrow('not found');
  });
});
