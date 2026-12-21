import type { Review } from '../types/review';
import { mockProfiles, mockReviews } from '../mocks/data';
import { camelizeKeys } from '../utils/camelize';
import { db, toProfile, unwrap } from './supabase/shared';

export interface ReviewsRepository {
  /** Reviews written about this member, newest first, with the reviewer attached. */
  getReviewsForUser(userId: string): Promise<Review[]>;
}

export class MockReviewsRepository implements ReviewsRepository {
  async getReviewsForUser(userId: string): Promise<Review[]> {
    return mockReviews
      .filter((r) => r.reviewedUserId === userId)
      .map((r) => ({ ...r, reviewer: mockProfiles.find((p) => p.id === r.reviewerId) }));
  }
}

export class SupabaseReviewsRepository implements ReviewsRepository {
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
