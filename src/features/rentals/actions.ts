/** The things a renter can do from a rental, shared by the tab and the details screen. */
import { useState } from 'react';
import { Linking } from 'react-native';
import { router } from 'expo-router';
import { useToast } from '../../providers/ToastProvider';
import { ROUTES } from '../../constants/routes';
import type { Rental } from '../../types/rental';
import type { RenterSheet } from './RenterSheets';
import { notesOf } from './view';

export function useRentalActions() {
  const { showToast } = useToast();
  const [sheet, setSheet] = useState<RenterSheet | null>(null);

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
    askCancel: (rental: Rental) => setSheet({ kind: 'cancel', rental }),
    agreement: (rental: Rental) => setSheet({ kind: 'agreement', rental }),
    extend: (rental: Rental) =>
      notesOf(rental).extendDays
        ? showToast('You already asked for more days. Waiting for the shop.', 'info')
        : setSheet({ kind: 'extend', rental }),
    /** For <RenterSheets />. */
    sheets: { open: sheet, onClose: () => setSheet(null) },
  };
}
