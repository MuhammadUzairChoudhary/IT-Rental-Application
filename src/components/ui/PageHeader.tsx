/** Back button and title, the same at the top of every page that has them. */
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { goBack, RoundButton } from '../../features/market/ui';
import { font } from '../../features/onboarding/ui';
import { ink } from '../../features/rentals/ui';
import { createStyles } from '../../theme/scale';

export function PageHeader({ title, fallback = '/account' }: { title: string; fallback?: '/account' | '/discover' | '/rentals' }) {
  return (
    <View style={s.header}>
      <RoundButton icon="chevronLeft" label="Back" onPress={() => (router.canGoBack() ? goBack() : router.replace(fallback))} />
      <Text style={s.title} numberOfLines={1}>{title}</Text>
    </View>
  );
}

const s = createStyles({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 12, paddingBottom: 12 },
  title: { flex: 1, fontFamily: font.bold, fontSize: 24, color: ink },
});
