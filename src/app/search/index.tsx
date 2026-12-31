import { Sheet } from '../../components/motion';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Platform, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { router, useLocalSearchParams } from 'expo-router';
import { Icon } from '../../features/market/Icon';
import { useEdges } from '../../theme/edges';
import { useSearchListings, useSavedListings, useSetSaved } from '../../hooks/useListings';
import { useDeferredReady } from '../../hooks/useDeferredReady';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { useLocationStore } from '../../stores/useLocationStore';
import { useRentalDraftStore } from '../../stores/useRentalDraftStore';
import { useRecentSearchStore } from '../../stores/useRecentSearchStore';
import { isInCity } from '../../constants/cities';
import { ROUTES } from '../../constants/routes';
import { getAnalyticsService } from '../../services/analytics';
import { ob, font } from '../../features/onboarding/ui';
import { FiltersPill, GRADE_COLORS, page, PrimaryButton, ResultCard, RoundButton, goBack } from '../../features/market/ui';
import { LAPTOP_SERIES } from '../../features/market/series';
import { CityPicker } from '../../components/ui/CityPicker';
import { RentalCalendar } from '../../components/rental/RentalCalendar';
import { ErrorState } from '../../components/feedback/ErrorState';
import { EmptyState } from '../../components/feedback/EmptyState';
import { SearchResultsSkeleton } from '../../components/feedback/ScreenSkeletons';
import type { GearCategory, GearCondition } from '../../types/gear';
import type { Listing } from '../../types/listing';
import type { ListingSortOption } from '../../types/search';
import { createStyles, z } from '../../theme/scale';
import { fill, glass, shadows } from '../../theme/figma';
import { colors } from '../../theme/colors';

const SORTS: { value: ListingSortOption; label: string }[] = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'lowest_price', label: 'Lowest price' },
  { value: 'lowest_deposit', label: 'Lowest deposit' },
  { value: 'highest_rated', label: 'Highest rated' },
  { value: 'recently_added', label: 'Newest' },
];

interface Filters {
  min: string;
  max: string;
  grades: GearCondition[];
}
const NO_FILTERS: Filters = { min: '', max: '', grades: [] };

/** Rupees typed by a person, as paisa. */
const paisa = (text: string) => (text ? Number(text) * 100 : undefined);

