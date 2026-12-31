/**
 * Search index, normalization, alias expansion, and ranking for the
 * search-first "Add item" flow. Reuses CATALOG and BRANDS without altering
 * buyer-side search/browse.
 */
import { BRANDS, CATALOG, TYPE_KEYWORDS } from '../constants/catalog';
import type { IconName } from '../features/market/Icon';
import type { Listing } from '../types/listing';

export type CatalogResultKind = 'model' | 'series' | 'type';

export interface HighlightRange {
  start: number;
  end: number;
}

export interface CatalogSearchResult {
  id: string;
  kind: CatalogResultKind;
  displayName: string;
  brand: string;
  series: string | null;
  typeId: string;
  typeLabel: string;
  subId: string;
  categoryId: string;
  categoryLabel: string;
  /** Subtitle path shown under the title, e.g. "Computers › Laptops". */
  path: string;
  icon: IconName;
  model: string;
  aliases: string[];
  popularity: number;
  /** Character ranges in `displayName` to highlight for the current query. */
  highlights?: HighlightRange[];
  /** Models belonging to a series result. */
  seriesModels?: CatalogSearchResult[];
}

interface IndexedModel extends CatalogSearchResult {
  normalized: string;
  normalizedModel: string;
  normalizedAliases: string[];
  tokens: string[];
}

interface IndexedSeries {
  id: string;
  brand: string;
  series: string;
  displayName: string;
  path: string;
  icon: IconName;
  typeId: string;
  typeLabel: string;
  subId: string;
  categoryId: string;
  categoryLabel: string;
  normalized: string;
  models: IndexedModel[];
  popularity: number;
}

interface IndexedType {
  id: string;
  displayName: string;
  path: string;
  icon: IconName;
  typeId: string;
  typeLabel: string;
  subId: string;
  categoryId: string;
  categoryLabel: string;
  normalized: string;
  keywords: string;
}

/** Common shorthand aliases for popular equipment & series. */
const ALIAS_RULES: { match: RegExp; aliases: string[] }[] = [
  { match: /macbook pro/i, aliases: ['mbp'] },
  { match: /macbook air/i, aliases: ['mba'] },
  { match: /thinkpad/i, aliases: ['tp', 'lenovo tp'] },
  { match: /latitude/i, aliases: ['lat'] },
  { match: /elitebook/i, aliases: ['eb'] },
  { match: /probook/i, aliases: ['pb'] },
  { match: /optiplex/i, aliases: ['opti'] },
  { match: /iphone/i, aliases: ['apple phone', 'ios'] },
  { match: /galaxy/i, aliases: ['samsung phone', 'samsung tab'] },
  { match: /pixel/i, aliases: ['google phone'] },
  { match: /projector/i, aliases: ['proj'] },
  { match: /mice|mouse/i, aliases: ['mouse', 'mice'] },
];

/** Default popularity boosts so seeded popular items surface even without DB history. */
const SEEDED_POPULARITY: Record<string, number> = {
  'dell latitude 5420': 12,
  'dell latitude 7490': 11,
  'dell latitude 5430': 10,
  'hp elitebook 840': 9,
  'lenovo thinkpad t14': 8,
  'apple macbook air m2': 8,
  'apple macbook pro 14': 7,
  'epson eb-x49': 6,
  'dell p2422h': 6,
  'logitech mx master 3s': 5,
};

