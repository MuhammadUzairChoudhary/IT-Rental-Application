import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

/**
 * Keeps each screen at a comfortable width on tablets and PCs. Phones are
 * narrower than every limit here, so nothing changes on them.
 * Explore, Browse, onboarding and the tab group manage their own width.
 */
export function maxWidthFor(route: string): number | undefined {
  if (route === '(auth)') return 460;
  // A sheet over the previous screen: it sizes itself.
  if (route.startsWith('rental/request')) return undefined;
  if (route === 'search/index') return 1200;
  if (route.startsWith('owner') || route.startsWith('listing/')) return 900;
  if (route.startsWith('chat/')) return 820;
  if (
    route.startsWith('rental') ||
    route.startsWith('profile/') ||
    route.startsWith('issue/') ||
    route.startsWith('inbox') ||
    route.startsWith('account')
  ) {
    return 720;
  }
  return undefined;
}

export function pageLayout({ route, children }: { route: { name: string }; children: React.ReactNode }) {
  const maxWidth = maxWidthFor(route.name);
  if (!maxWidth) return <>{children}</>;
  return <Frame maxWidth={maxWidth}>{children}</Frame>;
}

function Frame({ maxWidth, children }: { maxWidth: number; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: colors.background }}>
      <View style={{ flex: 1, width: '100%', maxWidth }}>{children}</View>
    </View>
  );
}
