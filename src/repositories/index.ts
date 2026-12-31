import { isMockDataEnabled } from '../constants/env';
import { sampleMessages, sampleRentals } from '../mocks/data';
import { loadDummyData } from '../mocks/dummy';
import { MockListingsRepository, SupabaseListingsRepository } from './ListingsRepository';
import { MockRentalsRepository, SupabaseRentalsRepository } from './RentalsRepository';
import { MockMessagesRepository, SupabaseMessagesRepository } from './MessagesRepository';
import { MockProfilesRepository, SupabaseProfilesRepository } from './ProfilesRepository';
import { MockReviewsRepository, SupabaseReviewsRepository } from './ReviewsRepository';
import { MockCatalogRepository, SupabaseCatalogRepository } from './CatalogRepository';
import type { ReviewsRepository } from './ReviewsRepository';
import type { CatalogRepository } from './CatalogRepository';
import type { ListingsRepository } from './ListingsRepository';
import type { RentalsRepository } from './RentalsRepository';
import type { MessagesRepository } from './MessagesRepository';
import type { ProfilesRepository } from './ProfilesRepository';

interface Repositories {
  listings: ListingsRepository;
  rentals: RentalsRepository;
  messages: MessagesRepository;
  profiles: ProfilesRepository;
  reviews: ReviewsRepository;
  catalog: CatalogRepository;
}

let repositories: Repositories | null = null;

export function getRepositories(): Repositories {
  if (!repositories) {
    if (isMockDataEnabled()) {
      const dummy = loadDummyData();
      const rentals = [...sampleRentals, ...dummy.rentals];
      repositories = {
        listings: new MockListingsRepository(),
        rentals: new MockRentalsRepository(rentals),
        messages: new MockMessagesRepository(
          rentals,
          [...sampleMessages, ...dummy.messages],
          dummy.archived,
        ),
        profiles: new MockProfilesRepository(),
        reviews: new MockReviewsRepository(),
        catalog: new MockCatalogRepository(),
      };
    } else {
      repositories = {
        listings: new SupabaseListingsRepository(),
        rentals: new SupabaseRentalsRepository(),
        messages: new SupabaseMessagesRepository(),
        profiles: new SupabaseProfilesRepository(),
        reviews: new SupabaseReviewsRepository(),
        catalog: new SupabaseCatalogRepository(),
      };
    }
  }
  return repositories;
}

export type {
  ListingsRepository,
  RentalsRepository,
  MessagesRepository,
  ProfilesRepository,
  ReviewsRepository,
  CatalogRepository,
};
