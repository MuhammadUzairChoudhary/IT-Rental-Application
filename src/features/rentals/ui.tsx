/** Pieces of the Rentals tab and rental details (Figma "08 Final"). */
import React from 'react';
import { Image, Text, View } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { Icon, type IconName } from '../market/Icon';
import { font } from '../onboarding/ui';
import { createStyles } from '../../theme/scale';
import { fill, glass, shadows } from '../../theme/figma';
import type { Tone } from './view';

export const ink = '#111827';
export const muted = '#6B7280';
export const line = '#E5E7EB';
export const tint = '#F4F6F9';

export const TONES: Record<Tone, { fg: string; bg: string }> = {
  green: { fg: '#059669', bg: '#ECFDF5' },
  blue: { fg: '#1D4ED8', bg: '#EFF6FF' },
  orange: { fg: '#C2410C', bg: '#FFF7ED' },
  red: { fg: '#DC2626', bg: '#FEF2F2' },
  grey: { fg: '#6B7280', bg: '#F1F3F7' },
};

export function Chip({ label, tone }: { label: string; tone: Tone }) {
  const c = TONES[tone];
  return (
    <View style={[s.chip, { backgroundColor: c.bg }]}>
      <View style={[s.dot, { backgroundColor: c.fg }]} />
      <Text style={[s.chipText, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

export function Thumb({ uri, size = 'card' }: { uri?: string; size?: 'card' | 'detail' | 'shop' }) {
  return (
    <View style={[s.thumb, size === 'detail' && s.thumbLarge, size === 'shop' && s.thumbShop]}>
      {uri ? <Image source={{ uri }} style={s.thumbImage} resizeMode="cover" /> : null}
    </View>
  );
}

export type ActionKind = 'neutral' | 'outline' | 'primary' | 'soft' | 'tinted' | 'danger';

export interface Action {
  label: string;
  kind: ActionKind;
  onPress: () => void;
  icon?: IconName;
}

export function ActionButton({ label, kind, onPress, icon, height = 42 }: Action & { height?: 42 | 44 | 48 }) {
  const color = kind === 'primary' || kind === 'danger' ? '#FFFFFF' : kind === 'outline' || kind === 'tinted' ? '#1D4ED8' : ink;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        s[kind],
        height === 44 && s.button44,
        height === 48 && s.button48,
        pressed && { opacity: 0.75 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {icon ? <Icon name={icon} box={17} color={icon === 'starFill' ? '#F59E0B' : color} /> : null}
      <Text
        numberOfLines={1}
        style={[
          s.buttonText,
          (kind === 'soft' || kind === 'tinted') && { fontFamily: font.semiBold },
          (kind === 'outline' || kind === 'tinted' || height === 48) && s.buttonLarge,
          { color },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const s = createStyles({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    ...shadows.chip,
    ...glass(8),
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  chipText: { fontFamily: font.bold, fontSize: 11.5, lineHeight: 16 },
  thumb: { width: 52, height: 52, borderRadius: 12, overflow: 'hidden', backgroundColor: tint },
  thumbLarge: { width: 60, height: 60 },
  thumbShop: { width: 56, height: 56 },
  thumbImage: { width: '100%', height: '100%' },
  button: {
    flex: 1,
    minWidth: 0,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  button44: { height: 44 },
  button48: { height: 48 },
  buttonText: { flexShrink: 1, fontFamily: font.bold, fontSize: 13.5, lineHeight: 20 },
  buttonLarge: { fontSize: 15 },
  neutral: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: line, ...shadows.secondary },
  outline: { ...fill.secondary, ...shadows.secondary, ...glass(10) },
  danger: { backgroundColor: '#DC2626', ...shadows.primary },
  primary: { ...fill.primary, ...shadows.primary, ...glass(10) },
  soft: { backgroundColor: tint },
  tinted: { ...fill.tertiary },
});
