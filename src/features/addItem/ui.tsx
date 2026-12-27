/** The pieces of the "Add item" screens (Figma "08 Final", section 10). */
import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { Sheet, Tap } from '../../components/motion';
import { Icon, type IconName } from '../market/Icon';
import { ob, font } from '../onboarding/ui';
import { createStyles, z } from '../../theme/scale';
import { glass, shadows } from '../../theme/figma';
import { useEdges } from '../../theme/edges';
import { useKeyboardHeight } from '../../hooks/useKeyboardHeight';

export const ink = '#111827';
export const muted = '#6B7280';
export const line = '#E5E7EB';

export function Title({ text, sub }: { text: string; sub?: string }) {
  return (
    <View style={{ gap: z(4) }}>
      <Text style={s.title} accessibilityRole="header">
        {text}
      </Text>
      {sub ? <Text style={s.sub}>{sub}</Text> : null}
    </View>
  );
}

export function Row({
  icon,
  label,
  note,
  selected,
  onPress,
}: {
  icon: IconName;
  label: string;
  note?: string;
  selected?: boolean;
  onPress: () => void;
}) {
  const tint = selected ? ob.blue : ink;
  return (
    <Tap
      feel="card"
      onPress={onPress}
      style={[s.row, selected && s.rowOn]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: Boolean(selected) }}
    >
      <View style={[s.tile, selected && { backgroundColor: ob.white }]}>
        <Icon name={icon} box={17} color={tint} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.rowText, selected && { color: ob.blue, fontFamily: font.semiBold }]} numberOfLines={1}>
          {label}
        </Text>
        {note ? <Text style={s.rowNote}>{note}</Text> : null}
      </View>
      <Icon name="chevronRight" box={15} color={selected ? ob.blue : '#9CA3AF'} />
    </Tap>
  );
}

export function Field({ label, children, gap = 5 }: { label: string; children: React.ReactNode; gap?: number }) {
  return (
    <View style={{ flex: 1, minWidth: 0, gap: z(gap) }}>
      <Text style={s.label}>{label}</Text>
      {children}
    </View>
  );
}

