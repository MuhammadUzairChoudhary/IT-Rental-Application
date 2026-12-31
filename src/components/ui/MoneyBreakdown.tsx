import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { colors } from '../../theme/colors';
import { formatMoney } from '../../utils/money';
import { createStyles } from '../../theme/scale';

interface MoneyBreakdownProps {
  rentTotal: number;
  rentLabel?: string;
  depositAmount: number;
  damageFee?: number | null;
  totalDue: number;
  totalLabel?: string;
  style?: ViewStyle;
  testID?: string;
}

/**
 * Shared PKR money breakdown in fixed order:
 * 1. Rent total
 * 2. Refundable deposit (labeled "refundable")
 * 3. Damage fee (labeled "only if damaged")
 * 4. Total due
 */
export function MoneyBreakdown({
  rentTotal,
  rentLabel = 'Rent total',
  depositAmount,
  damageFee = 0,
  totalDue,
  totalLabel = 'Total due',
  style,
  testID,
}: MoneyBreakdownProps) {
  return (
    <View style={[s.box, style]} testID={testID}>
      <View style={s.row}>
        <AppText variant="secondary" color="textSecondary" style={{ flex: 1 }} numberOfLines={1}>
          {rentLabel}
        </AppText>
        <AppText variant="secondary" color="textPrimary" mono numberOfLines={1}>
          {formatMoney(rentTotal)}
        </AppText>
      </View>
      <View style={s.row}>
        <AppText variant="secondary" color="textSecondary" style={{ flex: 1 }} numberOfLines={1}>
          Refundable deposit
        </AppText>
        <AppText variant="secondary" color="textPrimary" mono numberOfLines={1}>
          {formatMoney(depositAmount)}
        </AppText>
      </View>
      <View style={s.row}>
        <AppText variant="secondary" color="textSecondary" style={{ flex: 1 }} numberOfLines={1}>
          Damage fee (if damaged)
        </AppText>
        <AppText variant="secondary" color="textPrimary" mono numberOfLines={1}>
          {damageFee ? formatMoney(damageFee) : formatMoney(0)}
        </AppText>
      </View>
      <View style={s.divider} />
      <View style={s.row}>
        <AppText variant="bodyStrong" color="textPrimary" style={{ flex: 1 }} numberOfLines={1}>
          {totalLabel}
        </AppText>
        <AppText variant="bodyStrong" color="textPrimary" mono numberOfLines={1}>
          {formatMoney(totalDue)}
        </AppText>
      </View>
    </View>
  );
}

const s = createStyles({
  box: {
    gap: 10,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 2,
  },
});
