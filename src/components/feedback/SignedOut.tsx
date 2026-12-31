import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../ui/Screen';
import { AppText } from '../ui/AppText';
import { AppButton } from '../ui/AppButton';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/spacing';
import { ROUTES } from '../../constants/routes';
import { z } from '../../theme/scale';

interface SignedOutProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  message: string;
}

/** What a tab shows before sign-in: centred, with one clear action. */
export function SignedOut({ icon, title, message }: SignedOutProps) {
  const { colors } = useTheme();
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: z(96) }}>
        <View style={{ width: '100%', maxWidth: z(360), alignItems: 'center' }}>
          <View
            style={{ width: z(72), height: z(72), borderRadius: z(36), backgroundColor: colors.accentSubtle, alignItems: 'center', justifyContent: 'center', marginBottom: z(spacing.lg) }}
          >
            <Ionicons name={icon} size={z(30)} color={colors.accent} />
          </View>
          <AppText variant="display" align="center">{title}</AppText>
          <AppText variant="secondary" color="textSecondary" align="center" style={{ marginTop: z(spacing.sm), marginBottom: z(spacing.xxl) }}>
            {message}
          </AppText>
          <AppButton title="Sign in" onPress={() => router.push(ROUTES.AUTH.SIGN_IN)} variant="primary" fullWidth />
        </View>
      </View>
    </Screen>
  );
}
