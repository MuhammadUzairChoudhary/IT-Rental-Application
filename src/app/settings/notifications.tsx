import React from 'react';
import { Text, View } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { Card, Page, Section, slate } from '../../features/account/ui';
import { font } from '../../features/onboarding/ui';
import { ink } from '../../features/rentals/ui';
import { useNotificationStore, type NotificationKind } from '../../stores/useNotificationStore';
import { createStyles } from '../../theme/scale';
import { colors } from '../../theme/colors';

const SECTIONS: { title: string; rows: [NotificationKind, string, string][] }[] = [
  {
    title: 'Rental & order updates',
    rows: [
      ['bookings', 'Booking & rental request updates', 'Approvals, handoffs, and return reminders'],
      ['messages', 'Messages & offers', 'New chat messages and counter-offers'],
      ['deposits', 'Deposits & settlements', 'Recorded deposits, refunds, and settlements'],
    ],
  },
  {
    title: 'Alerts & promotions',
    rows: [
      ['priceDrops', 'Saved item price drops', 'Notify when saved gear lowers its rate'],
      ['tips', 'Tips & new arrivals', 'Weekly curated gear in Islamabad'],
    ],
  },
];

export default function NotificationSettingsScreen() {
  const on = useNotificationStore((s) => s.on);
  const toggle = useNotificationStore((s) => s.toggle);
  return (
    <Page title="Notifications">
      {SECTIONS.map((section) => (
        <Section key={section.title} title={section.title}>
          <Card>
            {section.rows.map(([kind, title, note]) => (
              <Pressable
                key={kind}
                feel="row"
                style={s.row}
                onPress={() => toggle(kind)}
                accessibilityRole="switch"
                accessibilityLabel={title}
                accessibilityState={{ checked: on[kind] }}
              >
                <View style={s.words}>
                  <Text style={s.title}>{title}</Text>
                  <Text style={s.note}>{note}</Text>
                </View>
                <View style={[s.track, on[kind] && s.trackOn]}>
                  <View style={s.knob} />
                </View>
              </Pressable>
            ))}
          </Card>
        </Section>
      ))}
    </Page>
  );
}

const s = createStyles({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  words: { flex: 1, gap: 3 },
  title: { fontFamily: font.semiBold, fontSize: 15, color: ink },
  note: { fontFamily: font.regular, fontSize: 12, color: slate },
  track: { width: 46, height: 26, borderRadius: 13, padding: 3, alignItems: 'flex-start', backgroundColor: '#CBD5E1' },
  trackOn: { alignItems: 'flex-end', backgroundColor: colors.accent },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.surface },
});
