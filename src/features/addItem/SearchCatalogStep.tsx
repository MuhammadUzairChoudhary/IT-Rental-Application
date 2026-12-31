/**
 * Search-first "What are you listing?" step for Add Item.
 * Supports debounced search-as-you-type, recent/popular quick picks,
 * series drilldown sheet, zero-result logging, and catalog item requests.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Sheet, Tap } from '../../components/motion';
import { CATALOG } from '../../constants/catalog';
import { getRepositories } from '../../repositories';
import { useEdges } from '../../theme/edges';
import { shadows } from '../../theme/figma';
import { createStyles, z } from '../../theme/scale';
import { applyCatalogSelection, chooseType, type AddItemDraft } from '../../utils/addItem';
import type { CatalogSearchResult, HighlightRange } from '../../utils/catalogSearch';
import { Icon } from '../market/Icon';
import { font, ob } from '../onboarding/ui';
import { Field, Row, Title, ink, line, muted } from './ui';
import { colors } from '../../theme/colors';

interface Props {
  ownerId: string;
  draft: AddItemDraft;
  change: (patch: Partial<AddItemDraft>) => void;
  go: (step: number, patch?: Partial<AddItemDraft>) => void;
}

function HighlightedText({
  text,
  ranges,
}: {
  text: string;
  ranges?: HighlightRange[];
}) {
  if (!ranges?.length) {
    return (
      <Text style={s.rowTitle} numberOfLines={1}>
        {text}
      </Text>
    );
  }
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  for (let i = 0; i < ranges.length; i++) {
    const r = ranges[i]!;
    if (r.start > cursor) {
      parts.push(<Text key={`t-${i}`}>{text.slice(cursor, r.start)}</Text>);
    }
    parts.push(
      <Text key={`h-${i}`} style={s.highlight}>
        {text.slice(r.start, r.end)}
      </Text>,
    );
    cursor = r.end;
  }
  if (cursor < text.length) {
    parts.push(<Text key="end">{text.slice(cursor)}</Text>);
  }
  return (
    <Text style={s.rowTitle} numberOfLines={1}>
      {parts}
    </Text>
  );
}

function SearchResultRow({
  item,
  onPress,
}: {
  item: CatalogSearchResult;
  onPress: () => void;
}) {
  const badge = item.kind === 'series' ? 'Series' : item.kind === 'type' ? 'Category' : null;
  return (
    <Tap
      feel="row"
      onPress={onPress}
      style={s.resultRow}
      accessibilityRole="button"
      accessibilityLabel={`${item.displayName}, ${item.path}`}
    >
      <View style={s.tile}>
        <Icon name={item.icon} box={18} color={ink} />
      </View>
      <View style={s.resultCopy}>
        <HighlightedText text={item.displayName} ranges={item.highlights} />
        <Text style={s.resultPath} numberOfLines={1}>
          {item.path}
        </Text>
      </View>
      {badge ? (
        <View style={s.badge}>
          <Text style={s.badgeText}>{badge}</Text>
        </View>
      ) : null}
      <Icon name="chevronRight" box={15} color="#9CA3AF" />
    </Tap>
  );
}

export function SearchCatalogStep({ ownerId, draft, change, go }: Props) {
  const [browsing, setBrowsing] = useState(draft.entryMode === 'browse');
  const [query, setQuery] = useState(draft.searchQuery ?? '');
  const [results, setResults] = useState<CatalogSearchResult[]>([]);
  const [quickPicks, setQuickPicks] = useState<{ label: string; items: CatalogSearchResult[] }>({
    label: 'Popular items',
    items: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const [activeSeries, setActiveSeries] = useState<CatalogSearchResult | null>(null);
  const [seriesFilter, setSeriesFilter] = useState('');
  const [requestOpen, setRequestOpen] = useState(false);
  const [reqBrand, setReqBrand] = useState('');
  const [reqModel, setReqModel] = useState('');
  const [reqNote, setReqNote] = useState('');
  const [reqSent, setReqSent] = useState(false);

  const reqSeq = useRef(0);
  const loggedMisses = useRef(new Set<string>());
  const edges = useEdges();

  // Load recent shop models or popular fallback for empty-query state
  useEffect(() => {
    let active = true;
    const repo = getRepositories().catalog;
    (async () => {
      try {
        const recent = ownerId ? await repo.getRecentShopModels(ownerId, 5) : [];
        if (!active) return;
        if (recent.length > 0) {
          setQuickPicks({ label: 'Recently listed', items: recent });
        } else {
          const popular = await repo.getPopularCatalogModels(5);
          if (active) setQuickPicks({ label: 'Popular items', items: popular });
        }
      } catch {
        // Non-fatal; quick picks remain empty
      }
    })();
    return () => {
      active = false;
    };
  }, [ownerId]);

  const trimmed = query.trim();

  // Debounced (~150ms) catalog search with stale-request cancellation
  useEffect(() => {
    if (browsing) return;
    if (trimmed.length < 2) {
      reqSeq.current += 1;
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const seq = ++reqSeq.current;
    setLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        const repo = getRepositories().catalog;
        const hits = await repo.searchCatalogModels(trimmed, 8);
        if (reqSeq.current !== seq) return;
        setResults(hits);
        setLoading(false);
        AccessibilityInfo.announceForAccessibility(
          hits.length === 0
            ? 'No matching items found'
            : `${hits.length} matching ${hits.length === 1 ? 'item' : 'items'}`,
        );
        if (hits.length === 0 && !loggedMisses.current.has(trimmed.toLowerCase())) {
          loggedMisses.current.add(trimmed.toLowerCase());
          repo.logZeroResultQuery(trimmed, ownerId).catch(() => {});
        }
      } catch {
        if (reqSeq.current !== seq) return;
        setLoading(false);
        setError('Offline or unable to search catalog. Please try again.');
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [trimmed, browsing, ownerId, retryTick]);

  const selectResult = useCallback(
    (item: CatalogSearchResult) => {
      if (item.kind === 'series') {
        setSeriesFilter('');
        setActiveSeries(item);
        return;
      }
      go(3, { ...applyCatalogSelection(draft, item), searchQuery: query });
    },
    [draft, go, query],
  );

  const openBrowse = () => {
    setBrowsing(true);
    change({ entryMode: 'browse' });
  };

  const openRequest = () => {
    const parts = trimmed.split(/\s+/);
    setReqBrand(parts[0] ?? '');
    setReqModel(parts.slice(1).join(' '));
    setReqNote('');
    setReqSent(false);
    setRequestOpen(true);
  };

  const submitRequest = async () => {
    if (!reqBrand.trim() || !reqModel.trim()) return;
    try {
      await getRepositories().catalog.requestCatalogItem({
        brand: reqBrand,
        model: reqModel,
        note: reqNote,
        shopId: ownerId,
      });
      setReqSent(true);
    } catch {
      setReqSent(true);
    }
  };

  if (browsing) {
    return (
      <>
        <Title text="What are you listing?" />
        <Tap
          feel="link"
          onPress={() => {
            setBrowsing(false);
            change({ entryMode: 'search' });
          }}
          style={{ alignSelf: 'flex-start' }}
          accessibilityRole="button"
        >
          <Text style={s.link}>← Search catalog instead</Text>
        </Tap>
        {CATALOG.map((category) => {
          const singleSub = category.subcategories.length === 1 ? category.subcategories[0]! : null;
          const singleType = singleSub && singleSub.types.length === 1 ? singleSub.types[0]! : null;
          return (
            <Row
              key={category.id}
              icon={category.icon}
              label={category.label}
              selected={draft.categoryId === category.id}
              onPress={() =>
                singleType
                  ? go(3, { ...chooseType(draft, singleType.id), entryMode: 'browse' })
                  : go(1, {
                      ...(draft.categoryId === category.id
                        ? {}
                        : { categoryId: category.id, subId: null, typeId: null }),
                      entryMode: 'browse',
                    })
              }
            />
          );
        })}
      </>
    );
  }

  const seriesModels = (activeSeries?.seriesModels ?? []).filter((m) =>
    seriesFilter.trim()
      ? m.displayName.toLowerCase().includes(seriesFilter.trim().toLowerCase())
      : true,
  );

  return (
    <>
      <Title text="What are you listing?" />
      <View style={s.search}>
        <Icon name="magnifyingglass" box={18} color={ob.secondary} />
        <TextInput
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            change({ searchQuery: text });
          }}
          autoFocus
          returnKeyType="search"
          placeholder='Try "Dell Latitude 7490", "HP EliteBook", "Epson projector"'
          placeholderTextColor={ob.secondary}
          accessibilityLabel="Search catalog models"
          style={s.searchInput}
        />
        {query.length > 0 ? (
          <Tap
            feel="icon"
            onPress={() => {
              setQuery('');
              change({ searchQuery: '' });
            }}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <Icon name="xmarkCircleFill" box={18} color={colors.textDisabled} />
          </Tap>
        ) : null}
      </View>

      <Tap
        feel="link"
        onPress={openBrowse}
        style={{ alignSelf: 'flex-start' }}
        accessibilityRole="button"
      >
        <Text style={s.link}>Browse categories instead</Text>
      </Tap>

      {trimmed.length >= 2 ? (
        loading ? (
          <View style={s.statusBox}>
            <ActivityIndicator size="small" color={ob.blue} />
            <Text style={s.statusText}>Searching catalog...</Text>
          </View>
        ) : error ? (
          <View style={s.emptyBox}>
            <Text style={s.emptyTitle}>{error}</Text>
            <Tap
              feel="chip"
              onPress={() => setRetryTick((t) => t + 1)}
              style={s.actionBtn}
              accessibilityRole="button"
            >
              <Text style={s.actionBtnText}>Retry</Text>
            </Tap>
          </View>
        ) : results.length > 0 ? (
          <View style={s.list}>
            {results.map((item) => (
              <SearchResultRow key={item.id} item={item} onPress={() => selectResult(item)} />
            ))}
          </View>
        ) : (
          <View style={s.emptyBox}>
            <Text style={s.emptyTitle}>We couldn't find that.</Text>
            <View style={s.emptyActions}>
              <Tap feel="chip" onPress={openBrowse} style={s.actionBtn} accessibilityRole="button">
                <Text style={s.actionBtnText}>Browse categories</Text>
              </Tap>
              <Tap
                feel="chip"
                onPress={openRequest}
                style={[s.actionBtn, s.actionPrimary]}
                accessibilityRole="button"
              >
                <Text style={[s.actionBtnText, { color: ob.white }]}>Request this item</Text>
              </Tap>
            </View>
          </View>
        )
      ) : quickPicks.items.length > 0 ? (
        <View style={s.list}>
          <Text style={s.sectionLabel}>{quickPicks.label}</Text>
          {quickPicks.items.map((item) => (
            <SearchResultRow key={item.id} item={item} onPress={() => selectResult(item)} />
          ))}
        </View>
      ) : null}

      <Sheet visible={Boolean(activeSeries)} onClose={() => setActiveSeries(null)}>
        <View style={[s.sheet, { paddingBottom: edges.bottom }]}>
          <View style={s.grabber} />
          <Text style={s.sheetTitle}>{activeSeries?.displayName.replace(' · all models', '')}</Text>
          <View style={[s.search, { height: z(42) }]}>
            <Icon name="magnifyingglass" box={16} color={ob.secondary} />
            <TextInput
              value={seriesFilter}
              onChangeText={setSeriesFilter}
              placeholder="Filter models..."
              placeholderTextColor={ob.secondary}
              accessibilityLabel="Filter series models"
              style={s.searchInput}
            />
          </View>
          <ScrollView style={{ maxHeight: z(320) }} keyboardShouldPersistTaps="handled">
            <View style={{ gap: z(8) }}>
              {seriesModels.map((m) => (
                <SearchResultRow
                  key={m.id}
                  item={m}
                  onPress={() => {
                    setActiveSeries(null);
                    selectResult(m);
                  }}
                />
              ))}
            </View>
          </ScrollView>
        </View>
      </Sheet>

      <Sheet visible={requestOpen} onClose={() => setRequestOpen(false)}>
        <View style={[s.sheet, { paddingBottom: edges.bottom }]}>
          <View style={s.grabber} />
          <Text style={s.sheetTitle}>Request a catalog item</Text>
          {reqSent ? (
            <View style={{ gap: z(12), paddingVertical: z(8) }}>
              <Text style={s.statusText}>
                Thanks! We've logged your request for {reqBrand} {reqModel}.
              </Text>
              <Tap
                feel="chip"
                onPress={() => setRequestOpen(false)}
                style={[s.actionBtn, s.actionPrimary, { alignSelf: 'flex-start' }]}
                accessibilityRole="button"
              >
                <Text style={[s.actionBtnText, { color: ob.white }]}>Done</Text>
              </Tap>
            </View>
          ) : (
            <View style={{ gap: z(12) }}>
              <Field label="Brand">
                <TextInput
                  value={reqBrand}
                  onChangeText={setReqBrand}
                  placeholder="e.g. Dell"
                  placeholderTextColor={ob.placeholder}
                  style={s.input}
                />
              </Field>
              <Field label="Model">
                <TextInput
                  value={reqModel}
                  onChangeText={setReqModel}
                  placeholder="e.g. Latitude 7490"
                  placeholderTextColor={ob.placeholder}
                  style={s.input}
                />
              </Field>
              <Field label="Note (optional)">
                <TextInput
                  value={reqNote}
                  onChangeText={setReqNote}
                  placeholder="Category or specs"
                  placeholderTextColor={ob.placeholder}
                  style={s.input}
                />
              </Field>
              <Tap
                feel="chip"
                onPress={submitRequest}
                style={[s.actionBtn, s.actionPrimary, { alignSelf: 'flex-start' }]}
                accessibilityRole="button"
              >
                <Text style={[s.actionBtnText, { color: ob.white }]}>Submit request</Text>
              </Tap>
            </View>
          )}
        </View>
      </Sheet>
    </>
  );
}

const s = createStyles({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: line,
    backgroundColor: ob.white,
    ...shadows.card,
  },
  searchInput: {
    flex: 1,
    fontFamily: font.regular,
    fontSize: 15,
    color: ink,
    paddingVertical: 0,
  },
  link: {
    fontFamily: font.medium,
    fontSize: 13.5,
    color: ob.blue,
  },
  sectionLabel: {
    fontFamily: font.semiBold,
    fontSize: 12,
    color: muted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 4,
  },
  list: {
    gap: 8,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 54,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: ob.white,
    borderWidth: 1,
    borderColor: line,
  },
  tile: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceSunken,
  },
  resultCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  rowTitle: {
    fontFamily: font.medium,
    fontSize: 15,
    color: ink,
  },
  highlight: {
    fontFamily: font.bold,
    color: ob.blue,
  },
  resultPath: {
    fontFamily: font.regular,
    fontSize: 12.5,
    color: muted,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: ob.soft,
  },
  badgeText: {
    fontFamily: font.medium,
    fontSize: 11,
    color: ob.blue,
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  statusText: {
    fontFamily: font.regular,
    fontSize: 14,
    color: muted,
  },
  emptyBox: {
    padding: 18,
    borderRadius: 14,
    backgroundColor: ob.white,
    borderWidth: 1,
    borderColor: line,
    gap: 12,
    alignItems: 'flex-start',
  },
  emptyTitle: {
    fontFamily: font.semiBold,
    fontSize: 15,
    color: ink,
  },
  emptyActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionBtn: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: line,
    backgroundColor: ob.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionPrimary: {
    borderColor: ob.blue,
    backgroundColor: ob.blue,
  },
  actionBtnText: {
    fontFamily: font.semiBold,
    fontSize: 13.5,
    color: ink,
  },
  sheet: {
    backgroundColor: ob.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    paddingHorizontal: 20,
    gap: 12,
  },
  grabber: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
  },
  sheetTitle: {
    fontFamily: font.bold,
    fontSize: 17,
    color: ink,
  },
  input: {
    height: 46,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: line,
    backgroundColor: colors.canvas,
    fontFamily: font.regular,
    fontSize: 15,
    color: ink,
  },
});