/** Strip spaces, hyphens, and punctuation for forgiving matching. */
export function normalizeSearchText(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function tokenizeSearchText(input: string): string[] {
  return input
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/** Extract a series name when a model belongs to a multi-model product line. */
function extractSeries(brand: string, model: string): string | null {
  const cleaned = model.trim();
  // Match known multi-word or leading series prefixes like "Latitude 5420" -> "Latitude",
  // "ThinkPad X1 Carbon" -> "ThinkPad", "MacBook Pro 14" -> "MacBook Pro", "Galaxy S24" -> "Galaxy"
  const twoWord = /^(MacBook Pro|MacBook Air|Surface Pro|Surface Laptop|Surface Go|Galaxy Tab|Galaxy S|Galaxy A|ROG Zephyrus|ROG Strix|IdeaPad Slim)/i.exec(cleaned);
  if (twoWord) return twoWord[1]!;
  const oneWord = /^([A-Za-z]{3,})\s+[A-Za-z0-9]/.exec(cleaned);
  if (oneWord && oneWord[1]!.toLowerCase() !== brand.toLowerCase()) {
    return oneWord[1]!;
  }
  return null;
}

function aliasesFor(brand: string, model: string, extra: string[] = []): string[] {
  const combined = `${brand} ${model}`;
  const out = new Set<string>(extra);
  for (const rule of ALIAS_RULES) {
    if (rule.match.test(combined)) {
      for (const a of rule.aliases) out.add(a);
    }
  }
  return [...out];
}

/** Bounded Damerau-Levenshtein-like edit distance for small typo tolerance (max 2). */
export function editDistance(a: string, b: string, maxDist = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]!;
    dp[0] = i;
    let rowMin = dp[0]!;
    for (let j = 1; j <= b.length; j++) {
      const cur = dp[j]!;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + cost);
      prev = cur;
      if (dp[j]! < rowMin) rowMin = dp[j]!;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return dp[b.length]!;
}

/** Compute highlight ranges in `displayName` for the query tokens. */
export function computeHighlights(displayName: string, rawQuery: string): HighlightRange[] {
  const tokens = tokenizeSearchText(rawQuery);
  if (!tokens.length) return [];
  const lower = displayName.toLowerCase();
  const ranges: HighlightRange[] = [];
  for (const tok of tokens) {
    if (tok.length < 2) continue;
    const idx = lower.indexOf(tok);
    if (idx !== -1) ranges.push({ start: idx, end: idx + tok.length });
  }
  if (!ranges.length) {
    // Try normalized substring match fallback
    const normQuery = normalizeSearchText(rawQuery);
    if (normQuery.length >= 2) {
      let normIdx = 0;
      const charMap: number[] = [];
      let normStr = '';
      for (let i = 0; i < displayName.length; i++) {
        const ch = displayName[i]!.toLowerCase();
        if (/[a-z0-9]/.test(ch)) {
          normStr += ch;
          charMap.push(i);
        }
      }
      normIdx = normStr.indexOf(normQuery);
      if (normIdx !== -1) {
        const start = charMap[normIdx]!;
        const end = charMap[normIdx + normQuery.length - 1]! + 1;
        ranges.push({ start, end });
      }
    }
  }
  ranges.sort((a, b) => a.start - b.start);
  const merged: HighlightRange[] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r.start <= last.end) last.end = Math.max(last.end, r.end);
    else merged.push({ ...r });
  }
  return merged;
}

export interface CatalogIndex {
  models: IndexedModel[];
  series: IndexedSeries[];
  types: IndexedType[];
}

/** Build an in-memory search index over active catalog entries with optional listing popularity counts. */
export function buildCatalogIndex(popularityByModel: Record<string, number> = {}): CatalogIndex {
  const models: IndexedModel[] = [];
  const seriesMap = new Map<string, IndexedSeries>();
  const types: IndexedType[] = [];
  const seenTypeKeys = new Set<string>();

  for (const category of CATALOG) {
    for (const sub of category.subcategories) {
      const path = `${category.label} › ${sub.label}`;
      for (let tIdx = 0; tIdx < sub.types.length; tIdx++) {
        const type = sub.types[tIdx]!;
        const typeKeywords = TYPE_KEYWORDS[type.specs] ?? '';
        if (!seenTypeKeys.has(type.id)) {
          seenTypeKeys.add(type.id);
          types.push({
            id: `type:${type.id}`,
            displayName: type.label,
            path: category.label,
            icon: type.icon,
            typeId: type.id,
            typeLabel: type.label,
            subId: sub.id,
            categoryId: category.id,
            categoryLabel: category.label,
            normalized: normalizeSearchText(`${type.label} ${sub.label} ${typeKeywords}`),
            keywords: `${type.label} ${sub.label} ${category.label} ${typeKeywords}`.toLowerCase(),
          });
        }

        // Index models once per subcategory (or filtered if type restricts brands).
        const allBrands = BRANDS[type.specs] ?? {};
        const brandEntries = Object.entries(allBrands).filter(([brand]) => {
          if (type.onlyBrands && !type.onlyBrands.includes(brand)) return false;
          if (type.excludeBrands && type.excludeBrands.includes(brand)) return false;
          return true;
        });

        // Avoid duplicating identical models across generic sub-types unless the type has brand filters
        if (tIdx > 0 && !type.onlyBrands && !type.excludeBrands) continue;

        for (const [brand, modelList] of brandEntries) {
          for (const model of modelList) {
            const displayName = model.toLowerCase().startsWith(brand.toLowerCase())
              ? model
              : `${brand} ${model}`;
            const normKey = displayName.toLowerCase();
            const seriesName = extractSeries(brand, model);
            const aliases = aliasesFor(brand, model);
            const pop =
              (popularityByModel[normKey] ?? 0) * 10 +
              (SEEDED_POPULARITY[normKey] ?? 0);

            const entry: IndexedModel = {
              id: `model:${type.id}:${brand}:${model}`,
              kind: 'model',
              displayName,
              brand,
              series: seriesName,
              typeId: type.id,
              typeLabel: type.label,
              subId: sub.id,
              categoryId: category.id,
              categoryLabel: category.label,
              path,
              icon: type.icon,
              model,
              aliases,
              popularity: pop,
              normalized: normalizeSearchText(displayName),
              normalizedModel: normalizeSearchText(model),
              normalizedAliases: aliases.map(normalizeSearchText),
              tokens: tokenizeSearchText(`${displayName} ${aliases.join(' ')}`),
            };
            models.push(entry);

            if (seriesName) {
              const sKey = `${type.id}:${brand}:${seriesName.toLowerCase()}`;
              let sEntry = seriesMap.get(sKey);
              if (!sEntry) {
                const sTitle = `${brand} ${seriesName}`;
                sEntry = {
                  id: `series:${sKey}`,
                  brand,
                  series: seriesName,
                  displayName: `${sTitle} · all models`,
                  path,
                  icon: type.icon,
                  typeId: type.id,
                  typeLabel: type.label,
                  subId: sub.id,
                  categoryId: category.id,
                  categoryLabel: category.label,
                  normalized: normalizeSearchText(sTitle),
                  models: [],
                  popularity: 0,
                };
                seriesMap.set(sKey, sEntry);
              }
              sEntry.models.push(entry);
              sEntry.popularity = Math.max(sEntry.popularity, pop);
            }
          }
        }
      }
    }
  }

  // Only keep series that actually group 2+ models
  const series = [...seriesMap.values()].filter((s) => s.models.length >= 2);
  return { models, series, types };
}

