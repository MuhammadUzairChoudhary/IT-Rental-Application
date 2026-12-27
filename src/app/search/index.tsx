import { Sheet } from '../../components/motion';
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { router, useLocalSearchParams } from 'expo-router';
import { Icon } from '../../features/market/Icon';
import { useEdges } from '../../theme/edges';
import { useSearchListings } from '../../hooks/useListings';
import { useLocationStore } from '../../stores/useLocationStore';
import { useRentalDraftStore } from '../../stores/useRentalDraftStore';
import { useRecentSearchStore } from '../../stores/useRecentSearchStore';
import { isInCity } from '../../constants/cities';
import { ROUTES } from '../../constants/routes';
import { getAnalyticsService } from '../../services/analytics';
import { ob, font } from '../../features/onboarding/ui';
import { FiltersPill, GRADE_COLORS, page, PrimaryButton, ResultCard, RoundButton, goBack } from '../../features/market/ui';
import { LAPTOP_SERIES, inSeries } from '../../features/market/series';
import { CATALOG, findCategory, findType, typeIdOf } from '../../constants/catalog';
import { Select } from '../../features/addItem/ui';
import { CityPicker } from '../../components/ui/CityPicker';
import { RentalCalendar } from '../../components/rental/RentalCalendar';
import { ErrorState } from '../../components/feedback/ErrorState';
import type { GearCondition } from '../../types/gear';
import type { Listing } from '../../types/listing';
import type { ListingSortOption } from '../../types/search';
import { createStyles, z } from '../../theme/scale';
import { fill, glass, shadows } from '../../theme/figma';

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
  /** A category or an equipment type id; empty for everything. */
  category: string;
  brand: string;
  specs: Record<string, string>;
}
const NO_FILTERS: Filters = { min: '', max: '', grades: [], category: '', brand: '', specs: {} };

/** Rupees typed by a person, as paisa. */
const paisa = (text: string) => (text ? Number(text) * 100 : undefined);

