import { Sheet } from '../motion';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Tap as Pressable } from '../motion';
import { Icon } from '../../features/market/Icon';
import { CITIES } from '../../constants/cities';
import { fontFamilies } from '../../theme/typography';
import { createStyles } from '../../theme/scale';
import { glass, shadows } from '../../theme/figma';
import { colors } from '../../theme/colors';

interface Props {
  visible: boolean;
  selected: string | null;
  onSelect: (city: string | null) => void;
  onClose: () => void;
  /** Offer "All cities" (browsing) or not (a shop must pick one). */
  allowAll?: boolean;
  title?: string;
}

/** A simple sheet listing cities. Used to browse by city and to place a listing. */
export function CityPicker({ visible, selected, onSelect, onClose, allowAll = true, title = 'Where are you?' }: Props) {
  const rows: (string | null)[] = allowAll ? [null, ...CITIES] : [...CITIES];
  return (
    <Sheet visible={visible} onClose={onClose}>
        <View style={s.sheet}>
          <View style={s.handle} />
          <Text style={s.title}>{title}</Text>
          <ScrollView contentContainerStyle={s.list}>
            {rows.map((c) => {
              const on = c === selected;
              return (
                <Pressable feel="row"
                  key={c ?? 'all'}
                  onPress={() => {
                    onSelect(c);
                    onClose();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  style={[s.row, on && s.rowOn]}
                >
                  <Text style={[s.label, on && s.labelOn]}>{c ?? 'All cities'}</Text>
                  <Icon name="chevronRight" color={on ? colors.accent : colors.textSecondary} />
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
    </Sheet>
  );
}

const s = createStyles({
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '75%',
    alignSelf: 'center',
    gap: 12,
    paddingTop: 10,
    paddingHorizontal: 18,
    paddingBottom: 18,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    backgroundColor: 'rgba(255,255,255,0.94)',
    ...shadows.overlay,
    ...glass(12),
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 99, backgroundColor: colors.divider },
  title: { fontFamily: fontFamilies.inter.bold, fontSize: 16, lineHeight: 22, color: colors.textPrimary },
  list: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 52, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.surfaceSunken },
  rowOn: { borderColor: colors.accent, backgroundColor: colors.accentSubtle },
  label: { fontFamily: fontFamilies.inter.semiBold, fontSize: 15, lineHeight: 20, color: colors.textPrimary },
  labelOn: { fontFamily: fontFamilies.inter.bold, color: colors.accent },
});
