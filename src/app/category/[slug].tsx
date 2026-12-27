/**
 * Categories > category > equipment type > brand (Figma "Laptops" and "Business
 * laptops"). Laptops also offer their kinds before the brands.
 */
import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Icon, type IconName } from '../../features/market/Icon';
import { useEdges } from '../../theme/edges';
import { useSearchListings } from '../../hooks/useListings';
import { ob, font } from '../../features/onboarding/ui';
import { RoundButton, goBack, page } from '../../features/market/ui';
import { LAPTOP_SERIES, inSeries } from '../../features/market/series';
import { findCategory, findType, typeIdOf } from '../../constants/catalog';
import { createStyles } from '../../theme/scale';

interface Row {
  label: string;
  icon?: IconName;
  /** How many listings it leads to. */
  count: number;
  onPress: () => void;
}

export default function CategoryScreen() {
  const { slug, series } = useLocalSearchParams<{ slug: string; series?: string }>();
  const insets = useEdges();
  const input = useMemo(() => ({ category: slug, limit: 500 }), [slug]);
  const { data } = useSearchListings(input);

  const category = findCategory(slug);
  const found = findType(slug);
  const title = category?.label ?? found?.type.label ?? slug;
  const kind = LAPTOP_SERIES.find((x) => x.key === series);

  const rows: Row[] = useMemo(() => {
    const listings = data ?? [];
    const results = (params: Record<string, string>) =>
      router.push({ pathname: '/search', params: { category: slug, ...params } });
    const open = (id: string, kindKey?: string) =>
      router.push({ pathname: '/category/[slug]', params: kindKey ? { slug: id, series: kindKey } : { slug: id } });

    if (category) {
      return [
        { label: `All ${category.label.toLowerCase()}`, count: listings.length, onPress: () => results({}) },
        ...category.types.map((t) => ({
          label: t.label,
          icon: t.icon,
          count: listings.filter((l) => typeIdOf(l.gearItem) === t.id).length,
          onPress: () => open(t.id),
        })),
      ];
    }

    const shown = listings.filter((l) => !kind || inSeries(kind, l.gearItem));
    const all: Row = {
      label: `All ${title.toLowerCase()}`,
      count: shown.length,
      onPress: () => results(kind ? { series: kind.key } : {}),
    };
    if (slug === 'laptops' && !kind) {
      return [
        all,
        ...LAPTOP_SERIES.map((x) => ({
          label: x.label,
          count: listings.filter((l) => inSeries(x, l.gearItem)).length,
          onPress: () => open(slug, x.key),
        })),
      ];
    }
    const brands = [...new Set(shown.map((l) => l.gearItem?.brand).filter((b): b is string => Boolean(b)))].sort();
    return [
      all,
      ...brands.map((brand) => ({
        label: brand,
        count: shown.filter((l) => l.gearItem?.brand === brand).length,
        onPress: () => results({ brand, ...(kind ? { series: kind.key } : {}) }),
      })),
    ];
  }, [data, category, kind, slug, title]);

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={s.content}>
        <RoundButton small icon="chevronLeft" label="Back" onPress={goBack} />
        <View style={s.crumbs}>
          <Text style={s.crumb} onPress={() => router.push('/browse')}>
            Categories
          </Text>
          {found ? (
            <>
              <Text style={s.crumb}>›</Text>
              <Text style={s.crumb} onPress={() => router.push({ pathname: '/category/[slug]', params: { slug: found.category.id } })}>
                {found.category.label}
              </Text>
            </>
          ) : null}
          <Text style={s.crumb}>›</Text>
          <Text style={s.crumb}>{title}</Text>
          {kind ? <Text style={s.crumb}>› {kind.label}</Text> : null}
        </View>
        {rows.map((row) => (
          <Pressable feel="row" key={row.label} onPress={row.onPress} style={({ pressed }) => [s.row, pressed && s.pressed]} accessibilityRole="button" accessibilityLabel={`${row.label}, ${row.count} listed`}>
            {({ pressed }) => (
              <>
                {row.icon ? <Icon name={row.icon} color={pressed ? ob.blue : ob.secondary} /> : null}
                <Text style={[s.label, pressed && s.labelOn]} numberOfLines={1}>{row.label}</Text>
                <Text style={s.count}>{row.count}</Text>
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 52, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: ob.border, backgroundColor: ob.field },
  pressed: { borderColor: ob.blue, backgroundColor: ob.soft },
  labelOn: { fontFamily: font.bold, color: ob.blue },
  label: { flex: 1, fontFamily: font.medium, fontSize: 15, color: ob.text },
  count: { fontFamily: font.regular, fontSize: 12, color: ob.secondary },
});
