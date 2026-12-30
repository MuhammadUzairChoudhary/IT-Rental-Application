/** A rental's own heading: the back button, and the title under it (Figma "08 Final"). */
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { goBack, RoundButton } from '../market/ui';
import { font } from '../onboarding/ui';
import { createStyles } from '../../theme/scale';
import { ink } from './ui';

export function DetailHeader({ title }: { title: string }) {
  return (
    <View style={s.header}>
      <RoundButton small icon="chevronLeft" label="Back" onPress={() => (router.canGoBack() ? goBack() : router.replace('/rentals'))} />
      <Text style={s.title}>{title}</Text>
    </View>
  );
}

const s = createStyles({
  header: { alignItems: 'flex-start', gap: 16 },
  title: { fontFamily: font.bold, fontSize: 22, color: ink },
});
