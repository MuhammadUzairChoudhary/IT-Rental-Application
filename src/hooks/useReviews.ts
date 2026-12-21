import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS, QUERY_CONFIG } from '../constants/api';
import { getRepositories } from '../repositories';

export function useUserReviews(userId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.reviews.forUser(userId),
    queryFn: () => getRepositories().reviews.getReviewsForUser(userId),
    staleTime: QUERY_CONFIG.defaultStaleTime,
    gcTime: QUERY_CONFIG.defaultGcTime,
    enabled: Boolean(userId),
  });
}
