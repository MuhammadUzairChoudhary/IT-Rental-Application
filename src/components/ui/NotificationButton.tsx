import React from 'react';
import { View } from 'react-native';
import { Tap as TouchableOpacity } from '../motion';
import { useTheme } from '../../theme/ThemeContext';
import { colors as staticColors } from '../../theme/colors';
import { AppIcon } from './Icons';
import { useToast } from '../../providers/ToastProvider';
import { z } from '../../theme/scale';

/** Matches the dashboard notification-bell red dot. */
const NOTIFICATION_RED = staticColors.error;

interface NotificationButtonProps {
  /** Override the default placeholder toast. */
  onPress?: () => void;
  testID?: string;
}

/**
 * Shared notification bell, matching the dashboard's header bell: 40×40
 * neutral surface, 1px hairline border, red indicator dot. Until a
 * notifications screen exists it shows an honest placeholder toast.
 */
export function NotificationButton({ onPress, testID }: NotificationButtonProps) {
  const { colors } = useTheme();
  const { showToast } = useToast();

  const handlePress = () => {
    if (onPress) {
      onPress();
      return;
    }
    showToast('Notifications are coming in the full release', 'info');
  };

  return (
    <TouchableOpacity feel="icon"
      onPress={handlePress}
      style={{
        width: z(40),
        height: z(40),
        borderRadius: z(10),
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surfaceRaised,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      accessibilityRole="button"
      accessibilityLabel="Notifications"
      testID={testID}
    >
      <AppIcon name="notification" size={16} color={colors.textPrimary} />
      {/* Red dot */}
      <View
        style={{
          position: 'absolute',
          width: z(8),
          height: z(8),
          borderRadius: z(9999),
          backgroundColor: NOTIFICATION_RED,
          borderWidth: 1,
          borderColor: colors.surfaceRaised,
          right: z(9),
          top: z(9),
        }}
      />
    </TouchableOpacity>
  );
}
