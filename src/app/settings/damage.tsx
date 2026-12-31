import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { BarButton, Card, Page, slate, Tag } from '../../features/account/ui';
import { font } from '../../features/onboarding/ui';
import { ink } from '../../features/rentals/ui';
import { ROUTES } from '../../constants/routes';
import { createStyles } from '../../theme/scale';
import { colors } from '../../theme/colors';

const RULES = [
  { title: 'Normal wear & tear', tag: 'Covered', color: colors.success, background: colors.successSubtle, text: 'Light surface scuffs, dust, or expected battery drain from normal use never incur a fee.' },
  { title: 'Condition check at handoff', tag: 'Required', color: colors.accent, background: colors.accentSubtle, text: 'Inspect the gear together at pickup and return. Log any existing marks in chat before leaving.' },
  { title: 'Accidental damage', tag: 'Agreed fee', color: colors.warning, background: colors.warningSubtle, text: 'If new damage occurs, the shop logs a reason and applies the repair or fixed fee shown in your agreement.' },
];

export default function DamageScreen() {
  return (
    <Page
      title="Damage & protection"
      subtitle="Clear rules for normal wear vs. accidental damage."
      bar={<BarButton kind="outline" title="Report a problem" onPress={() => router.push(ROUTES.SETTINGS.REPORT)} />}
    >
      <Card flat>
        {RULES.map((rule) => (
          <View key={rule.title} style={s.rule}>
            <View style={s.head}>
              <Text style={s.title}>{rule.title}</Text>
              <Tag label={rule.tag} color={rule.color} background={rule.background} />
            </View>
            <Text style={s.text}>{rule.text}</Text>
          </View>
        ))}
      </Card>
    </Page>
  );
}

const s = createStyles({
  rule: { padding: 14, gap: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontFamily: font.semiBold, fontSize: 15, color: ink },
  text: { fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: slate },
});