/** A pill that opens a list to pick from. Long lists can be searched. */
export function Select({
  label,
  value,
  display,
  options,
  icon,
  onChange,
  custom,
  clear,
}: {
  label: string;
  value: string;
  /** Shorter text for the closed pill. */
  display?: string;
  options: readonly string[];
  icon?: IconName;
  onChange: (value: string) => void;
  /** Lets the person use what they typed when it is not in the list. */
  custom?: boolean;
  /** A first row that empties the choice, e.g. "Any". */
  clear?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const edges = useEdges();
  const keyboard = useKeyboardHeight();
  const typed = query.trim();
  const shown = typed ? options.filter((option) => option.toLowerCase().includes(typed.toLowerCase())) : options;
  const searchable = custom || options.length > 8;
  const own = custom && typed && !options.some((option) => option.toLowerCase() === typed.toLowerCase()) ? typed : null;

  const close = () => {
    setOpen(false);
    setQuery('');
  };
  const row = (option: string, text: string, key: string) => (
    <Tap
      key={key}
      feel="row"
      style={s.option}
      onPress={() => {
        onChange(option);
        close();
      }}
      accessibilityRole="button"
      accessibilityLabel={text}
    >
      <Text style={[s.optionText, option === value && { color: ob.blue, fontFamily: font.semiBold }]}>{text}</Text>
      {option === value ? <Icon name="check" box={16} color={ob.blue} /> : null}
    </Tap>
  );

  return (
    <>
      <Tap
        feel="chip"
        style={s.select}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || 'not chosen'}`}
      >
        {icon ? <Icon name={icon} box={14} color={muted} /> : null}
        <Text style={[s.value, !value && { color: ob.placeholder }]} numberOfLines={1}>
          {(display ?? value) || clear || 'Select'}
        </Text>
        <Icon name="chevronDown" box={14} color={ob.secondary} />
      </Tap>
      <Sheet visible={open} onClose={close}>
        <View style={[s.sheet, { paddingBottom: keyboard || edges.bottom }]}>
          <View style={s.grabber} />
          <Text style={s.sheetTitle}>{label}</Text>
          {searchable ? (
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={custom ? 'Search or type your own' : 'Search'}
              placeholderTextColor={ob.placeholder}
              accessibilityLabel={`Search ${label}`}
              style={s.find}
            />
          ) : null}
          <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} keyboardShouldPersistTaps="handled">
            {own ? row(own, `Use \u201c${own}\u201d`, 'own') : null}
            {clear && !typed ? row('', clear, 'clear') : null}
            {shown.map((option) => row(option, option, option))}
            {!own && shown.length === 0 ? <Text style={s.sub}>{custom ? 'Type it above.' : 'Nothing matches.'}</Text> : null}
          </ScrollView>
        </View>
      </Sheet>
    </>
  );
}

/** A pill to type an amount in rupees. */
export function Money({
  label,
  value,
  onChange,
  suffix,
  tall,
}: {
  label: string;
  value: string;
  onChange: (digits: string) => void;
  suffix?: string;
  tall?: boolean;
}) {
  return (
    <View style={[s.money, tall && { height: z(46) }]}>
      <Text style={[s.value, { flex: 0, marginRight: z(4) }]}>Rs.</Text>
      <TextInput
        value={value ? Number(value).toLocaleString('en-US') : ''}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, 8))}
        keyboardType="number-pad"
        accessibilityLabel={label}
        placeholder="0"
        placeholderTextColor={ob.placeholder}
        style={[s.value, s.input]}
      />
      {suffix ? <Text style={s.suffix}>{suffix}</Text> : null}
    </View>
  );
}

export function BarButton({ title, onPress, primary, disabled }: { title: string; onPress: () => void; primary?: boolean; disabled?: boolean }) {
  return (
    <Tap
      style={[s.button, primary && s.buttonPrimary, disabled && { opacity: 0.6 }]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <Text style={[s.buttonText, primary && { color: ob.white }]}>{title}</Text>
    </Tap>
  );
}

const s = createStyles({
  title: { fontFamily: font.bold, fontSize: 22, lineHeight: 27, color: ink },
  sub: { fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 54, paddingLeft: 12, paddingRight: 14, borderRadius: 14, borderWidth: 1, borderColor: line, backgroundColor: ob.white },
  rowOn: { borderWidth: 1.5, borderColor: ob.blue, backgroundColor: ob.soft },
  tile: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#F4F6F9', alignItems: 'center', justifyContent: 'center' },
  rowText: { fontFamily: font.medium, fontSize: 14.5, lineHeight: 18, color: ink },
  rowNote: { fontFamily: font.regular, fontSize: 11, lineHeight: 14, color: muted },
  label: { fontFamily: font.semiBold, fontSize: 12, lineHeight: 15, color: ink },
  select: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', backgroundColor: 'rgba(255,255,255,0.82)', ...shadows.soft, ...glass(8) },
  value: { flex: 1, fontFamily: font.medium, fontSize: 13, lineHeight: 16, color: ink },
  money: { flexDirection: 'row', alignItems: 'center', height: 42, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', backgroundColor: 'rgba(255,255,255,0.82)', ...shadows.soft, ...glass(8) },
  input: { minWidth: 0, height: 32, padding: 0, ...({ outlineStyle: 'none' } as object) },
  suffix: { fontFamily: font.regular, fontSize: 12, lineHeight: 15, color: muted },
  sheet: { width: '100%', maxWidth: 480, maxHeight: '70%', alignSelf: 'center', paddingTop: 10, paddingHorizontal: 20, gap: 10, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: ob.white },
  find: { height: 42, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: line, backgroundColor: '#F4F6F9', fontFamily: font.medium, fontSize: 14, color: ink, ...({ outlineStyle: 'none' } as object) },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 999, backgroundColor: '#D1D1D6' },
  sheetTitle: { fontFamily: font.bold, fontSize: 17, lineHeight: 21, color: ink },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 46, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: '#F0F0F3' },
  optionText: { flexShrink: 1, fontFamily: font.medium, fontSize: 14, lineHeight: 18, color: ink },
  button: { flex: 1, height: 46, borderRadius: 12, borderWidth: 1, borderColor: line, backgroundColor: ob.white, alignItems: 'center', justifyContent: 'center', ...shadows.chip },
  buttonPrimary: { backgroundColor: 'rgba(29,78,216,0.9)', borderColor: 'rgba(255,255,255,0.35)', ...shadows.primary },
  buttonText: { fontFamily: font.bold, fontSize: 15, lineHeight: 20, color: ink },
});
