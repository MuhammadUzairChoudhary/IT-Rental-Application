import React from 'react';
import { Text, View } from 'react-native';
import { SlidingPill, Tap as Pressable } from '../../components/motion';
import { font } from '../onboarding/ui';
import { ink, muted } from '../rentals/ui';
import { createStyles, z } from '../../theme/scale';
import { shadows } from '../../theme/figma';

/** The pill switch under a tab's title (Figma "SegmentedControl"). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
}) {
  return (
    <View style={s.track}>
      <SlidingPill
        index={options.findIndex((o) => o.key === value)}
        count={options.length}
        inset={z(4)}
        gap={z(4)}
        style={s.pill}
      />
      {options.map((option) => {
        const on = option.key === value;
        return (
          <Pressable
            feel="link"
            key={option.key}
            onPress={() => onChange(option.key)}
            style={s.option}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
          >
            <Text style={[s.text, on && s.textOn]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = createStyles({
  track: { flexDirection: 'row', gap: 4, height: 42, padding: 4, borderRadius: 14, backgroundColor: '#ECEEF2' },
  option: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  pill: { borderRadius: 10, backgroundColor: '#FFFFFF', ...shadows.soft },
  text: { fontFamily: font.medium, fontSize: 13, color: muted },
  textOn: { fontFamily: font.semiBold, color: ink },
});
