/**
 * The kinds of laptop the category pages offer. Listings carry no sub-type, so
 * they are recognised by the maker's model line.
 */
export const LAPTOP_SERIES = [
  { key: 'business', label: 'Business laptops', match: /latitude|thinkpad|elitebook|probook|vostro/i },
  { key: 'workstation', label: 'Workstations', match: /precision|thinkstation|zbook|workstation/i },
  { key: 'ultraportable', label: 'Ultraportable laptops', match: /xps|\bair\b|x1 carbon|gram|zenbook|swift|spectre/i },
  { key: 'gaming', label: 'Gaming laptops', match: /\brog\b|legion|\btuf\b|alienware|omen|predator|nitro|razer/i },
] as const;
