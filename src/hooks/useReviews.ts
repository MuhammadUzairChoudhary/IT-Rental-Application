import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS, QUERY_CONFIG } from '../constants/api';
import { getRepositories } from '../repositories';
import type { CreateReviewInput } from '../types/review';

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateReviewInput & { reviewerId: string }) =>
      getRepositories().reviews.createReview(input),
    onSuccess: (_, input) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reviews.forUser(input.reviewedUserId) });
    },
  });
}

export function useUserReviews(userId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.reviews.forUser(userId),
    queryFn: () => getRepositories().reviews.getReviewsForUser(userId),
    staleTime: QUERY_CONFIG.defaultStaleTime,
    gcTime: QUERY_CONFIG.defaultGcTime,
    enabled: Boolean(userId),
  });
}
