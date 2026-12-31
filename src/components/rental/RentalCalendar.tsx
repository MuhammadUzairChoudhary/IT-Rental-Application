import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Tap as Pressable } from '../motion';
import { Icon } from '../../features/market/Icon';
import { fontFamilies } from '../../theme/typography';
import { createStyles } from '../../theme/scale';
import { colors } from '../../theme/colors';

const font = fontFamilies.inter;
const ob = {
  blue: colors.accent,
  soft: colors.accentSubtle,
  text: colors.textPrimary,
  secondary: colors.textSecondary,
  field: colors.surfaceSunken,
  white: colors.surface,
} as const;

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
  /** Shorter rows, for short screens. */
  compact?: boolean;
  /** Lets days before today be picked. */
  allowPast?: boolean;
}

export function RentalCalendar({ startDate, endDate, onChange, compact: short, allowPast }: RentalCalendarProps) {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const today = toDateKey(new Date());
  const year = month.getFullYear();
  const index = month.getMonth();
  // Weeks start on Monday, as in the design.
  const blanks = (month.getDay() + 6) % 7;
  const days = new Date(year, index + 1, 0).getDate();
  const weeks = Math.ceil((blanks + days) / 7);
  // A sixth week would not fit the sheet at full height.
  const compact = short || weeks > 5;

  const arrow = (step: number) => (
    <Pressable feel="icon"
      onPress={() => setMonth(new Date(year, index + step, 1))}
      accessibilityRole="button"
      accessibilityLabel={step < 0 ? 'Previous month' : 'Next month'}
      hitSlop={8}
      style={styles.arrow}
    >
      <Icon name={step < 0 ? 'chevronLeft' : 'chevronRight'} box={13} size={18} color={ob.text} />
    </Pressable>
  );

  return (
    <View style={styles.box}>
      <View style={styles.header}>
        {arrow(-1)}
        <Text style={styles.month}>
          {MONTHS[index]} {year}
        </Text>
        {arrow(1)}
      </View>
      <View style={styles.week}>
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((day) => (
          <Text key={day} style={styles.weekday}>
            {day}
          </Text>
        ))}
      </View>
      {Array.from({ length: weeks }, (_, week) => (
        <View key={week} style={styles.week}>
          {Array.from({ length: 7 }, (_, weekday) => {
            const number = week * 7 + weekday - blanks + 1;
            const cell = [styles.cell, compact && styles.cellCompact];
            if (number < 1 || number > days) return <View key={weekday} style={cell} />;
            const key = toDateKey(new Date(year, index, number));
            const past = !allowPast && key < today;
            const picked = key === startDate || key === endDate;
            const between = Boolean(endDate) && key > startDate && key < endDate;
            return (
              <Pressable feel="icon"
                key={weekday}
                disabled={past}
                onPress={() => onChange(...nextRange(startDate, endDate, key))}
                accessibilityRole="button"
                accessibilityLabel={`${number} ${MONTHS[index]}`}
                accessibilityState={{ disabled: past, selected: picked }}
                style={cell}
              >
                <View style={[styles.circle, compact && styles.circleCompact, between && styles.between, picked && styles.picked]}>
                  <Text style={[styles.day, past && styles.past, between && styles.betweenText, picked && styles.pickedText]}>
                    {number}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = createStyles({
  box: { paddingHorizontal: 12, paddingVertical: 14, gap: 6, borderRadius: 16, backgroundColor: ob.field },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 4 },
  arrow: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  month: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 17, color: ob.text },
  week: { flexDirection: 'row', justifyContent: 'center', gap: 2 },
  weekday: { flex: 1, maxWidth: 44, height: 22, lineHeight: 22, textAlign: 'center', fontFamily: font.semiBold, fontSize: 11, color: ob.secondary },
  cellCompact: { height: 28 },
  circleCompact: { height: 27 },
  cell: { flex: 1, maxWidth: 44, height: 34, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 34, height: 32, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  between: { backgroundColor: ob.soft },
  picked: { backgroundColor: ob.blue },
  day: { fontFamily: font.medium, fontSize: 13, lineHeight: 16, color: ob.text },
  past: { color: colors.border },
  betweenText: { fontFamily: font.semiBold, color: ob.blue },
  pickedText: { fontFamily: font.semiBold, color: ob.white },
});
