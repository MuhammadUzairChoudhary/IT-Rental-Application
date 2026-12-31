import { Platform, type ViewStyle } from 'react-native';
import { colors } from './colors';
import { z } from './scale';

const floatingShadow: ViewStyle =
  Platform.select<ViewStyle>({
    web: {
      boxShadow: `0px ${z(8)}px ${z(24)}px rgba(15, 23, 42, 0.08)`,
    },
    default: {
      shadowColor: colors.textPrimary,
      shadowOffset: { width: 0, height: z(6) },
      shadowOpacity: 0.08,
      shadowRadius: z(18),
      elevation: 4,
    },
  }) ?? {};

/**
 * Single shadow level ("floating") for elements that float above content:
 * tab bar, FAB, dropdown menus, bottom sheets, dialogs, sticky bottom bar,
 * and floating photo-overlay controls. Cards use hairline borders and NO shadow.
 */
export const elevation: Record<'none' | 'floating' | 'level1' | 'level2', ViewStyle> = {
  none: {},
  floating: floatingShadow,
  level1: {},
  level2: floatingShadow,
};

export const borderTokens = {
  hairline: {
    borderWidth: 1,
    borderColor: colors.border,
  } as ViewStyle,
  divider: {
    borderWidth: 1,
    borderColor: colors.divider,
  } as ViewStyle,
  strong: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
  } as ViewStyle,
} as const;
