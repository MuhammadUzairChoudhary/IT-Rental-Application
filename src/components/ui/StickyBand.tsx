/**
 * What stays at the top while a page scrolls under it: solid behind the
 * controls, then a short fade so cards slip out of sight without a hard edge.
 *
 * It takes no `style`: a phone's ScrollView restyles the sticky child, and this
 * keeps every style on views inside it.
 */
import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { page } from '../../features/market/ui';
import { createStyles, z } from '../../theme/scale';

export function StickyBand({ children }: { children: React.ReactNode }) {
  return (
    <View style={s.band} pointerEvents="box-none">
      <View style={s.solid}>{children}</View>
      <View pointerEvents="none">
        <Svg width="100%" height={z(16)}>
          <Defs>
            <LinearGradient id="stickyFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={page} stopOpacity="1" />
              <Stop offset="1" stopColor={page} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#stickyFade)" />
        </Svg>
      </View>
    </View>
  );
}

const s = createStyles({
  // Out to the screen's edges, past the page's side margins.
  band: { marginHorizontal: -20 },
  solid: { paddingHorizontal: 20, paddingTop: 6, backgroundColor: page },
});
