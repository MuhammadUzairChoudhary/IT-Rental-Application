import React from 'react';
import { View, type ViewProps, type ViewStyle } from 'react-native';
import { spacing, type SpacingToken } from '../../theme/spacing';
import { z } from '../../theme/scale';

interface LayoutProps extends ViewProps {
  gap?: SpacingToken;
  padding?: SpacingToken;
  paddingHorizontal?: SpacingToken;
  paddingVertical?: SpacingToken;
  paddingStart?: SpacingToken;
  paddingEnd?: SpacingToken;
  align?: ViewStyle['alignItems'];
  justify?: ViewStyle['justifyContent'];
  wrap?: boolean;
  flex?: number;
  children: React.ReactNode;
}

function buildLayoutStyle({
  gap,
  padding,
  paddingHorizontal,
  paddingVertical,
  paddingStart,
  paddingEnd,
  align,
  justify,
  wrap,
  flex,
}: Omit<LayoutProps, 'children' | 'style'>): ViewStyle {
  return {
    ...(gap ? { gap: z(spacing[gap]) } : {}),
    ...(padding ? { padding: z(spacing[padding]) } : {}),
    ...(paddingHorizontal ? { paddingHorizontal: z(spacing[paddingHorizontal]) } : {}),
    ...(paddingVertical ? { paddingVertical: z(spacing[paddingVertical]) } : {}),
    ...(paddingStart ? { paddingStart: z(spacing[paddingStart]) } : {}),
    ...(paddingEnd ? { paddingEnd: z(spacing[paddingEnd]) } : {}),
    ...(align ? { alignItems: align } : {}),
    ...(justify ? { justifyContent: justify } : {}),
    ...(wrap ? { flexWrap: 'wrap' } : {}),
    ...(flex !== undefined ? { flex } : {}),
  };
}

/** Vertical layout primitive using the 7-token spacing scale. */
export function Stack({ style, children, ...rest }: LayoutProps) {
  return (
    <View style={[{ flexDirection: 'column' }, buildLayoutStyle(rest), style]} {...rest}>
      {children}
    </View>
  );
}

/** Horizontal layout primitive using the 7-token spacing scale. */
export function Row({ style, children, align = 'center', ...rest }: LayoutProps) {
  return (
    <View style={[{ flexDirection: 'row' }, buildLayoutStyle({ align, ...rest }), style]} {...rest}>
      {children}
    </View>
  );
}
