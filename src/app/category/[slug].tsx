/**
 * Categories > (subcategories for broad parent groups like Networking, Storage,
 * Security, Power) > brands. Direct categories like Laptops and Mouse go
 * straight to brands.
 */
import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Icon } from '../../features/market/Icon';
import { useEdges } from '../../theme/edges';
import { useSearchListings } from '../../hooks/useListings';
import { BRANDS, CATALOG } from '../../constants/catalog';
import { ob, font } from '../../features/onboarding/ui';
import { RoundButton, goBack, page } from '../../features/market/ui';
import type { GearCategory } from '../../types/gear';
import { createStyles } from '../../theme/scale';

const ALIASES: Record<string, { title: string; specs: string; query: string }> = {
  mouse: { title: 'Mouse', specs: 'mice', query: 'mouse' },
  servers: { title: 'Servers', specs: 'rack_servers', query: 'server' },
};

export default function CategoryScreen() {
  const { slug, sub } = useLocalSearchParams<{ slug: string; sub?: string }>();
  const insets = useEdges();

  const catalogCat = CATALOG.find((c) => c.id === slug);
  const selectedSub = catalogCat?.subcategories.find((s) => s.id === sub);
  const alias = ALIASES[slug];

  const showSubs = Boolean(catalogCat && !selectedSub);
  const specsKey = selectedSub?.types[0]?.specs ?? alias?.specs ?? slug;

  const searchCategory: GearCategory | undefined = selectedSub
    ? selectedSub.types[0]?.gear !== 'other' && selectedSub.types[0]?.gear !== 'accessories'
      ? selectedSub.types[0]?.gear
      : undefined
    : catalogCat
      ? slug === 'networking'
        ? 'networking'
        : slug === 'audio-video'
          ? 'audio_video'
          : undefined
      : alias
        ? undefined
        : (slug as GearCategory);

  const searchQuery = selectedSub
    ? searchCategory
      ? undefined
      : selectedSub.label
    : catalogCat
      ? searchCategory
        ? undefined
        : catalogCat.label
      : alias?.query;

  const input = useMemo(
    () => ({ ...(searchCategory ? { category: searchCategory } : {}), ...(searchQuery ? { query: searchQuery } : {}), limit: 200 }),
    [searchCategory, searchQuery],
  );
  const { data } = useSearchListings(input);

  const title = catalogCat?.label ?? alias?.title ?? slug.charAt(0).toUpperCase() + slug.slice(1).replace('_', ' ');

  const brands = useMemo(() => {
    const listed = (data ?? [])
      .map((l) => l.gearItem?.brand)
      .filter((b): b is string => Boolean(b));
    const catalogBrands = Object.keys(BRANDS[specsKey] ?? {});
    return [...new Set([...listed, ...catalogBrands])].sort();
  }, [data, specsKey]);

  const results = (brand?: string) =>
    router.push({
      pathname: '/search',
      params: {
        ...(searchCategory ? { category: searchCategory } : {}),
        ...(searchQuery ? { query: searchQuery } : {}),
        ...(brand ? { brand } : {}),
      },
    });

  const openSub = (subId: string) =>
    router.push({ pathname: '/category/[slug]', params: { slug, sub: subId } });

  const rows: { label: string; onPress: () => void }[] = showSubs
    ? [
        { label: `All ${title}`, onPress: () => results() },
        ...(catalogCat?.subcategories ?? []).map((s) => ({ label: s.label, onPress: () => openSub(s.id) })),
      ]
    : [
        { label: 'All brands', onPress: () => results() },
        ...brands.map((b) => ({ label: b, onPress: () => results(b) })),
      ];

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
          <Text style={s.crumb} onPress={selectedSub ? () => router.push({ pathname: '/category/[slug]', params: { slug } }) : undefined}>
            {title}
          </Text>
          {selectedSub ? <Text style={s.crumb}>› {selectedSub.label}</Text> : null}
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
