import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { OnboardingLayout, font, ob } from '../../features/onboarding/ui';
import { markOnboardingSeen } from '../../features/onboarding/seen';
import { ROUTES } from '../../constants/routes';
import { createStyles, z } from '../../theme/scale';

export default function SignedInScreen() {
  return (
    <OnboardingLayout
      title="You’re signed in"
      action="Continue"
      onAction={() => {
        markOnboardingSeen();
        router.replace(ROUTES.TABS.DISCOVER);
      }}
    >
      <View style={local.card}>
        <View style={local.tile}>
          <Ionicons name="checkmark" size={z(24)} color={ob.blue} />
        </View>
        <Text style={local.title}>Your account is ready</Text>
        <Text style={local.body}>
          You can rent or lend with this account. If you started an action before signing in, you’ll
          pick up where you left off.
        </Text>
      </View>
    </OnboardingLayout>
  );
}

const local = createStyles({
  card: { backgroundColor: ob.soft, borderRadius: 16, padding: 24, gap: 16 },
  tile: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: ob.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: font.bold, fontSize: 20, lineHeight: 28, color: ob.text },
  body: { fontFamily: font.regular, fontSize: 14, lineHeight: 22, color: ob.secondary },
});
