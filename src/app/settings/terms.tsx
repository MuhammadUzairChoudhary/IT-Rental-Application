import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { BarButton, Card, Page, slate } from '../../features/account/ui';
import { font } from '../../features/onboarding/ui';
import { ink } from '../../features/rentals/ui';
import { ROUTES } from '../../constants/routes';
import { createStyles } from '../../theme/scale';

const TERMS = [
  ['Marketplace terms', 'Rent IT connects renters and local shops. Rental agreements, cash or bank settlements, and handoffs take place directly between parties.'],
  ['Identity & verification', 'Phone numbers and shop verification checks are used strictly for trust, safety, and dispute support.'],
  ['Data & privacy', 'Your messages, rental records, and saved items are encrypted and never sold to third parties.'],
];

export default function TermsScreen() {
  return (
    <Page
      title="Terms & privacy"
      subtitle="How Rent IT operates and protects your account data."
      bar={<BarButton kind="outline" title="Back to help" onPress={() => (router.canGoBack() ? router.back() : router.replace(ROUTES.SETTINGS.HELP))} />}
    >
      <Card flat>
        {TERMS.map(([title, text]) => (
          <View key={title} style={s.term}>
            <Text style={s.title}>{title}</Text>
            <Text style={s.text}>{text}</Text>
          </View>
        ))}
      </Card>
    </Page>
  );
}

const s = createStyles({
  term: { padding: 14, gap: 4 },
  title: { fontFamily: font.semiBold, fontSize: 15, color: ink },
  text: { fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: slate },
});
