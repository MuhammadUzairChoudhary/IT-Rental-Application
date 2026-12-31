import React from 'react';
import { Platform, Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { typography, type TypographyToken } from '../../theme/typography';
import { zs } from '../../theme/scale';

export type TextColorToken =
  | 'textPrimary'
  | 'textSecondary'
  | 'textDisabled'
  | 'textOnAccent'
  | 'textAccent'
  | 'textLink'
  | 'textError'
  | 'textSuccess'
  | keyof ReturnType<typeof useTheme>['colors'];

export interface AppTextProps extends TextProps {
  variant?: TypographyToken;
  color?: TextColorToken;
  align?: TextStyle['textAlign'];
  mono?: boolean;
  /** Cap width around ~60ch for long descriptions and agreements. */
  prose?: boolean;
  children: React.ReactNode;
}

const FIXED_HEIGHT_VARIANTS = new Set<TypographyToken>([
  'caption',
  'button',
]);

export function AppText({
  variant = 'body',
  color,
  align,
  mono,
  prose,
  maxFontSizeMultiplier,
  style,
  children,
  ...props
}: AppTextProps) {
  const { colors } = useTheme();

  const textStyle: { -readonly [K in keyof TextStyle]: TextStyle[K] } = {
    ...zs(typography[variant]),
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
    color: color ? colors[color] : colors.textPrimary,
    textAlign: align,
  };

  if (mono) {
    textStyle.fontVariant = ['tabular-nums'];
  }
  if (prose) {
    textStyle.maxWidth = 520;
  }

  const multiplierCap =
    maxFontSizeMultiplier ?? (FIXED_HEIGHT_VARIANTS.has(variant) ? 1.3 : 1.8);

  return (
    <Text
      maxFontSizeMultiplier={multiplierCap}
      style={[textStyle, style]}
      accessibilityRole={props.accessibilityRole ?? 'text'}
      {...props}
    >
      {children}
    </Text>
  );
}
