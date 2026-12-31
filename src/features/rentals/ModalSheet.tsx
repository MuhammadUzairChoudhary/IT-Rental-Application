/** The frame of the sheets opened from a rental, and the pieces inside them (Figma "08 Final"). */
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Sheet, Tap as Pressable } from '../../components/motion';
import { Icon } from '../market/Icon';
import { RoundButton } from '../market/ui';
import { font } from '../onboarding/ui';
import { ActionButton, type Action } from './ui';
import { useEdges } from '../../theme/edges';
import { createStyles, z } from '../../theme/scale';
import { colors } from '../../theme/colors';
import { elevation } from '../../theme/elevation';

const ink = colors.textPrimary;
const slate = colors.textSecondary;
const line = colors.divider;
const blue = colors.accent;

export function ModalSheet({
  visible,
  onClose,
  title,
  sub,
  actions,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  sub?: string;
  actions: Action[];
  children?: React.ReactNode;
}) {
  const edges = useEdges();
  return (
    <Sheet visible={visible} onClose={onClose}>
      <KeyboardAvoidingView pointerEvents="box-none" style={s.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[s.sheet, { paddingBottom: Math.max(edges.bottom, z(28)) }]}>
          <View style={s.grabber} />
          <View style={s.top}>
            <RoundButton small icon="xmark" label="Close" onPress={onClose} />
          </View>
          <ScrollView style={{ flexGrow: 1, flexShrink: 1 }} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={{ gap: z(4) }}>
              <Text style={s.title}>{title}</Text>
              {sub ? <Text style={s.sub}>{sub}</Text> : null}
            </View>
            {children}
          </ScrollView>
          <View style={s.actions}>
            {actions.map((action) => (
              <ActionButton key={action.label} height={48} {...action} />
            ))}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Sheet>
  );
}

export interface InfoRow {
  label: string;
  value: string;
  color?: string;
}

/** Facts in a grey box; the total sits under a line. */
export function Info({ rows, total }: { rows: InfoRow[]; total?: InfoRow }) {
  return (
    <View style={s.box}>
      {rows.map((row) => (
        <View key={row.label} style={s.row}>
          <Text style={s.label}>{row.label}</Text>
          <Text style={[s.value, row.color ? { color: row.color } : null]}>{row.value}</Text>
        </View>
      ))}
      {total ? (
        <>
          <View style={s.rule} />
          <View style={s.row}>
            <Text style={s.totalLabel}>{total.label}</Text>
            <Text style={[s.total, total.color ? { color: total.color } : null]}>{total.value}</Text>
          </View>
        </>
      ) : null}
    </View>
  );
}

export function Labelled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: z(6) }}>
      <Text style={s.field}>{label}</Text>
      {children}
    </View>
  );
}

/** Ticked boxes, one below the other in the grey box. */
export function Checks({ items, done, onToggle }: { items: { key: string; title: string; note: string }[]; done: string[]; onToggle: (key: string) => void }) {
  return (
    <View style={[s.box, { paddingVertical: z(2), gap: 0 }]}>
      {items.map((item, i) => {
        const on = done.includes(item.key);
        return (
          <React.Fragment key={item.key}>
            {i ? <View style={s.rule} /> : null}
            <Pressable feel="row" style={s.check} onPress={() => onToggle(item.key)} accessibilityRole="checkbox" accessibilityLabel={item.title} accessibilityState={{ checked: on }}>
              <View style={[s.tick, on && s.tickOn]}>{on ? <Icon name="check" box={12} color={colors.surface} /> : null}</View>
              <View style={{ flex: 1, gap: z(2) }}>
                <Text style={s.checkTitle}>{item.title}</Text>
                <Text style={s.checkNote}>{item.note}</Text>
              </View>
            </Pressable>
          </React.Fragment>
        );
      })}
    </View>
  );
}

export function Switch({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <View style={s.row0}>
      <Text style={s.switchLabel}>{label}</Text>
      <Pressable feel="chip" hitSlop={10} onPress={onToggle} style={[s.toggle, on && { backgroundColor: blue, alignItems: 'flex-end' }]} accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: on }}>
        <View style={s.knob} />
      </Pressable>
    </View>
  );
}

const s = createStyles({
  fill: { flex: 1, justifyContent: 'flex-end' },
  sheet: { width: '100%', maxWidth: 480, height: '65.5%', minHeight: 500, maxHeight: '96%', alignSelf: 'center', paddingTop: 10, gap: 4, backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, ...elevation.level2 },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 999, backgroundColor: '#CBD5E1', marginBottom: 2 },
  top: { alignItems: 'flex-end', paddingHorizontal: 20, paddingTop: 4 },
  body: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 12, gap: 14 },
  title: { fontFamily: font.bold, fontSize: 20, color: ink },
  sub: { fontFamily: font.regular, fontSize: 13.5, color: slate },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: 20 },
  box: { paddingVertical: 14, gap: 8, borderRadius: 16, borderWidth: 1, borderColor: line, backgroundColor: colors.surfaceSunken },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingHorizontal: 14 },
  row0: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { fontFamily: font.regular, fontSize: 13, color: slate },
  value: { flexShrink: 1, fontFamily: font.medium, fontSize: 13, color: ink, textAlign: 'right' },
  rule: { height: 1, backgroundColor: line },
  totalLabel: { fontFamily: font.bold, fontSize: 14, color: ink },
  total: { flexShrink: 1, fontFamily: font.bold, fontSize: 14, color: ink, textAlign: 'right' },
  field: { fontFamily: font.bold, fontSize: 13, color: ink },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  tick: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: '#CBD5E1', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  tickOn: { borderColor: blue, backgroundColor: blue },
  checkTitle: { fontFamily: font.semiBold, fontSize: 14, color: ink },
  checkNote: { fontFamily: font.regular, fontSize: 12, color: slate },
  switchLabel: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 13, color: ink },
  toggle: { width: 44, height: 24, borderRadius: 12, padding: 2, justifyContent: 'center', backgroundColor: '#CBD5E1' },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.surface },
});
