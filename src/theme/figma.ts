/**
 * Effects from Figma "03 Design system", written once so every component has the
 * same shadow and glass. Figma's blur is the CSS box-shadow blur.
 */
import { Platform } from 'react-native';
import { z } from './scale';

const drop = (y: number, blur: number, alpha: number, rgb = '17,17,19') => ({
  boxShadow: `0px ${z(y)}px ${z(blur)}px rgba(${rgb},${alpha})`,
});

export const shadows = {
  /** Listing cards. */
  card: drop(2, 12, 0.06),
  /** Panels and round buttons. */
  panel: drop(2, 10, 0.05),
  /** Inputs, pills and category tiles. */
  soft: drop(2, 8, 0.05),
  /** A pill or input that is open or being typed in. */
  active: drop(2, 10, 0.06),
  /** Status chips and the quiet button. */
  chip: drop(6, 18, 0.06),
  verified: drop(6, 18, 0.08),
  primary: drop(6, 18, 0.25),
  secondary: drop(6, 18, 0.08),
  overlay: drop(10, 28, 0.1),
  tabBar: drop(10, 28, 0.12),
  addButton: drop(4, 12, 0.32, '29,78,216'),
  sheet: drop(-4, 24, 0.14),
};

/** Blur behind floating controls. Phones show the translucent fill without it. */
export function glass(blur: 8 | 10 | 12): object {
  if (Platform.OS !== 'web') return {};
  const value = `blur(${blur}px)`;
  return { backdropFilter: value, WebkitBackdropFilter: value };
}

/** The translucent fills and borders that go with the blur. */
export const fill = {
  control: { backgroundColor: 'rgba(255,255,255,0.82)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)' },
  active: { backgroundColor: 'rgba(239,246,255,0.9)', borderWidth: 1, borderColor: 'rgba(29,78,216,0.6)' },
  primary: { backgroundColor: 'rgba(29,78,216,0.9)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  secondary: { backgroundColor: 'rgba(255,255,255,0.8)', borderWidth: 1, borderColor: 'rgba(29,78,216,0.45)' },
  tertiary: { backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: 'rgba(29,78,216,0.25)' },
  quiet: { backgroundColor: 'rgba(245,245,247,0.76)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)' },
};
