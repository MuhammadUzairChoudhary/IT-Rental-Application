import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../ui/AppText';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/spacing';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** A calendar day as YYYY-MM-DD, in the phone's own time zone. */
export function toDateKey(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/**
 * The next pickup and return dates after a tap. The first tap picks pickup, a
 * later day picks return; anything else starts again from the tapped day.
 */
export function nextRange(start: string, end: string, tapped: string): [string, string] {
  if (!start || end || tapped <= start) return [tapped, ''];
  return [start, tapped];
}

interface RentalCalendarProps {
  startDate: string;
  endDate: string;
  onChange: (startDate: string, endDate: string) => void;
}

export function RentalCalendar({ startDate, endDate, onChange }: RentalCalendarProps) {
  const { colors } = useTheme();
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const today = toDateKey(new Date());
  const year = month.getFullYear();
  const index = month.getMonth();
  const blanks = month.getDay();
  const days = new Date(year, index + 1, 0).getDate();

  const arrow = (step: number) => (
    <Pressable
      onPress={() => setMonth(new Date(year, index + step, 1))}
      accessibilityRole="button"
      accessibilityLabel={step < 0 ? 'Previous month' : 'Next month'}
      style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
    >
      <Ionicons
        name={step < 0 ? 'chevron-back' : 'chevron-forward'}
        size={18}
        color={colors.textPrimary}
      />
    </Pressable>
  );

  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.card,
        padding: spacing.sm,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {arrow(-1)}
        <AppText variant="titleSmall">
          {MONTHS[index]} {year}
        </AppText>
        {arrow(1)}
      </View>
      <View style={{ flexDirection: 'row' }}>
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
          <AppText
            key={day}
            variant="bodySmall"
            color="textTertiary"
            align="center"
            style={{ width: `${100 / 7}%` }}
          >
            {day}
          </AppText>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {Array.from({ length: blanks }, (_, i) => (
          <View key={`blank-${i}`} style={{ width: `${100 / 7}%` }} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const key = toDateKey(new Date(year, index, i + 1));
          const past = key < today;
          const picked = key === startDate || key === endDate;
          const between = Boolean(endDate) && key > startDate && key < endDate;
          return (
            <Pressable
              key={key}
              disabled={past}
              onPress={() => onChange(...nextRange(startDate, endDate, key))}
              accessibilityRole="button"
              accessibilityLabel={`${i + 1} ${MONTHS[index]}`}
              accessibilityState={{ disabled: past, selected: picked }}
              style={{
                width: `${100 / 7}%`,
                height: 40,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: radius.button,
                backgroundColor: picked
                  ? colors.primary
                  : between
                    ? colors.surface
                    : 'transparent',
              }}
            >
              <AppText variant="bodyMedium" color={picked ? 'white' : past ? 'textTertiary' : 'textPrimary'}>
                {i + 1}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
