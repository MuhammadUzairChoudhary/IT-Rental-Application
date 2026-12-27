/**
 * Categories > kind > brand (Figma "Laptops" and "Business laptops"). Only
 * laptops have kinds; other categories go straight to their brands.
 */
import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Icon } from '../../features/market/Icon';
import { useEdges } from '../../theme/edges';
import { useSearchListings } from '../../hooks/useListings';
import { ob, font } from '../../features/onboarding/ui';
import { RoundButton, goBack, page } from '../../features/market/ui';
import { LAPTOP_SERIES } from '../../features/market/series';
import type { GearCategory } from '../../types/gear';
import { createStyles, z } from '../../theme/scale';

export default function CategoryScreen() {
  const { slug, series } = useLocalSearchParams<{ slug: GearCategory; series?: string }>();
  const insets = useEdges();
  const input = useMemo(() => ({ category: slug, limit: 200 }), [slug]);
  const { data } = useSearchListings(input);

  const title = slug.charAt(0).toUpperCase() + slug.slice(1).replace('_', ' ');
  const kind = LAPTOP_SERIES.find((x) => x.key === series);
  const showKinds = slug === 'laptops' && !series;

  const brands = useMemo(() => {
    const names = (data ?? [])
      .filter((l) => !kind || kind.match.test(l.gearItem?.name ?? ''))
      .map((l) => l.gearItem?.brand)
      .filter((b): b is string => Boolean(b));
    return [...new Set(names)].sort();
  }, [data, kind]);

  const results = (brand?: string) =>
    router.push({
      pathname: '/search',
      params: { category: slug, ...(kind ? { series: kind.key } : {}), ...(brand ? { brand } : {}) },
    });
  const open = (key: string) => router.push({ pathname: '/category/[slug]', params: { slug, series: key } });

  const rows: { label: string; onPress: () => void }[] = showKinds
    ? [
        { label: `All ${slug}`, onPress: () => results() },
        ...LAPTOP_SERIES.map((x) => ({ label: x.label, onPress: () => open(x.key) })),
      ]
    : [{ label: 'All brands', onPress: () => results() }, ...brands.map((b) => ({ label: b, onPress: () => results(b) }))];

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={s.content}>
        <RoundButton small icon="chevronLeft" label="Back" onPress={goBack} />
        <View style={s.crumbs}>
          <Text style={s.crumb} onPress={() => router.push('/browse')}>
            Categories
          </Text>
          <Text style={s.crumb}>›</Text>
          <Text style={s.crumb}>{title}</Text>
          {kind ? <Text style={s.crumb}>› {kind.label}</Text> : null}
        </View>
        {rows.map((row) => (
          <Pressable feel="row" key={row.label} onPress={row.onPress} style={({ pressed }) => [s.row, pressed && s.pressed]} accessibilityRole="button">
            {({ pressed }) => (
              <>
                <Text style={[s.label, pressed && s.labelOn]}>{row.label}</Text>
                <Icon name="chevronRight" color={pressed ? ob.blue : ob.secondary} />
              </>
            )}
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const s = createStyles({
  root: { flex: 1, backgroundColor: page },
  content: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 20, gap: 10 },
  crumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2, marginBottom: 2 },
  crumb: { fontFamily: font.medium, fontSize: 12, color: ob.blue },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 52, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: ob.border, backgroundColor: ob.field },
  pressed: { borderColor: ob.blue, backgroundColor: ob.soft },
  labelOn: { fontFamily: font.bold, color: ob.blue },
  label: { fontFamily: font.medium, fontSize: 15, color: ob.text },
});
