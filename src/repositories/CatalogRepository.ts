import { mockListings } from '../mocks/data';
import { getAnalyticsService } from '../services/analytics';
import { getSupabaseClient } from '../services/supabase';
import type { Listing } from '../types/listing';
import {
  buildCatalogIndex,
  computeHighlights,
  getPopularModels,
  getRecentShopModels,
  searchCatalogIndex,
  type CatalogIndex,
  type CatalogResultKind,
  type CatalogSearchResult,
} from '../utils/catalogSearch';

export interface CatalogMissLog {
  query: string;
  timestamp: string;
  shopId: string;
}

export interface CatalogItemRequestInput {
  brand: string;
  model: string;
  note: string;
  shopId: string;
}

export interface CatalogRepository {
  searchCatalogModels(query: string, limit?: number): Promise<CatalogSearchResult[]>;
  getPopularCatalogModels(limit?: number): Promise<CatalogSearchResult[]>;
  getRecentShopModels(shopId: string, limit?: number): Promise<CatalogSearchResult[]>;
  logZeroResultQuery(query: string, shopId: string): Promise<void>;
  requestCatalogItem(input: CatalogItemRequestInput): Promise<void>;
}

function popularityFromListings(listings: Listing[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const l of listings) {
    const brand = l.gearItem?.brand?.trim();
    const model = l.gearItem?.model?.trim();
    if (!brand || !model) continue;
    const key = model.toLowerCase().startsWith(brand.toLowerCase())
      ? model.toLowerCase()
      : `${brand} ${model}`.toLowerCase();
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

export class MockCatalogRepository implements CatalogRepository {
  private readonly index: CatalogIndex;
  readonly missedQueries: CatalogMissLog[] = [];
  readonly itemRequests: CatalogItemRequestInput[] = [];

  constructor(listings: Listing[] = mockListings) {
    this.index = buildCatalogIndex(popularityFromListings(listings));
  }

  async searchCatalogModels(query: string, limit = 8): Promise<CatalogSearchResult[]> {
    return searchCatalogIndex(this.index, query, limit);
  }

  async getPopularCatalogModels(limit = 5): Promise<CatalogSearchResult[]> {
    return getPopularModels(this.index, limit);
  }

  async getRecentShopModels(shopId: string, limit = 5): Promise<CatalogSearchResult[]> {
    const own = mockListings.filter((l) => l.ownerId === shopId);
    return getRecentShopModels(this.index, own, limit);
  }

  async logZeroResultQuery(query: string, shopId: string): Promise<void> {
    const trimmed = query.trim();
    if (!trimmed) return;
    this.missedQueries.push({ query: trimmed, timestamp: new Date().toISOString(), shopId });
    getAnalyticsService().trackEvent({ name: 'catalog_search_no_results', params: { query: trimmed, shopId } });
  }

  async requestCatalogItem(input: CatalogItemRequestInput): Promise<void> {
    // TODO: connect to backend moderation queue for new catalog items
    this.itemRequests.push(input);
  }
}

interface RpcCatalogRow {
  id: string;
  kind: CatalogResultKind;
  display_name: string;
  brand: string;
  series: string | null;
  type_id: string;
  type_label: string;
  sub_id: string;
  category_id: string;
  category_label: string;
  path: string;
  icon: CatalogSearchResult['icon'];
  model: string;
  aliases: string[] | null;
  popularity: number;
}

export class SupabaseCatalogRepository implements CatalogRepository {
  private readonly fallbackIndex = buildCatalogIndex();

  async searchCatalogModels(query: string, limit = 8): Promise<CatalogSearchResult[]> {
    const supabase = getSupabaseClient() as unknown as {
      rpc: (fn: string, params: Record<string, unknown>) => Promise<{ data: RpcCatalogRow[] | null; error: unknown }>;
    };
    const { data, error } = await supabase.rpc('search_catalog_models', {
      p_query: query.trim(),
      p_limit: limit,
    });
    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((row) => ({
        id: row.id,
        kind: row.kind,
        displayName: row.display_name,
        brand: row.brand,
        series: row.series,
        typeId: row.type_id,
        typeLabel: row.type_label,
        subId: row.sub_id,
        categoryId: row.category_id,
        categoryLabel: row.category_label,
        path: row.path,
        icon: row.icon,
        model: row.model,
        aliases: row.aliases ?? [],
        popularity: row.popularity ?? 0,
        highlights: computeHighlights(row.display_name, query),
      }));
    }
    return searchCatalogIndex(this.fallbackIndex, query, limit);
  }

  async getPopularCatalogModels(limit = 5): Promise<CatalogSearchResult[]> {
    return getPopularModels(this.fallbackIndex, limit);
  }

  async getRecentShopModels(shopId: string, limit = 5): Promise<CatalogSearchResult[]> {
    try {
      const supabase = getSupabaseClient();
      const { data } = await supabase
        .from('listings')
        .select('created_at, gear_items(brand, model)')
        .eq('owner_id', shopId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(25);
      const fakeListings = (data ?? []).map((r: { created_at: string; gear_items: { brand?: string; model?: string } | null }) => ({
        createdAt: r.created_at,
        gearItem: { brand: r.gear_items?.brand ?? null, model: r.gear_items?.model ?? null },
      })) as unknown as Listing[];
      return getRecentShopModels(this.fallbackIndex, fakeListings, limit);
    } catch {
      return [];
    }
  }

  async logZeroResultQuery(query: string, shopId: string): Promise<void> {
    const trimmed = query.trim();
    if (!trimmed) return;
    getAnalyticsService().trackEvent({ name: 'catalog_search_no_results', params: { query: trimmed, shopId } });
    try {
      const supabase = getSupabaseClient() as unknown as {
        from: (t: string) => { insert: (row: Record<string, unknown>) => Promise<{ error: { message: string } | null }> };
      };
      await supabase.from('catalog_search_misses').insert({
        query: trimmed,
        shop_id: shopId || null,
      });
    } catch {
      // Non-blocking telemetry
    }
  }

  async requestCatalogItem(input: CatalogItemRequestInput): Promise<void> {
    // TODO: connect to backend moderation queue for new catalog items
    const supabase = getSupabaseClient() as unknown as {
      from: (t: string) => { insert: (row: Record<string, unknown>) => Promise<{ error: { message: string } | null }> };
    };
    const { error } = await supabase.from('catalog_item_requests').insert({
      brand: input.brand.trim(),
      model: input.model.trim(),
      note: input.note.trim(),
      shop_id: input.shopId || null,
    });
    if (error) throw new Error(error.message);
  }
}
