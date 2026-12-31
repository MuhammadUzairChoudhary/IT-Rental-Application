import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Tap as Pressable } from '../../components/motion';
import { BarButton, Card, Page, slate } from '../../features/account/ui';
import { Icon } from '../../features/market/Icon';
import { font } from '../../features/onboarding/ui';
import { ink } from '../../features/rentals/ui';
import { useToast } from '../../providers/ToastProvider';
import { createStyles } from '../../theme/scale';
import { colors } from '../../theme/colors';

const LANGUAGES = [
  { key: 'en', name: 'English', region: 'English (United States)' },
  { key: 'ur', name: 'اردو', region: 'Urdu (Pakistan)' },
] as const;

export default function LanguageScreen() {
  const { showToast } = useToast();
  const [picked, setPicked] = useState<'en' | 'ur'>('en');

  // The app has no Urdu text yet, so choosing it says so instead of pretending.
  const update = () => {
    if (picked === 'ur') showToast('Urdu is coming in the full release', 'info');
    else router.back();
  };

  return (
    <Page title="Language" subtitle="Prices and dates stay localized." bar={<BarButton title="Update language" onPress={update} />}>
      <Card>
        {LANGUAGES.map((language) => {
          const on = language.key === picked;
          return (
            <Pressable
              key={language.key}
              feel="row"
              style={s.row}
              onPress={() => setPicked(language.key)}
              accessibilityRole="radio"
              accessibilityLabel={language.region}
              accessibilityState={{ checked: on }}
            >
              <View style={s.words}>
                <Text style={[s.name, on && { color: colors.accent }]}>{language.name}</Text>
                <Text style={s.region}>{language.region}</Text>
              </View>
              {on ? <Icon name="check" box={16} color={ink} /> : null}
            </Pressable>
          );
        })}
      </Card>
    </Page>
  );
}

const s = createStyles({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  words: { flex: 1, gap: 2, alignItems: 'flex-start' },
  name: { fontFamily: font.semiBold, fontSize: 15, color: ink },
  region: { fontFamily: font.regular, fontSize: 12, color: slate },
});
