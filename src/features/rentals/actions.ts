/** The things a renter can do from a rental, shared by the tab and the details screen. */
import { useState } from 'react';
import { Linking } from 'react-native';
import { router } from 'expo-router';
import { useUpdateRental } from '../../hooks/useRentals';
import { useToast } from '../../providers/ToastProvider';
import { ROUTES } from '../../constants/routes';
import type { Rental } from '../../types/rental';

export function useRentalActions() {
  const update = useUpdateRental();
  const { showToast } = useToast();
  const [cancelling, setCancelling] = useState<Rental | null>(null);

  return {
    open: (rental: Rental) => router.push(ROUTES.RENTAL(rental.id)),
    chat: (rental: Rental) => router.push(ROUTES.CHAT(rental.id)),
    listing: (rental: Rental) => router.push(ROUTES.LISTING(rental.listingId)),
    browse: () => router.push('/browse'),
    /** For the steps the app cannot do yet. */
    soon: (what: string) => showToast(`${what} isn't available in the app yet. Ask the shop.`, 'info'),
    directions: (rental: Rental) => {
      const place = [rental.owner?.fullName, rental.listing?.pickupArea].filter(Boolean).join(', ');
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`).catch(() =>
        showToast('Could not open maps', 'error'),
      );
    },
    askCancel: (rental: Rental) => setCancelling(rental),
    dialog: {
      visible: cancelling !== null,
      title: 'Cancel this rental?',
      message: 'The shop will see it as cancelled. You would need to send a new request.',
      confirmLabel: 'Cancel rental',
      cancelLabel: 'Keep it',
      destructive: true,
      onCancel: () => setCancelling(null),
      onConfirm: () => {
        const rental = cancelling;
        setCancelling(null);
        if (!rental) return;
        update.mutate(
          { id: rental.id, input: { status: 'cancelled' } },
          {
            onSuccess: () => showToast('Rental cancelled', 'success'),
            onError: (error) => showToast(error instanceof Error ? error.message : 'Could not cancel', 'error'),
          },
        );
      },
    },
  };
}