export default function SearchScreen() {
  const params = useLocalSearchParams<{
    query?: string;
    category?: string;
    series?: string;
    brand?: string;
    filters?: string;
  }>();
  const insets = useEdges();
  const { width } = useWindowDimensions();
  const { city } = useLocationStore();
  const addSearch = useRecentSearchStore((s) => s.add);
  const [text, setText] = useState(params.query ?? '');
  const [query, setQuery] = useState(params.query ?? '');
  const [sort, setSort] = useState<ListingSortOption>('recommended');
  const [sorting, setSorting] = useState(false);
  const [filters, setFilters] = useState<Filters>(() => ({
    ...NO_FILTERS,
    category: params.category ?? '',
    brand: params.brand ?? '',
  }));
  const [filtering, setFiltering] = useState(params.filters === '1');

  useEffect(() => {
    setText(params.query ?? '');
    setQuery(params.query ?? '');
  }, [params.query]);

  const input = useMemo(
    () => ({ query: query || undefined, sort, limit: 500 }),
    [query, sort],
  );
  const { data, isLoading, isError, refetch } = useSearchListings(input);

  const base = useMemo(() => {
    const series = LAPTOP_SERIES.find((x) => x.key === params.series);
    return (data ?? []).filter(
      (l) =>
        isInCity(l.pickupArea, city) &&
        (!series || inSeries(series, l.gearItem)),
    );
  }, [data, city, params.series]);

  const apply = (list: Listing[], f: Filters) =>
    list.filter((l) => {
      const min = paisa(f.min);
      const max = paisa(f.max);
      return (
        (min === undefined || l.dailyPrice >= min) &&
        (max === undefined || l.dailyPrice <= max) &&
        (f.grades.length === 0 || (l.gearItem && f.grades.includes(l.gearItem.condition))) &&
        inCategory(l, f.category) &&
        (!f.brand || l.gearItem?.brand?.toLowerCase() === f.brand.toLowerCase()) &&
        Object.entries(f.specs).every(([key, value]) => !value || String(l.gearItem?.specifications?.[key] ?? '') === value)
      );
    });

  const results = apply(base, filters);
  const activeCount =
    [filters.min, filters.max, filters.category, filters.brand, ...Object.values(filters.specs)].filter(Boolean).length +
    (filters.grades.length ? 1 : 0);
  const columns = width >= 1100 ? 3 : width >= 700 ? 2 : 1;
  const title =
    query ||
    filters.brand ||
    LAPTOP_SERIES.find((x) => x.key === params.series)?.label ||
    (findType(filters.category)?.type.label ?? findCategory(filters.category)?.label);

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
          placeholder="Search any IT equipment..."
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
            <Icon name="xmarkCircleFill" box={18} color="#8E8E93" />
          </Pressable>
        ) : null}
      </View>
      <View style={s.meta}>
        <Text style={s.count} numberOfLines={1}>
          {results.length} result{results.length === 1 ? '' : 's'}
          {title ? ` for "${title}"` : ''}
        </Text>
        <Pressable feel="chip" style={s.sort} onPress={() => setSorting((v) => !v)} accessibilityRole="button">
          <Text style={s.sortText}>
            <Text style={{ color: ob.secondary }}>Sort: </Text>
            {SORTS.find((o) => o.value === sort)?.label}
          </Text>
          <Icon name={sorting ? 'chevronUp' : 'chevronDown'} box={13} color={ob.text} />
        </Pressable>
      </View>
      {sorting ? (
        <View style={s.sortMenu}>
          {SORTS.map((o) => (
            <Pressable feel="row"
              key={o.value}
              style={s.sortItem}
              onPress={() => {
                setSort(o.value);
                setSorting(false);
              }}
              accessibilityRole="button"
            >
              <Text style={[s.sortItemText, o.value === sort && { color: ob.blue }]}>{o.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <ScrollView contentContainerStyle={s.list}>
        {isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : isLoading ? (
          <Text style={s.empty}>Searching...</Text>
        ) : results.length === 0 ? (
          <Text style={s.empty}>No results. Try another word or clear the filters.</Text>
        ) : (
          results.map((listing) => (
            <View key={listing.id} style={{ width: `${100 / columns}%`, padding: z(7) }}>
              <ResultCard listing={listing} onPress={() => open(listing)} />
            </View>
          ))
        )}
      </ScrollView>

      <FiltersSheet
        visible={filtering}
        value={filters}
        countFor={(f) => apply(base, f).length}
        listingsFor={(f) => apply(base, { ...f, brand: '', specs: {} })}
        onClose={() => setFiltering(false)}
        onApply={(f) => {
          setFilters(f);
          setFiltering(false);
        }}
      />
    </View>
  );
}

/** True when the listing is of this type, or of a type in this category. */
function inCategory(listing: Listing, id: string) {
  if (!id) return true;
  const type = typeIdOf(listing.gearItem);
  return type === id || findType(type)?.category.id === id;
}

function FiltersSheet({
  visible,
  value,
  countFor,
  listingsFor,
  onClose,
  onApply,
}: {
  visible: boolean;
  value: Filters;
  countFor: (f: Filters) => number;
  /** What the brand and spec choices are drawn from. */
  listingsFor: (f: Filters) => Listing[];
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

  const type = findType(f.category)?.type;
  const group = findType(f.category)?.category ?? findCategory(f.category);
  const pool = listingsFor(f);
  const distinct = (values: unknown[]) => [...new Set(values.filter(Boolean).map(String))].sort();
  const pick = (label: string, value: string, options: string[], onChange: (v: string) => void, any = 'Any') => (
    <View key={label} style={s.section}>
      <Text style={s.label}>{label}</Text>
      <Select label={label} value={value} options={options} clear={any} onChange={onChange} />
    </View>
  );

  return (
    <Sheet visible={visible} onClose={onClose}>
        <View style={s.sheet}>
          <CityPicker visible={pickingCity} selected={city} onSelect={setCity} onClose={() => setPickingCity(false)} />
          <ScrollView contentContainerStyle={{ paddingTop: z(10), paddingHorizontal: z(20), gap: z(14), paddingBottom: Math.max(insets.bottom, z(32)) }}>
            <View style={s.grabber} />
            <View style={s.spread}>
              <Text style={s.sheetTitle}>Filters</Text>
              <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close">
                <Icon name="xmarkCircleFill" color="#8E8E93" />
              </Pressable>
            </View>

            {pick(
              'Category',
              group?.label ?? '',
              CATALOG.map((c) => c.label),
              (label) => setF({ ...f, category: CATALOG.find((c) => c.label === label)?.id ?? '', brand: '', specs: {} }),
              'All categories',
            )}
            {group
              ? pick(
                  'Equipment type',
                  type?.label ?? '',
                  group.types.map((t) => t.label),
                  (label) => setF({ ...f, category: group.types.find((t) => t.label === label)?.id ?? group.id, brand: '', specs: {} }),
                  `All ${group.label.toLowerCase()}`,
                )
              : null}
            {pick('Brand', f.brand, distinct(pool.map((l) => l.gearItem?.brand)), (brand) => setF({ ...f, brand }))}
            {type?.fields.map((field) => {
              const listed = distinct(pool.map((l) => l.gearItem?.specifications?.[field.key]));
              return listed.length
                ? pick(field.label, f.specs[field.key] ?? '', listed, (v) => setF({ ...f, specs: { ...f.specs, [field.key]: v } }))
                : null;
            })}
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
  count: { flex: 1, fontFamily: font.medium, fontSize: 13, color: ob.secondary },
  sort: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 28, paddingHorizontal: 10, borderRadius: 999, ...fill.control, ...shadows.soft, ...glass(8) },
  sortText: { fontFamily: font.medium, fontSize: 12, color: ob.text },
  sortMenu: { alignSelf: 'flex-end', marginRight: 20, marginTop: 4, borderRadius: 12, borderWidth: 1, borderColor: ob.border, backgroundColor: ob.white, minWidth: 170 },
  sortItem: { paddingHorizontal: 14, paddingVertical: 10 },
  sortItemText: { fontFamily: font.semiBold, fontSize: 13, color: ob.text },
  list: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 13, paddingTop: 7, paddingBottom: 32 },
  empty: { width: '100%', textAlign: 'center', marginTop: 48, fontFamily: font.regular, fontSize: 13, color: ob.secondary },
  sheet: { width: '100%', maxWidth: 480, maxHeight: '90%', alignSelf: 'center', backgroundColor: ob.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, ...shadows.sheet },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: '#D1D1D6' },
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
