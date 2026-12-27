import React from 'react';
import { View } from 'react-native';
import { AppText } from '../ui/AppText';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/spacing';
import type { RentalStatus } from '../../types/rental';
import { z } from '../../theme/scale';

const STEPS = ['Requested', 'Confirmed', 'With renter', 'Returned'];

/** How far along a rental is (1-4), and what happens next in plain words. */
export function rentalProgress(status: RentalStatus): { step: number; next: string } {
  switch (status) {
    case 'request_sent':
      return { step: 1, next: 'Waiting for the shop to accept.' };
    case 'confirmed':
      return { step: 2, next: 'Accepted. Pick it up at the shop and bring your ID.' };
    case 'picked_up':
    case 'active':
      return { step: 3, next: 'Return it to the shop by the last day.' };
    case 'overdue':
      return { step: 3, next: 'Overdue. Please return it to the shop now.' };
    case 'returned':
      return { step: 4, next: 'The shop is checking the item.' };
    case 'checked':
      return { step: 4, next: 'Checked. Your deposit is about to be returned.' };
    case 'completed':
      return { step: 4, next: 'Finished. Your deposit has been returned.' };
    case 'converted_to_purchase':
      return { step: 4, next: 'You bought this item.' };
    case 'cancelled':
      return { step: 0, next: 'This rental was cancelled.' };
  }
}

export function RentalProgress({ status }: { status: RentalStatus }) {
  const { colors } = useTheme();
  const { step, next } = rentalProgress(status);

  return (
    <View style={{ gap: z(spacing.sm) }} accessibilityLabel={next}>
      {step > 0 ? (
        <View style={{ flexDirection: 'row', gap: z(spacing.xs) }}>
          {STEPS.map((label, i) => (
            <View key={label} style={{ flex: 1, gap: z(spacing.xs) }}>
              <View
                style={{
                  height: z(6),
                  borderRadius: z(3),
                  backgroundColor: i < step ? colors.primary : colors.border,
                }}
              />
              <AppText variant="bodySmall" color={i < step ? 'textPrimary' : 'textTertiary'}>
                {label}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
      <AppText variant="bodyMedium" color="textSecondary">
        {next}
      </AppText>
    </View>
  );
}
