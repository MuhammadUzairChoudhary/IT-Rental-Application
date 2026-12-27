/**
 * The kinds of laptop the category pages offer. Listings carry no sub-type, so
 * they are recognised by the maker's model line.
 */
export const LAPTOP_SERIES = [
  { key: 'business', use: 'Business', label: 'Business laptops', match: /latitude|thinkpad|elitebook|probook|vostro/i },
  { key: 'workstation', use: 'Mobile workstation', label: 'Workstations', match: /precision|thinkstation|zbook|workstation/i },
  { key: 'ultraportable', use: 'Ultrabook', label: 'Ultraportable laptops', match: /xps|\bair\b|x1 carbon|gram|zenbook|swift|spectre/i },
  { key: 'gaming', use: 'Gaming', label: 'Gaming laptops', match: /\brog\b|legion|\btuf\b|alienware|omen|predator|nitro|razer/i },
] as const;

/** A laptop belongs by the type its shop chose, or by its model line. */
export function inSeries(
  series: (typeof LAPTOP_SERIES)[number],
  gear: { name: string; specifications?: Record<string, unknown> | null } | null | undefined,
) {
  return gear?.specifications?.use === series.use || series.match.test(gear?.name ?? '');
}
