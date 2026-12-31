import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/spacing';
import { AppText } from '../ui/AppText';
import { AppButton } from '../ui/AppButton';
import { z } from '../../theme/scale';

interface ErrorStateProps {
  title?: string;
  message?: string;
  offline?: boolean;
  onRetry?: () => void;
  testID?: string;
}

export function ErrorState({
  offline = false,
  title = offline ? "You're offline" : "We couldn't load this content",
  message = offline
    ? 'Connect to Wi-Fi or mobile data, then tap Retry.'
    : 'Something went wrong loading this screen. Check your connection and try again.',
  onRetry,
  testID,
}: ErrorStateProps) {
  const { colors } = useTheme();

  const containerStyle: ViewStyle = {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: z(spacing.xxl),
    paddingVertical: z(spacing.xxl),
    gap: z(spacing.md),
  };

  return (
    <View style={containerStyle} testID={testID} accessibilityRole="alert">
      <Ionicons
        name={offline ? 'cloud-offline-outline' : 'alert-circle-outline'}
        size={z(48)}
        color={offline ? colors.warning : colors.error}
      />
      <AppText variant="heading" color={offline ? 'textPrimary' : 'error'} align="center">
        {title}
      </AppText>
      <AppText variant="secondary" color="textSecondary" align="center">
        {message}
      </AppText>
      {onRetry && <AppButton title="Retry" onPress={onRetry} variant="secondary" size="large" />}
    </View>
  );
}
