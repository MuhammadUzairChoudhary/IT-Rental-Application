import React from 'react';
import { View, TextInput, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { typography } from '../../theme/typography';
import { spacing, radius } from '../../theme/spacing';
import { AppText } from './AppText';
import { Icon } from '../../features/market/Icon';
import { z, zs } from '../../theme/scale';

interface DateRangeSelectorProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  testID?: string;
}

export function DateRangeSelector({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  testID,
}: DateRangeSelectorProps) {
  const { colors } = useTheme();

  const inputStyle: ViewStyle = {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: z(radius.input),
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: z(spacing.md),
    height: z(44),
    color: colors.textPrimary,
    ...zs(typography.secondary),
  };

  return (
    <View style={{ gap: z(spacing.sm) }} testID={testID}>
      <AppText variant="caption" color="textSecondary">
        Rental Dates
      </AppText>
      <View style={{ flexDirection: 'row', gap: z(spacing.md), alignItems: 'center' }}>
        <View style={{ flex: 1, gap: z(spacing.xs) }}>
          <AppText variant="caption" color="textSecondary">
            Pickup
          </AppText>
          <TextInput
            style={inputStyle}
            value={startDate}
            onChangeText={onStartDateChange}
            placeholder="Aug 15"
            placeholderTextColor={colors.textDisabled}
            accessibilityLabel="Rental start date"
          />
        </View>
        <Icon name="arrowRight" box={16} color={colors.textSecondary} />
        <View style={{ flex: 1, gap: z(spacing.xs) }}>
          <AppText variant="caption" color="textSecondary">
            Return
          </AppText>
          <TextInput
            style={inputStyle}
            value={endDate}
            onChangeText={onEndDateChange}
            placeholder="Aug 18"
            placeholderTextColor={colors.textDisabled}
            accessibilityLabel="Rental end date"
          />
        </View>
      </View>
    </View>
  );
}
