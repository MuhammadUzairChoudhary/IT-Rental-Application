import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS, QUERY_CONFIG } from '../constants/api';
import { getRepositories } from '../repositories';
import type { ListingSearchInput } from '../types/search';
import type { AvailabilityStatus, ListingSaveInput } from '../types/listing';

export function useFeaturedListings() {
  return useQuery({
    queryKey: QUERY_KEYS.listings.featured(),
    queryFn: () => getRepositories().listings.getFeaturedListings(),
    staleTime: QUERY_CONFIG.defaultStaleTime,
    gcTime: QUERY_CONFIG.defaultGcTime,
    retry: QUERY_CONFIG.defaultRetryCount,
  });
}

export function useSearchListings(input: ListingSearchInput) {
  return useQuery({
    queryKey: QUERY_KEYS.listings.search(input as Record<string, unknown>),
    queryFn: () => getRepositories().listings.searchListings(input),
    staleTime: QUERY_CONFIG.defaultStaleTime,
    gcTime: QUERY_CONFIG.defaultGcTime,
    retry: QUERY_CONFIG.defaultRetryCount,
  });
}

export function useListing(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.listings.detail(id),
    queryFn: () => getRepositories().listings.getListingById(id),
    staleTime: QUERY_CONFIG.defaultStaleTime,
    gcTime: QUERY_CONFIG.defaultGcTime,
    retry: QUERY_CONFIG.defaultRetryCount,
    enabled: Boolean(id),
  });
}

export function useOwnerListings(ownerId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.listings.byOwner(ownerId),
    queryFn: () => getRepositories().listings.getListingsByOwner(ownerId),
    staleTime: QUERY_CONFIG.defaultStaleTime,
    gcTime: QUERY_CONFIG.defaultGcTime,
    enabled: Boolean(ownerId),
  });
}

export function useMyListings(ownerId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.listings.mine(ownerId),
    queryFn: () => getRepositories().listings.getOwnerListings(ownerId),
    staleTime: QUERY_CONFIG.defaultStaleTime,
    enabled: Boolean(ownerId),
  });
}

export function useCreateListing(ownerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ListingSaveInput) => getRepositories().listings.createListing(ownerId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.listings.all }),
  });
}

export function useUpdateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ListingSaveInput }) =>
      getRepositories().listings.updateListing(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.listings.all }),
  });
}

export function useSetListingAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, availability }: { id: string; availability: AvailabilityStatus }) =>
      getRepositories().listings.setListingAvailability(id, availability),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.listings.all }),
  });
}

export function useListingPhotos() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      listingId,
      add,
      remove,
      startOrder,
    }: {
      listingId: string;
      add: string[];
      remove: string[];
      startOrder: number;
    }) => {
      const repo = getRepositories().listings;
      let failed = 0;
      for (const imageId of remove) {
        try {
          await repo.removeListingImage(listingId, imageId);
        } catch {
          failed += 1;
        }
      }
      for (let i = 0; i < add.length; i += 1) {
        try {
          await repo.addListingImage(listingId, add[i]!, startOrder + i);
        } catch {
          failed += 1;
        }
      }
      return { failed };
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.listings.all }),
  });
}

export function useSavedListings(userId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.savedListings.all(userId),
    queryFn: () => getRepositories().listings.getSavedListings(userId),
    staleTime: QUERY_CONFIG.defaultStaleTime,
    gcTime: QUERY_CONFIG.defaultGcTime,
    enabled: Boolean(userId),
  });
}

export function useMapListings(input: ListingSearchInput) {
  return useQuery({
    queryKey: QUERY_KEYS.listings.search({ ...input, map: true } as Record<string, unknown>),
    queryFn: () => getRepositories().listings.getMapListings(input),
    staleTime: QUERY_CONFIG.defaultStaleTime,
    gcTime: QUERY_CONFIG.defaultGcTime,
    enabled: Boolean(input.query || input.activity || input.categoryId),
  });
}

export function useSetSaved(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ listingId, saved }: { listingId: string; saved: boolean }) =>
      getRepositories().listings.setSaved(userId, listingId, saved),
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.savedListings.all(userId) }),
  });
}
