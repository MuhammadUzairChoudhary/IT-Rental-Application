import React from 'react';
import { ScrollView, View, type ViewStyle } from 'react-native';
import { useEdges } from '../../theme/edges';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/spacing';
import { z } from '../../theme/scale';

interface ScreenProps {
  children: React.ReactNode;
  safeArea?: boolean;
  padded?: boolean;
  scrollable?: boolean;
  style?: ViewStyle;
  testID?: string;
}

export function Screen({
  children,
  safeArea = true,
  padded = true,
  scrollable = false,
  style,
  testID,
}: ScreenProps) {
  const { colors } = useTheme();
  const insets = useEdges();

  const screenStyle: ViewStyle = {
    flex: 1,
    backgroundColor: colors.canvas,
    paddingTop: safeArea ? insets.top : 0,
    paddingBottom: safeArea ? insets.bottom : 0,
    paddingStart: safeArea ? insets.left : 0,
    paddingEnd: safeArea ? insets.right : 0,
  };

  const contentStyle: ViewStyle = {
    flex: 1,
    paddingHorizontal: padded ? z(spacing.lg) : 0,
  };

  const content = <View style={contentStyle}>{children}</View>;

  return (
    <View style={[screenStyle, style]} testID={testID}>
      {scrollable ? (
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </View>
  );
}
