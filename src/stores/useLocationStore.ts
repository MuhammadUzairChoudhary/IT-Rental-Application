import { create } from 'zustand';

interface LocationState {
  /** The city the person is browsing in. null means everywhere. */
  city: string | null;
  setCity: (city: string | null) => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  city: null,
  setCity: (city) => set({ city }),
}));
