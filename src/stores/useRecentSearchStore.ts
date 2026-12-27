import { create } from 'zustand';
import { Platform } from 'react-native';

const KEY = 'rentit.recentSearches';

function load(): string[] {
  try {
    if (Platform.OS !== 'web') return [];
    const saved: unknown = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((s) => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

interface RecentSearchState {
  searches: string[];
  add: (query: string) => void;
  remove: (query: string) => void;
}

/** What the person searched for lately. Kept between visits on web only. */
function save(searches: string[]) {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(KEY, JSON.stringify(searches));
  } catch {
    // The list still works until the app is closed.
  }
}

export const useRecentSearchStore = create<RecentSearchState>((set, get) => ({
  searches: load(),
  add: (query) => {
    const searches = [query, ...get().searches.filter((s) => s !== query)].slice(0, 6);
    set({ searches });
    save(searches);
  },
  remove: (query) => {
    const searches = get().searches.filter((s) => s !== query);
    set({ searches });
    save(searches);
  },
}));
