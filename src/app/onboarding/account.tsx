import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { OnboardingLayout, ob, styles } from '../../features/onboarding/ui';
import { markOnboardingSeen } from '../../features/onboarding/seen';
import { ROUTES } from '../../constants/routes';
import { z } from '../../theme/scale';

const CHOICES = [
  {
    icon: 'search' as const,
    title: 'Find equipment',
    body: 'Browse, rent and buy equipment from shops in Blue Area.',
  },
  {
    icon: 'storefront-outline' as const,
    title: 'List equipment',
    body: 'Tap + to list an item. You’ll verify your shop the first time.',
  },
];

export default function AccountIntroScreen() {
  return (
    <OnboardingLayout
      title="One account for renting and lending"
      subtitle="Explore equipment now. When you’re ready to rent or list an item, use the same phone number to sign in."
      action="Get started"
      onAction={() => {
        markOnboardingSeen();
        router.replace(ROUTES.TABS.DISCOVER);
      }}
      links={[{ label: 'Sign in', onPress: () => router.push('/onboarding/phone') }]}
    >
      <View style={{ gap: z(8) }}>
        {CHOICES.map((choice) => (
          <View key={choice.title} style={styles.card}>
            <Ionicons name={choice.icon} size={z(18)} color={ob.blue} />
            <Text style={[styles.cardTitle, { fontSize: z(13), lineHeight: z(18) }]}>{choice.title}</Text>
            <Text style={styles.cardBody}>{choice.body}</Text>
          </View>
        ))}
      </View>
    </OnboardingLayout>
  );
}
