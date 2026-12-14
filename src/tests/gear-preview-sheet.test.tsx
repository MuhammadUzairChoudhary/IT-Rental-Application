import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemeProvider } from '../theme/ThemeContext';
import { GearPreviewSheet } from '../components/ui/GearPreviewSheet';
import type { Listing } from '../types/listing';

const listing: Listing = {
  id: 'listing-1',
  gearItemId: 'gear-1',
  ownerId: 'user-1',
  dailyPrice: 250000,
  depositAmount: 8500000,
  salePrice: 8500000,
  damageFeeFixed: 5000000,
  pickupArea: 'Blue Area, Islamabad - Shop 12',
  availabilityStatus: 'available',
  minRentalDuration: 1,
  policies: ['ID required at pickup', 'Inspect device before leaving shop'],
  publishedStatus: 'published',
  creditPercent: 100,
  creditWindowDays: 7,
  creditPercentAfterWindow: 50,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  deletedAt: null,
  gearItem: {
    id: 'gear-1',
    ownerId: 'user-1',
    category: 'laptops',
    name: 'Dell Latitude 5430',
    brand: 'Dell',
    model: 'Latitude 5430',
    description: 'Business-grade 14-inch laptop. Intel Core i5, 16GB RAM, 512GB SSD.',
    specifications: { ram: '16 GB', storage: '512 GB SSD', cpu: 'Intel Core i5-1235U' },
    condition: 'a',
    serialNumber: 'DLT5430-2022-001',
    replacementValue: 8500000,
    includedComponents: ['Laptop', 'Charger', 'Laptop Bag'],
    status: 'available',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    deletedAt: null,
  },
  owner: {
    id: 'user-1',
    fullName: 'Ahmed Raza',
    avatarUrl: null,
    location: 'Blue Area, Islamabad',
    bio: null,
    isRenter: true,
    isOwner: true,
    verificationStatus: 'verified',
    ratingAverage: 4.8,
    ratingCount: 24,
    lastActiveAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  images: [
    {
      id: 'img-1',
      listingId: 'listing-1',
      storagePath: 'https://example.com/laptop.jpg',
      sortOrder: 0,
      imageType: 'primary',
      createdAt: new Date().toISOString(),
    },
  ],
};

function renderSheet(visible: boolean, current: Listing | null = listing) {
  return render(
    <ThemeProvider>
      <GearPreviewSheet visible={visible} listing={current} onClose={jest.fn()} />
    </ThemeProvider>,
  );
}

describe('GearPreviewSheet', () => {
  it('renders the product-screen structure from the listing', () => {
    const { getByText, queryAllByText } = renderSheet(true);
    expect(getByText(/Dell Latitude 5430/)).toBeTruthy();
    // Pricing card mirrors the product screen — estimated total + deposit.
    expect(getByText('Estimated Total')).toBeTruthy();
    expect(getByText('Security Deposit')).toBeTruthy();
    expect(getByText('for 3 days')).toBeTruthy();
    expect(queryAllByText(/ram/i).length).toBeGreaterThan(0);
    expect(queryAllByText('A').length).toBeGreaterThan(0);
    expect(getByText('Ahmed Raza')).toBeTruthy();
    expect(getByText('Verified Shop')).toBeTruthy();
    expect(getByText('ID required at pickup')).toBeTruthy();
  });

  it('hides content entirely when not visible', () => {
    const { queryByText } = renderSheet(false);
    expect(queryByText('Estimated Total')).toBeNull();
    expect(queryByText(/Dell Latitude 5430/)).toBeNull();
  });

  it('falls back to a generic title when there is no listing', () => {
    const { getByText } = renderSheet(true, null);
    expect(getByText('Product Details')).toBeTruthy();
  });
});