function scoreModel(m: IndexedModel, normQuery: string, queryTokens: string[]): number {
  if (!normQuery) return 0;
  // 1. Exact or prefix match on model name or full displayName
  if (m.normalizedModel === normQuery || m.normalized === normQuery) return 1000;
  if (m.normalizedModel.startsWith(normQuery)) return 900;
  if (m.normalized.startsWith(normQuery)) return 850;
  // 2. Alias exact/prefix match
  for (const a of m.normalizedAliases) {
    if (a === normQuery) return 820;
    if (a.startsWith(normQuery)) return 760;
  }
  // 3. Substring match on normalized name
  if (m.normalized.includes(normQuery)) return 700;
  // 4. All query tokens match (prefix or substring, e.g. "lat 7490" -> "latitude 7490")
  if (queryTokens.length > 0) {
    let tokenScore = 0;
    let allMatched = true;
    for (const qt of queryTokens) {
      const exactTok = m.tokens.some((t) => t === qt);
      const prefixTok = m.tokens.some((t) => t.startsWith(qt));
      const subTok = m.tokens.some((t) => t.includes(qt));
      if (exactTok) tokenScore += 120;
      else if (prefixTok) tokenScore += 95;
      else if (subTok) tokenScore += 70;
      else {
        // Check small typo on individual token
        const fuzzyTok = qt.length >= 4 && m.tokens.some((t) => editDistance(qt, t, 1) <= 1);
        if (fuzzyTok) tokenScore += 45;
        else {
          allMatched = false;
          break;
        }
      }
    }
    if (allMatched) return 400 + tokenScore;
  }
  // 5. Fuzzy match on normalized query (only for queries >= 4 chars)
  if (normQuery.length >= 4) {
    const dModel = editDistance(normQuery, m.normalizedModel, 2);
    if (dModel <= 2) return 260 - dModel * 40;
    const dFull = editDistance(normQuery, m.normalized, 2);
    if (dFull <= 2) return 220 - dFull * 40;
  }
  return 0;
}

/**
 * Search the catalog index and rank results:
 * Models (tier 3) > Series (tier 2) > Types (tier 1), breaking ties by score then popularity.
 */
