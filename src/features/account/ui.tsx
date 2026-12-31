/** Pieces shared by the account and help screens (Figma "06 · Account and help"). */
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Tap as Pressable } from '../../components/motion';
import { Screen } from '../../components/ui/Screen';
import { useEdges } from '../../theme/edges';
import { goBack, page, RoundButton } from '../market/ui';
import { Icon, type IconName } from '../market/Icon';
import { font } from '../onboarding/ui';
import { ink } from '../rentals/ui';
import { createStyles, z } from '../../theme/scale';
import { fill, glass, shadows } from '../../theme/figma';
import { colors } from '../../theme/colors';

export const slate = colors.textSecondary;

/** Back button, title and the line under it; the page below; a bar at the bottom if any. */
export function Page({
  title,
  subtitle,
  aside,
  tight,
  bar,
  children,
}: {
  title: string;
  subtitle?: string;
  /** Said at the right of the title, e.g. a count. */
  aside?: string;
  /** No space between the back button and the title. */
  tight?: boolean;
  bar?: React.ReactNode;
  children: React.ReactNode;
}) {
  const edges = useEdges();
  return (
    <Screen padded={false} style={{ backgroundColor: page, paddingBottom: 0 }}>
      <View style={s.frame}>
        <View style={s.topBar}>
          <RoundButton small icon="chevronLeft" label="Back" onPress={() => (router.canGoBack() ? goBack() : router.replace('/account'))} />
        </View>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: bar ? z(16) : edges.bottom }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[s.heading, !tight && { marginTop: z(16) }]}>
            <View style={s.titleRow}>
              <Text style={s.title}>{title}</Text>
              {aside ? <Text style={s.aside}>{aside}</Text> : null}
            </View>
            {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
          </View>
          <View style={s.body}>{children}</View>
        </ScrollView>
      </View>
      {bar ? <View style={[s.bar, { paddingBottom: edges.bottom }]}>{bar}</View> : null}
    </Screen>
  );
}

export function BarButton({ title, onPress, kind = 'primary', disabled }: { title: string; onPress: () => void; kind?: 'primary' | 'outline' | 'quiet'; disabled?: boolean }) {
  return (
    <Pressable
      style={[s.button, s[kind], disabled && { opacity: 0.5 }]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <Text style={[s.buttonText, kind === 'primary' && { color: colors.surface }, kind === 'outline' && { color: colors.accent }, kind === 'quiet' && { fontFamily: font.medium }]}>
        {title}
      </Text>
    </Pressable>
  );
}

/** A white card whose rows are separated by hairlines. */
export function Card({ children, flat }: { children: React.ReactNode; flat?: boolean }) {
  const rows = React.Children.toArray(children);
  return (
    <View style={[s.card, !flat && s.cardEdge]}>
      {rows.map((row, i) => (
        <React.Fragment key={i}>
          {i > 0 ? <View style={[s.divider, flat && { backgroundColor: colors.divider }]} /> : null}
          {row}
        </React.Fragment>
      ))}
    </View>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: z(8) }}>
      <Text style={s.section}>{title}</Text>
      {children}
    </View>
  );
}

export function LinkRow({ icon, title, note, onPress }: { icon: IconName; title: string; note: string; onPress: () => void }) {
  return (
    <Pressable feel="row" style={s.link} onPress={onPress} accessibilityRole="button" accessibilityLabel={title}>
      <View style={s.tile}>
        <Icon name={icon} box={16} color={ink} />
      </View>
      <View style={s.words}>
        <Text style={s.linkTitle} numberOfLines={1}>{title}</Text>
        <Text style={s.linkNote} numberOfLines={1}>{note}</Text>
      </View>
      <Icon name="chevronRight" box={14} color={ink} />
    </Pressable>
  );
}

/** The numbered steps of a guide. */
export function Steps({ steps }: { steps: [title: string, text: string][] }) {
  return (
    <Card flat>
      {steps.map(([title, text], i) => (
        <View key={title} style={s.step}>
          <View style={s.number}>
            <Text style={s.numberText}>{`0${i + 1}`}</Text>
          </View>
          <View style={{ flex: 1, gap: z(4) }}>
            <Text style={s.stepTitle}>{title}</Text>
            <Text style={s.stepText}>{text}</Text>
          </View>
        </View>
      ))}
    </Card>
  );
}

export function Tag({ label, color, background }: { label: string; color: string; background: string }) {
  return (
    <View style={[s.tag, { backgroundColor: background }]}>
      <Text style={[s.tagText, { color }]}>{label}</Text>
    </View>
  );
}

const s = createStyles({
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  topBar: { height: 46, paddingHorizontal: 20, paddingTop: 10 },
  heading: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 6, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { flexShrink: 1, fontFamily: font.bold, fontSize: 24, color: ink },
  aside: { fontFamily: font.medium, fontSize: 13, color: slate },
  subtitle: { fontFamily: font.regular, fontSize: 14, lineHeight: 17, color: slate },
  body: { paddingHorizontal: 20, paddingTop: 10, gap: 14 },
  bar: { flexDirection: 'row', gap: 12, paddingTop: 12, paddingHorizontal: 20, borderTopWidth: 1, borderColor: colors.divider, backgroundColor: colors.surface },
  button: { flex: 1, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  primary: { ...fill.primary, ...shadows.primary, ...glass(10) },
  outline: { ...fill.secondary, ...shadows.secondary },
  quiet: { ...fill.quiet, ...shadows.chip },
  buttonText: { fontFamily: font.bold, fontSize: 15, lineHeight: 20, color: ink },
  card: { borderRadius: 16, paddingVertical: 2, backgroundColor: colors.surface },
  cardEdge: { borderWidth: 1, borderColor: colors.divider, ...shadows.soft },
  divider: { height: 1, backgroundColor: colors.surfaceSunken },
  section: { fontFamily: font.semiBold, fontSize: 15, color: ink },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  tile: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.canvas },
  words: { flex: 1, minWidth: 0, gap: 2 },
  linkTitle: { fontFamily: font.semiBold, fontSize: 14, color: ink },
  linkNote: { fontFamily: font.regular, fontSize: 12, color: slate },
  step: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  number: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.divider },
  numberText: { fontFamily: font.bold, fontSize: 13, color: ink },
  stepTitle: { fontFamily: font.semiBold, fontSize: 15, color: ink },
  stepText: { fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: slate },
  tag: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  tagText: { fontFamily: font.semiBold, fontSize: 11 },
});
