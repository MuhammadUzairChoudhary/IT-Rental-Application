import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Tap as Pressable } from '../../components/motion';
import { Card, Page, slate, Tag } from '../../features/account/ui';
import { paymentsOf, totalOf, type PaymentStatus, type PaymentTab } from '../../features/account/payments';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { Icon } from '../../features/market/Icon';
import { rs } from '../../features/market/ui';
import { font } from '../../features/onboarding/ui';
import { Segmented } from '../../features/profile/Segmented';
import { ink } from '../../features/rentals/ui';
import { useUserRentals } from '../../hooks/useRentals';
import { ROUTES } from '../../constants/routes';
import { createStyles } from '../../theme/scale';
import { colors } from '../../theme/colors';

const TABS: { key: PaymentTab; label: string }[] = [
  { key: 'receivables', label: 'Receivables' },
  { key: 'payables', label: 'Payables' },
  { key: 'completed', label: 'Completed' },
];

const TOTALS: Record<PaymentTab, string> = {
  receivables: 'Total Receivables',
  payables: 'Total Payables',
  completed: 'Total completed',
};

const green = { color: colors.success, background: colors.successSubtle };
const orange = { color: colors.warning, background: colors.warningSubtle };
const grey = { color: colors.textSecondary, background: colors.surfaceSunken };
const STATUS: Record<PaymentStatus, { color: string; background: string }> = {
  'Deposit back': orange,
  'To pay': orange,
  Pending: grey,
  Paid: grey,
  Refunded: green,
  Received: green,
};

export default function PaymentsScreen() {
  const { user, isAuthenticated } = useAuthContext();
  const userId = isAuthenticated ? (user?.id ?? '') : '';
  const { data: rentals } = useUserRentals(userId);
  const [tab, setTab] = useState<PaymentTab>('receivables');
  const entries = paymentsOf(rentals ?? [], userId)[tab];

  return (
    <Page title="Deposits & payments">
      <Segmented bordered options={TABS} value={tab} onChange={setTab} />
      <View style={s.summary}>
        <Text style={s.summaryLabel}>{TOTALS[tab]}</Text>
        <Text style={s.total}>{rs(totalOf(entries))}</Text>
      </View>
      {entries.length === 0 ? (
        <Text style={s.empty}>Nothing here yet.</Text>
      ) : (
        <Card>
          {entries.map((entry) => (
            <Pressable
              key={entry.key}
              feel="row"
              style={s.row}
              onPress={() => router.push(ROUTES.RENTAL(entry.rentalId))}
              accessibilityRole="button"
              accessibilityLabel={`${entry.title}, ${rs(entry.amount)}, ${entry.status}`}
            >
              <View style={s.words}>
                <Text style={s.title} numberOfLines={1}>{entry.title}</Text>
                <Text style={s.note} numberOfLines={1}>{entry.note}</Text>
              </View>
              <View style={s.money}>
                <Text style={s.amount}>{rs(entry.amount)}</Text>
                <Tag label={entry.status} {...STATUS[entry.status]} />
              </View>
              <Icon name="chevronRight" box={14} color={ink} />
            </Pressable>
          ))}
        </Card>
      )}
    </Page>
  );
}

const s = createStyles({
  summary: { paddingHorizontal: 16, paddingVertical: 14, gap: 3, borderRadius: 16, backgroundColor: colors.accentSubtle },
  summaryLabel: { fontFamily: font.medium, fontSize: 12, color: slate },
  total: { fontFamily: font.bold, fontSize: 22, color: ink },
  empty: { fontFamily: font.regular, fontSize: 13, color: slate, textAlign: 'center', paddingVertical: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  words: { flex: 1, minWidth: 0, gap: 3 },
  title: { fontFamily: font.semiBold, fontSize: 14, color: ink },
  note: { fontFamily: font.regular, fontSize: 12, color: slate },
  money: { alignItems: 'flex-end', gap: 4 },
  amount: { fontFamily: font.bold, fontSize: 14, color: ink },
});