export function searchCatalogIndex(
  index: CatalogIndex,
  rawQuery: string,
  limit = 8,
): CatalogSearchResult[] {
  const trimmed = rawQuery.trim();
  const normQuery = normalizeSearchText(trimmed);
  if (normQuery.length < 2) return [];
  const queryTokens = tokenizeSearchText(trimmed);

  type Ranked = { tier: number; score: number; popularity: number; result: CatalogSearchResult };
  const ranked: Ranked[] = [];

  // 1. Models (highest priority)
  for (const m of index.models) {
    const s = scoreModel(m, normQuery, queryTokens);
    if (s > 0) {
      ranked.push({
        tier: 3,
        score: s,
        popularity: m.popularity,
        result: { ...m, highlights: computeHighlights(m.displayName, trimmed) },
      });
    }
  }

  // 2. Series
  for (const sr of index.series) {
    let s = 0;
    if (sr.normalized === normQuery) s = 900;
    else if (sr.normalized.startsWith(normQuery)) s = 800;
    else if (sr.normalized.includes(normQuery)) s = 650;
    else if (
      queryTokens.length > 0 &&
      queryTokens.every((qt) => tokenizeSearchText(`${sr.brand} ${sr.series}`).some((t) => t.startsWith(qt)))
    ) {
      s = 500;
    }
    if (s > 0) {
      ranked.push({
        tier: 2,
        score: s,
        popularity: sr.popularity,
        result: {
          id: sr.id,
          kind: 'series',
          displayName: sr.displayName,
          brand: sr.brand,
          series: sr.series,
          typeId: sr.typeId,
          typeLabel: sr.typeLabel,
          subId: sr.subId,
          categoryId: sr.categoryId,
          categoryLabel: sr.categoryLabel,
          path: sr.path,
          icon: sr.icon,
          model: '',
          aliases: [],
          popularity: sr.popularity,
          highlights: computeHighlights(sr.displayName, trimmed),
          seriesModels: sr.models.map((m) => ({ ...m })),
        },
      });
    }
  }

  // 3. Types / Categories (lowest priority)
  for (const t of index.types) {
    let s = 0;
    if (t.normalized.includes(normQuery) || t.keywords.includes(trimmed.toLowerCase())) {
      s = t.normalized.startsWith(normQuery) ? 700 : 500;
    } else if (queryTokens.length > 0 && queryTokens.every((qt) => t.keywords.includes(qt))) {
      s = 400;
    }
    if (s > 0) {
      ranked.push({
        tier: 1,
        score: s,
        popularity: 0,
        result: {
          id: t.id,
          kind: 'type',
          displayName: t.displayName,
          brand: '',
          series: null,
          typeId: t.typeId,
          typeLabel: t.typeLabel,
          subId: t.subId,
          categoryId: t.categoryId,
          categoryLabel: t.categoryLabel,
          path: t.path,
          icon: t.icon,
          model: '',
          aliases: [],
          popularity: 0,
          highlights: computeHighlights(t.displayName, trimmed),
        },
      });
    }
  }

  ranked.sort((a, b) => {
    if (b.tier !== a.tier) return b.tier - a.tier;
    if (b.score !== a.score) return b.score - a.score;
    if (b.popularity !== a.popularity) return b.popularity - a.popularity;
    return a.result.displayName.localeCompare(b.result.displayName);
  });

  // Deduplicate by displayName + typeId
  const seen = new Set<string>();
  const out: CatalogSearchResult[] = [];
  for (const item of ranked) {
    const key = `${item.result.kind}:${item.result.displayName.toLowerCase()}:${item.result.typeId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item.result);
    if (out.length >= limit) break;
  }
  return out;
}

/** Return top popular models from the catalog index (fallback when shop has no recent listings). */
export function getPopularModels(index: CatalogIndex, limit = 5): CatalogSearchResult[] {
  return [...index.models]
    .sort((a, b) => b.popularity - a.popularity || a.displayName.localeCompare(b.displayName))
    .slice(0, limit);
}

/** Extract up to `limit` distinct recently listed models from the shop's own listings. */
export function getRecentShopModels(
  index: CatalogIndex,
  listings: Listing[],
  limit = 5,
): CatalogSearchResult[] {
  const out: CatalogSearchResult[] = [];
  const seen = new Set<string>();
  const sorted = [...listings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  for (const l of sorted) {
    const brand = l.gearItem?.brand?.trim();
    const model = l.gearItem?.model?.trim();
    if (!brand || !model) continue;
    const key = `${brand.toLowerCase()}:${model.toLowerCase()}`;
    if (seen.has(key)) continue;
    const match = index.models.find(
      (m) => m.brand.toLowerCase() === brand.toLowerCase() && m.model.toLowerCase() === model.toLowerCase(),
    );
    if (match) {
      seen.add(key);
      out.push(match);
      if (out.length >= limit) break;
    }
  }
  return out;
}
