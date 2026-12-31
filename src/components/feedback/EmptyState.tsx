import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/spacing';
import { AppText } from '../ui/AppText';
import { AppButton } from '../ui/AppButton';
import { z } from '../../theme/scale';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  testID?: string;
}

export function EmptyState({
  icon = 'search-outline',
  title,
  description,
  actionLabel,
  onAction,
  testID,
}: EmptyStateProps) {
  const { colors } = useTheme();

  const containerStyle: ViewStyle = {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: z(spacing.xxxl),
    gap: z(spacing.md),
  };

  return (
    <View style={containerStyle} testID={testID}>
      <Ionicons name={icon} size={z(48)} color={colors.textSecondary} />
      <AppText variant="heading" color="textPrimary" align="center">
        {title}
      </AppText>
      {description && (
        <AppText variant="secondary" color="textSecondary" align="center">
          {description}
        </AppText>
      )}
      {actionLabel && onAction && (
        <AppButton title={actionLabel} onPress={onAction} variant="secondary" size="large" />
      )}
    </View>
  );
}
