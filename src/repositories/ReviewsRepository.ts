import type { CreateReviewInput, Review } from '../types/review';
import { generateId } from '../utils/format';
import { mockProfiles, mockReviews } from '../mocks/data';
import { camelizeKeys } from '../utils/camelize';
import { db, toProfile, unwrap } from './supabase/shared';

export interface ReviewsRepository {
  /** Reviews written about this member, newest first, with the reviewer attached. */
  getReviewsForUser(userId: string): Promise<Review[]>;
  /** One review per rental and writer. */
  createReview(input: CreateReviewInput & { reviewerId: string }): Promise<void>;
}

export class MockReviewsRepository implements ReviewsRepository {
  async createReview(input: CreateReviewInput & { reviewerId: string }): Promise<void> {
    if (mockReviews.some((r) => r.rentalId === input.rentalId && r.reviewerId === input.reviewerId)) {
      throw new Error('You have already reviewed this rental');
    }
    const now = new Date().toISOString();
    mockReviews.unshift({ ...input, id: `review-${generateId()}`, feedback: input.feedback ?? null, createdAt: now, updatedAt: now });
  }

  async getReviewsForUser(userId: string): Promise<Review[]> {
    return mockReviews
      .filter((r) => r.reviewedUserId === userId)
      .map((r) => ({ ...r, reviewer: mockProfiles.find((p) => p.id === r.reviewerId) }));
  }
}

export class SupabaseReviewsRepository implements ReviewsRepository {
  async createReview(input: CreateReviewInput & { reviewerId: string }): Promise<void> {
    const { error } = await db().from('reviews').insert({
      rental_id: input.rentalId,
      reviewer_id: input.reviewerId,
      reviewed_user_id: input.reviewedUserId,
      listing_id: input.listingId,
      rating: input.rating,
      feedback: input.feedback ?? null,
    });
    if (!error) return;
    if (error.code === '23505') throw new Error('You have already reviewed this rental');
    if (error.code === '42501') throw new Error('This can be rated only after the shop marks the rental complete');
    throw new Error(error.message);
  }

  async getReviewsForUser(userId: string): Promise<Review[]> {
    const rows = unwrap(
      await db()
        .from('reviews')
        .select('*, reviewer:profiles!reviews_reviewer_id_fkey(*)')
        .eq('reviewed_user_id', userId)
        .order('created_at', { ascending: false }),
    ) as { reviewer: unknown }[] | null;
    return (rows ?? []).map((row) => ({
      ...camelizeKeys<Review>(row),
      reviewer: row.reviewer ? toProfile(row.reviewer) : undefined,
    }));
  }
}
