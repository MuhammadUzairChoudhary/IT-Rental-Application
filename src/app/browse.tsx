import React, { useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { ActiveFill, Tap as Pressable } from '../components/motion';
import { router } from 'expo-router';
import { Icon } from '../features/market/Icon';
import { Categories, HomeLayout, home } from '../features/home/ui';
import { ob, font } from '../features/onboarding/ui';
import { FiltersPill } from '../features/market/ui';
import { useRecentSearchStore } from '../stores/useRecentSearchStore';
import { useSearchListings } from '../hooks/useListings';
import { getAnalyticsService } from '../services/analytics';
import { createStyles } from '../theme/scale';
import { fill, shadows } from '../theme/figma';
import { colors } from '../theme/colors';

export default function BrowseScreen() {
  const [query, setQuery] = useState('');
  const { searches, add, remove } = useRecentSearchStore();
  const input = useMemo(() => ({ limit: 200 }), []);
  const { data } = useSearchListings(input);
  const typed = query.trim().toLowerCase();

  // Suggestions come from what is actually listed: item names, then brands.
  const suggestions = useMemo(() => {
    if (!typed) return [];
    const words = (data ?? []).flatMap((l) => [l.gearItem?.name, l.gearItem?.brand]);
    return [...new Set(words.filter((w): w is string => Boolean(w?.toLowerCase().includes(typed))))].slice(0, 6);
  }, [data, typed]);

  const categoryOf = (word: string) => {
    const term = word.toLowerCase();
    const hit = (data ?? []).find((l) =>
      [l.gearItem?.name, l.gearItem?.brand].some((w) => w?.toLowerCase().includes(term)),
    );
    const category = hit?.gearItem?.category ?? '';
    return category.charAt(0).toUpperCase() + category.slice(1).replace('_', ' ');
  };

  const search = (text: string) => {
    const q = text.trim();
    if (!q) return;
    add(q);
    getAnalyticsService().trackEvent({ name: 'search_submitted', params: { query: q } });
    router.push({ pathname: '/search', params: { query: q } });
  };

  return (
    <HomeLayout back right={typed ? <View /> : <FiltersPill onPress={() => router.push({ pathname: '/search', params: { filters: '1' } })} />}>
      <View style={home.search}>
        <ActiveFill on={Boolean(typed)} fill={local.typing} />
        <Icon name="magnifyingglass" box={18} color={ob.secondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => search(query)}
          returnKeyType="search"
          autoFocus
          placeholder="Search laptops, projectors..."
          placeholderTextColor={ob.secondary}
          accessibilityLabel="Search"
          style={home.searchText}
        />
        {query ? (
          <Pressable feel="icon" onPress={() => setQuery('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
            <Icon name="xmarkCircleFill" box={18} color={colors.textDisabled} />
          </Pressable>
        ) : null}
      </View>

      {typed ? (
        <View>
          <Text style={local.label}>Suggestions</Text>
          {(suggestions.length ? suggestions : [query.trim()]).map((word) => (
            <Pressable feel="row" key={word} style={local.row} onPress={() => search(word)} accessibilityRole="button">
              <Icon name="magnifyingglass" box={18} color={ob.secondary} />
              <Text style={local.text} numberOfLines={1}>
                {word}
              </Text>
              <Icon name="arrowUpRight" box={16} color={ob.secondary} />
            </Pressable>
          ))}
        </View>
      ) : (
        <>
          <Categories title="Popular categories" single />
          <View>
            {searches.length ? <Text style={local.label}>Recent searches</Text> : null}
            {searches.map((word) => (
              <Pressable feel="row" key={word} style={local.row} onPress={() => search(word)} accessibilityRole="button">
                <Icon name="clock" box={18} color={ob.secondary} />
                <Text style={local.text} numberOfLines={1}>
                  {word}
                </Text>
                <Text style={local.category}>{categoryOf(word)}</Text>
                <Pressable feel="icon" onPress={() => remove(word)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Remove ${word}`}>
                  <Icon name="xmarkCircleFill" box={16} size={18} color={colors.textDisabled} />
                </Pressable>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </HomeLayout>
  );
}

const local = createStyles({
  typing: { ...fill.active, ...shadows.active },
  label: { fontFamily: font.semiBold, fontSize: 15, color: ob.text, paddingHorizontal: 20, paddingBottom: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingVertical: 12, marginBottom: 8 },
  category: { fontFamily: font.regular, fontSize: 12, color: ob.secondary },
  text: { flex: 1, fontFamily: font.medium, fontSize: 15, color: ob.text },
});
