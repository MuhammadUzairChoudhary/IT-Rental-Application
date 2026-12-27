import React from 'react';
import { Text, View } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { OnboardingLayout, font, ob } from '../../features/onboarding/ui';
import { createStyles, z } from '../../theme/scale';

function Row({ label, selected }: { label: string; selected?: boolean }) {
  return (
    <Pressable feel="card"
      accessibilityRole="radio"
      accessibilityState={{ selected: !!selected, disabled: !selected }}
      disabled={!selected}
      style={[local.row, selected && local.selected]}
    >
      <Text style={[local.rowText, selected && local.selectedText]}>{label}</Text>
      <Ionicons name="chevron-forward" size={z(16)} color={selected ? ob.blue : ob.text} />
    </Pressable>
  );
}

export default function LanguageScreen() {
  return (
    <OnboardingLayout
      title="Choose your language"
      subtitle="You can change this later in Account."
      action="Continue"
      onAction={() => router.push('/onboarding/rent')}
    >
      <View style={local.list}>
        <Text style={local.heading}>App language</Text>
        <Row label="English" selected />
        <Row label="Urdu · Coming soon" />
      </View>
    </OnboardingLayout>
  );
}

const local = createStyles({
  list: { gap: 16 },
  heading: { fontFamily: font.bold, fontSize: 16, lineHeight: 22, color: ob.text },
  row: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ob.border,
    backgroundColor: ob.field,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selected: { backgroundColor: ob.soft, borderColor: ob.blue },
  rowText: { fontFamily: font.regular, fontSize: 13, color: ob.text },
  selectedText: { fontFamily: font.semiBold, color: ob.blue },
});
