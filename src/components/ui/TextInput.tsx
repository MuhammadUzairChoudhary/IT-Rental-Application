import React, { useState } from 'react';
import {
  View,
  TextInput as RNTextInput,
  Text,
  type TextInputProps as RNTextInputProps,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { typography } from '../../theme/typography';
import { spacing, radius } from '../../theme/spacing';
import { z, zs } from '../../theme/scale';

interface TextInputProps extends Omit<RNTextInputProps, 'style'> {
  label: string;
  /** Marks the field as required — renders a red asterisk next to the label. */
  required?: boolean;
  error?: string;
  hint?: string;
  containerStyle?: ViewStyle;
  testID?: string;
}

export function TextInput({
  label,
  required = false,
  error,
  hint,
  containerStyle,
  testID,
  ...inputProps
}: TextInputProps) {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const hasError = Boolean(error);
  const borderColor = hasError ? colors.error : isFocused ? colors.focusRing : colors.border;

  const container: ViewStyle = {
    gap: z(spacing.xs),
    ...containerStyle,
  };

  return (
    <View style={container} testID={testID}>
      <Text
        style={[zs(typography.caption), { color: hasError ? colors.error : colors.textSecondary }]}
      >
        {label}
        {required && (
          <Text style={{ color: colors.error, fontWeight: '700' }}>{' *'}</Text>
        )}
      </Text>
      <RNTextInput
        style={[
          {
            backgroundColor: hasError ? colors.errorSubtle : colors.surface,
            borderWidth: 1,
            borderColor: hasError ? colors.error : borderColor,
            borderRadius: z(12),
            paddingHorizontal: z(spacing.lg),
            paddingVertical: z(spacing.md),
            color: colors.textPrimary,
            ...zs(typography.body),
            minHeight: z(52),
          },
          inputProps.multiline && {
            minHeight: z(100),
            textAlignVertical: 'top',
          },
        ]}
        placeholderTextColor={colors.textDisabled}
        onFocus={(e) => {
          setIsFocused(true);
          inputProps.onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          inputProps.onBlur?.(e);
        }}
        accessibilityLabel={label}
        accessibilityState={{ disabled: inputProps.editable === false }}
        {...inputProps}
      />{' '}
      {error ? (
        <Text style={[zs(typography.caption), { color: colors.error }]} accessibilityRole="alert">
          {error}
        </Text>
      ) : hint ? (
        <Text style={[zs(typography.caption), { color: colors.textDisabled }]}>{hint}</Text>
      ) : null}
    </View>
  );
}
