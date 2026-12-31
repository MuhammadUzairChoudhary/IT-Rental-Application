import { MockCatalogRepository } from '../repositories/CatalogRepository';
import { applyCatalogSelection, emptyDraft } from '../utils/addItem';
import {
  buildCatalogIndex,
  getPopularModels,
  normalizeSearchText,
  searchCatalogIndex,
} from '../utils/catalogSearch';

describe('catalog search normalization and ranking', () => {
  const index = buildCatalogIndex({ 'dell latitude 5430': 5 });

  it('strips spaces, hyphens, and punctuation when normalizing', () => {
    expect(normalizeSearchText('Dell Latitude 7490')).toBe('delllatitude7490');
    expect(normalizeSearchText('lat-7490!')).toBe('lat7490');
  });

  it('finds Dell Latitude 7490 from "latitude", "latitude7490", and "lat 7490"', () => {
    const lat = searchCatalogIndex(index, 'latitude', 8);
    expect(lat.some((r) => r.kind === 'model' && r.displayName === 'Dell Latitude 7490')).toBe(true);
    expect(lat.some((r) => r.kind === 'series' && r.brand === 'Dell' && r.series === 'Latitude')).toBe(true);

    const compact = searchCatalogIndex(index, 'latitude7490', 8);
    expect(compact[0]?.displayName).toBe('Dell Latitude 7490');

    const shorthand = searchCatalogIndex(index, 'lat 7490', 8);
    expect(shorthand[0]?.displayName).toBe('Dell Latitude 7490');
  });

  it('supports aliases like mbp -> MacBook Pro and small typos', () => {
    const mbp = searchCatalogIndex(index, 'mbp', 8);
    expect(mbp.some((r) => r.displayName.includes('MacBook Pro'))).toBe(true);

    const typo = searchCatalogIndex(index, 'latitde 7490', 8);
    expect(typo.some((r) => r.displayName === 'Dell Latitude 7490')).toBe(true);
  });

  it('ranks models before series and types, and breaks ties by popularity', () => {
    const hits = searchCatalogIndex(index, 'latitude', 8);
    const firstSeriesIdx = hits.findIndex((r) => r.kind === 'series');
    const lastModelIdx = hits.map((r) => r.kind).lastIndexOf('model');
    if (firstSeriesIdx !== -1 && lastModelIdx !== -1) {
      expect(lastModelIdx).toBeLessThan(firstSeriesIdx);
    }

    const popular = getPopularModels(index, 5);
    expect(popular[0]?.displayName).toBe('Dell Latitude 5430');
  });

  it('handles empty, whitespace, special chars, and very long queries safely', () => {
    expect(searchCatalogIndex(index, '')).toEqual([]);
    expect(searchCatalogIndex(index, '   ')).toEqual([]);
    expect(searchCatalogIndex(index, 'a')).toEqual([]);
    expect(searchCatalogIndex(index, '!!!---')).toEqual([]);
    expect(searchCatalogIndex(index, 'x'.repeat(200))).toEqual([]);
  });
});

describe('MockCatalogRepository & search-to-draft flow', () => {
  it('returns search results, logs zero-result queries, and fills draft on selection', async () => {
    const repo = new MockCatalogRepository();
    const hits = await repo.searchCatalogModels('Dell Latitude 7490', 8);
    expect(hits.length).toBeGreaterThan(0);
    const chosen = hits[0]!;
    expect(chosen.kind).toBe('model');

    const draft = { ...emptyDraft('Blue Area'), ...applyCatalogSelection(emptyDraft('Blue Area'), chosen) };
    expect(draft.categoryId).toBe('computers');
    expect(draft.subId).toBe('Laptops');
    expect(draft.brand).toBe('Dell');
    expect(draft.model).toBe('Latitude 7490');
    expect(draft.entryMode).toBe('search');

    const missHits = await repo.searchCatalogModels('xyznonexistent999', 8);
    expect(missHits).toEqual([]);
    await repo.logZeroResultQuery('xyznonexistent999', 'shop-1');
    expect(repo.missedQueries[0]).toMatchObject({ query: 'xyznonexistent999', shopId: 'shop-1' });
  });
});