export default function SearchScreen() {
  const params = useLocalSearchParams<{
    query?: string;
    category?: GearCategory;
    series?: string;
    brand?: string;
    filters?: string;
  }>();
  const insets = useEdges();
  const { width } = useWindowDimensions();
  const { user, isAuthenticated } = useAuthContext();
  const userId = isAuthenticated ? (user?.id ?? '') : '';
  const { data: savedList } = useSavedListings(userId);
  const setSaved = useSetSaved(userId);
  const savedIds = useMemo(() => new Set((savedList ?? []).map((x) => x.id)), [savedList]);
  const { city } = useLocationStore();
  const addSearch = useRecentSearchStore((s) => s.add);
  const [text, setText] = useState(params.query ?? '');
  const [query, setQuery] = useState(params.query ?? '');
  const [sort, setSort] = useState<ListingSortOption>('recommended');
  const [sorting, setSorting] = useState(false);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [filtering, setFiltering] = useState(params.filters === '1');

  useEffect(() => {
    setText(params.query ?? '');
    setQuery(params.query ?? '');
  }, [params.query]);

  const input = useMemo(
    () => ({ query: query || undefined, category: params.category, sort, limit: 200 }),
    [query, params.category, sort],
  );
  const ready = useDeferredReady();
  const { data, isLoading, isError, refetch } = useSearchListings(input);

  const base = useMemo(() => {
    const series = LAPTOP_SERIES.find((x) => x.key === params.series);
    return (data ?? []).filter(
      (l) =>
        isInCity(l.pickupArea, city) &&
        (!series || series.match.test(l.gearItem?.name ?? '')) &&
        (!params.brand || l.gearItem?.brand?.toLowerCase() === params.brand.toLowerCase()),
    );
  }, [data, city, params.series, params.brand]);

  const apply = (list: Listing[], f: Filters) =>
    list.filter((l) => {
      const min = paisa(f.min);
      const max = paisa(f.max);
      return (
        (min === undefined || l.dailyPrice >= min) &&
        (max === undefined || l.dailyPrice <= max) &&
        (f.grades.length === 0 || (l.gearItem && f.grades.includes(l.gearItem.condition)))
      );
    });

  const results = apply(base, filters);
  const activeCount = (filters.min ? 1 : 0) + (filters.max ? 1 : 0) + (filters.grades.length ? 1 : 0);
  const columns = width >= 1100 ? 3 : width >= 700 ? 2 : 1;
  const title = query || params.brand || LAPTOP_SERIES.find((x) => x.key === params.series)?.label || params.category;

  const submit = () => {
    const q = text.trim();
    setQuery(q);
    if (q) {
      addSearch(q);
      getAnalyticsService().trackEvent({ name: 'search_submitted', params: { query: q } });
    }
  };

  const open = (listing: Listing) => {
    getAnalyticsService().trackEvent({
      name: 'listing_viewed',
      params: { listingId: listing.id, categoryId: '', listingType: 'item', source: 'search' },
    });
    router.push(ROUTES.LISTING(listing.id));
  };

  const toggleSaved = useCallback(
    (id: string) => {
      if (!isAuthenticated) {
        router.push(ROUTES.AUTH.SIGN_IN);
        return;
      }
      setSaved.mutate({ listingId: id, saved: !savedIds.has(id) });
    },
    [isAuthenticated, savedIds, setSaved],
  );

  const renderResult = useCallback(
    ({ item: listing }: { item: Listing }) => (
      <View style={{ flex: 1, maxWidth: `${100 / columns}%`, padding: z(8) }}>
        <ResultCard
          listing={listing}
          saved={savedIds.has(listing.id)}
          onPress={() => open(listing)}
          onToggleSave={() => toggleSaved(listing.id)}
          onEdit={listing.ownerId === userId ? () => router.push(ROUTES.OWNER.EDIT_LISTING(listing.id)) : undefined}
        />
      </View>
    ),
    [columns, open, savedIds, toggleSaved, userId],
  );

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <View style={s.top}>
        <RoundButton small icon="chevronLeft" label="Back" onPress={goBack} />
        <FiltersPill onPress={() => setFiltering(true)} count={activeCount} />
      </View>
      <View style={s.search}>
        <Icon name="magnifyingglass" box={18} color={ob.secondary} />
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={submit}
          returnKeyType="search"
          placeholder="Search laptops, projectors..."
          placeholderTextColor={ob.secondary}
          accessibilityLabel="Search"
          style={s.input}
        />
        {text ? (
          <Pressable feel="icon"
            onPress={() => {
              setText('');
              setQuery('');
            }}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <Icon name="xmarkCircleFill" box={18} color={colors.textDisabled} />
          </Pressable>
        ) : null}
      </View>
      <View style={s.meta}>
        <Text style={s.count} numberOfLines={1}>
          {results.length} result{results.length === 1 ? '' : 's'}
          {title ? ` for "${title}"` : ''}
        </Text>
        <Pressable feel="chip" style={s.sort} hitSlop={8} onPress={() => setSorting(true)} accessibilityRole="button">
          <Text style={s.sortText}>
            <Text style={{ color: ob.secondary }}>Sort: </Text>
            {SORTS.find((o) => o.value === sort)?.label}
          </Text>
          <Icon name={sorting ? 'chevronUp' : 'chevronDown'} box={13} color={ob.text} />
        </Pressable>
      </View>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !ready || isLoading ? (
        <SearchResultsSkeleton columns={columns} />
      ) : (
        <FlatList
          key={columns}
          data={results}
          numColumns={columns}
          keyExtractor={(item) => item.id}
          renderItem={renderResult}
          contentContainerStyle={s.list}
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title="No matching equipment"
              description="Try another keyword or clear your filters."
              actionLabel={activeCount > 0 || query ? 'Clear filters' : 'Browse categories'}
              onAction={() => {
                if (activeCount > 0 || query) {
                  setText('');
                  setQuery('');
                  setFilters(NO_FILTERS);
                } else {
                  router.push('/browse');
                }
              }}
            />
          }
          removeClippedSubviews={Platform.OS === 'android'}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={5}
        />
      )}

      <Sheet visible={sorting} onClose={() => setSorting(false)}>
        <View style={[s.sortSheet, { paddingBottom: insets.bottom }]}>
          <View style={s.grabber} />
          <Text style={s.sortSheetTitle}>Sort by</Text>
          <ScrollView style={{ flexGrow: 0 }}>
            {SORTS.map((o) => {
              const selected = o.value === sort;
              return (
                <Pressable
                  key={o.value}
                  feel="row"
                  style={s.sortOption}
                  onPress={() => {
                    setSort(o.value);
                    setSorting(false);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={o.label}
                >
                  <Text style={[s.sortOptionText, selected && { color: ob.blue, fontFamily: font.semiBold }]}>{o.label}</Text>
                  {selected ? <Icon name="check" box={16} color={ob.blue} /> : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </Sheet>

      <FiltersSheet
        visible={filtering}
        value={filters}
        countFor={(f) => apply(base, f).length}
        onClose={() => setFiltering(false)}
        onApply={(f) => {
          setFilters(f);
          setFiltering(false);
        }}
      />
    </View>
  );
}

function FiltersSheet({
  visible,
  value,
  countFor,
  onClose,
  onApply,
}: {
  visible: boolean;
  value: Filters;
  countFor: (f: Filters) => number;
  onClose: () => void;
  onApply: (f: Filters) => void;
}) {
  const insets = useEdges();
  const { city, setCity } = useLocationStore();
  const draft = useRentalDraftStore();
  const [f, setF] = useState(value);
  const [pickingCity, setPickingCity] = useState(false);
  const [pickingDates, setPickingDates] = useState(false);

  useEffect(() => {
    if (visible) setF(value);
  }, [visible, value]);

  const money = (key: 'min' | 'max', placeholder: string) => (
    <TextInput
      value={f[key]}
      onChangeText={(t) => setF({ ...f, [key]: t.replace(/\D/g, '') })}
      keyboardType="number-pad"
      placeholder={placeholder}
      placeholderTextColor={ob.secondary}
      accessibilityLabel={placeholder}
      style={[s.field, s.number]}
    />
  );
  const count = countFor(f);

  return (
    <Sheet visible={visible} onClose={onClose}>
        <View style={s.sheet}>
          <CityPicker visible={pickingCity} selected={city} onSelect={setCity} onClose={() => setPickingCity(false)} />
          <ScrollView contentContainerStyle={{ paddingTop: z(10), paddingHorizontal: z(20), gap: z(14), paddingBottom: Math.max(insets.bottom, z(32)) }}>
            <View style={s.grabber} />
            <View style={s.spread}>
              <Text style={s.sheetTitle}>Filters</Text>
              <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close">
                <Icon name="xmarkCircleFill" color={colors.textDisabled} />
              </Pressable>
            </View>

            <View style={s.section}>
              <Text style={s.label}>Location</Text>
              <Pressable feel="chip" style={[s.field, s.row, { paddingHorizontal: z(14) }]} onPress={() => setPickingCity(true)} accessibilityRole="button">
                <Icon name="location" box={16} color={ob.blue} />
                <Text style={[s.input, { flex: 1 }]}>{city ?? 'All cities'}</Text>
                <Icon name="chevronDown" box={14} color={ob.secondary} />
              </Pressable>
            </View>
            <View style={s.section}>
              <Text style={s.label}>Daily Price (PKR)</Text>
              <View style={s.range}>
                <View style={{ flex: 1 }}>{money('min', 'Rs. Min')}</View>
                <Text style={s.dash}>–</Text>
                <View style={{ flex: 1 }}>{money('max', 'Rs. Max')}</View>
              </View>
            </View>
            <View style={s.section}>
              <Text style={s.label}>Dates</Text>
              <View style={s.range}>
                {(['From', 'To'] as const).map((side, i) => (
                  <React.Fragment key={side}>
                    {i === 1 ? <Text style={s.dash}>–</Text> : null}
                    <Pressable feel="chip"
                      style={[s.field, s.row, { flex: 1 }]}
                      onPress={() => setPickingDates((v) => !v)}
                      accessibilityRole="button"
                      accessibilityLabel={`${side} date`}
                    >
                      <Icon name="calendar" box={15} size={18} color={ob.secondary} />
                      <Text style={[s.input, !(i === 0 ? draft.startDate : draft.endDate) && { color: ob.secondary }]}>
                      {(i === 0 ? draft.startDate : draft.endDate) || side}
                    </Text>
                    </Pressable>
                  </React.Fragment>
                ))}
              </View>
              {pickingDates ? (
                <RentalCalendar
                  startDate={draft.startDate ?? ''}
                  endDate={draft.endDate ?? ''}
                  onChange={(start, end) => draft.setDates(start, end)}
                />
              ) : null}
            </View>
            <View style={s.section}>
              <Text style={s.label}>Grade</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
                {([null, 'b', 'a', 'c'] as const).map((grade) => {
                  const on = grade ? f.grades.includes(grade) : f.grades.length === 0;
                  const color = grade ? GRADE_COLORS[grade] : { fg: ob.secondary, bg: ob.field };
                  return (
                    <Pressable feel="chip"
                      key={grade ?? 'all'}
                      onPress={() =>
                        setF({
                          ...f,
                          grades: !grade ? [] : on ? f.grades.filter((g) => g !== grade) : [...f.grades, grade],
                        })
                      }
                      style={[s.grade, { backgroundColor: color.bg, borderColor: on && grade ? color.fg : 'transparent' }]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                    >
                      <Text style={[s.gradeText, { color: color.fg }]}>
                        {grade ? `Grade ${grade.toUpperCase()}` : 'All Grades'}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={s.range}>
              <Pressable
                style={s.clear}
                onPress={() => {
                  setF(NO_FILTERS);
                  draft.setDates('', '');
                }}
                accessibilityRole="button"
              >
                <Text style={s.clearText}>Clear all</Text>
              </Pressable>
              <PrimaryButton
                title={`Show ${count} result${count === 1 ? '' : 's'}`}
                onPress={() => onApply(f)}
                style={{ width: z(200) }}
              />
            </View>
          </ScrollView>
        </View>
    </Sheet>
  );
}

const s = createStyles({
  root: { flex: 1, backgroundColor: page },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 14,
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 999,
    ...fill.control,
    ...shadows.soft,
    ...glass(8),
  },
  number: { ...({ outlineStyle: 'none' } as object), width: '100%', fontFamily: font.regular, fontSize: 14, color: ob.text },
  input: { ...({ outlineStyle: 'none' } as object), flex: 1, minWidth: 0, fontFamily: font.medium, fontSize: 14, color: ob.text },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingTop: 14 },
  stickyBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 8, backgroundColor: page },
  count: { flex: 1, fontFamily: font.medium, fontSize: 13, color: ob.secondary },
  sort: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 28, paddingHorizontal: 10, borderRadius: 999, ...fill.control, ...shadows.soft, ...glass(8) },
  sortText: { fontFamily: font.medium, fontSize: 12, color: ob.text },
  sortSheet: { width: '100%', maxWidth: 480, maxHeight: '70%', alignSelf: 'center', paddingTop: 10, paddingHorizontal: 20, gap: 10, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: ob.white },
  sortSheetTitle: { fontFamily: font.bold, fontSize: 17, lineHeight: 21, color: ob.text },
  sortOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 46, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: '#F0F0F3' },
  sortOptionText: { flexShrink: 1, fontFamily: font.medium, fontSize: 14, lineHeight: 18, color: ob.text },
  list: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 32 },
  empty: { width: '100%', textAlign: 'center', marginTop: 48, fontFamily: font.regular, fontSize: 13, color: ob.secondary },
  sheet: { width: '100%', maxWidth: 480, maxHeight: '90%', alignSelf: 'center', backgroundColor: ob.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, ...shadows.sheet },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border },
  section: { gap: 8 },
  spread: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetTitle: { fontFamily: font.bold, fontSize: 19, color: ob.text },
  label: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 17, color: ob.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  range: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  field: { height: 44, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: ob.border, backgroundColor: ob.field },
  dash: { fontFamily: font.medium, fontSize: 14, color: ob.secondary },
  grade: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 23, paddingHorizontal: 10, borderRadius: 999, borderWidth: 1 },
  gradeText: { fontFamily: font.semiBold, fontSize: 12 },
  clear: { flex: 1, height: 48, paddingHorizontal: 16, borderRadius: 12, ...fill.quiet, ...shadows.chip, ...glass(10), alignItems: 'center', justifyContent: 'center' },
  clearText: { fontFamily: font.medium, fontSize: 15, color: ob.text },
});
