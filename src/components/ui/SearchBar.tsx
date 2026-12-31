import { ActiveFill } from '../motion';
import React from 'react';
import { View, TextInput, type ViewStyle } from 'react-native';
import { Tap as TouchableOpacity } from '../motion';
import { Icon } from '../../features/market/Icon';
import { fontFamilies } from '../../theme/typography';
import { fill, glass, shadows } from '../../theme/figma';
import { z } from '../../theme/scale';
import { colors } from '../../theme/colors';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  /** Screen-reader label; defaults to the gear-listings label. */
  accessibilityLabel?: string;
  testID?: string;
}

export function SearchBar({
  value,
  onChangeText,
  onSubmit,
  placeholder = 'Search laptops, monitors, brands…',
  accessibilityLabel = 'Search equipment listings',
  testID,
}: SearchBarProps) {

  // Figma "Input": default, and active while typing.
  const [focused, setFocused] = React.useState(false);
  const containerStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: z(52),
    paddingHorizontal: z(16),
    gap: z(8),
    borderRadius: z(999),
    ...fill.control,
    ...shadows.soft,
    ...glass(8),
  };

  return (
    <View style={containerStyle} testID={testID}>
      <ActiveFill on={focused} fill={{ ...fill.active, ...shadows.active }} />
      <Icon name="magnifyingglass" box={18} color={colors.textSecondary} />
      <TextInput
        style={[
          {
            flex: 1,
            fontFamily: value ? fontFamilies.inter.semiBold : fontFamilies.inter.regular,
            fontSize: z(14),
            lineHeight: z(19),
            color: colors.textPrimary,
            ...({ outlineStyle: 'none' } as object),
            padding: 0,
            margin: 0,
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="search"
      />
      {value.length > 0 && (
        <TouchableOpacity feel="icon"
          onPress={() => onChangeText('')}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Clear search"
        >
          <Icon name="xmarkCircleFill" box={18} color={colors.textDisabled} />
        </TouchableOpacity>
      )}
    </View>
  );
}
