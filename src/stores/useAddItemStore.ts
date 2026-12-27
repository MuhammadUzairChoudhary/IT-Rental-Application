/**
 * The unfinished "Add item" steps, kept on this device so closing them or
 * leaving the app loses nothing.
 */
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { findType } from '../constants/catalog';
import { emptyDraft, type AddItemDraft } from '../utils/addItem';

const KEY = 'rentit.addItemDraft';
const web = Platform.OS === 'web';

async function read(): Promise<string | null> {
  try {
    return web ? globalThis.localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY);
  } catch {
    return null;
  }
}

function write(draft: AddItemDraft | null) {
  // A browser's picked photos do not outlive the page, so they are not kept there.
  const text = draft && JSON.stringify(web ? { ...draft, photos: [] } : draft);
  try {
    if (web) {
      if (text) globalThis.localStorage.setItem(KEY, text);
      else globalThis.localStorage.removeItem(KEY);
    } else {
      (text ? SecureStore.setItemAsync(KEY, text) : SecureStore.deleteItemAsync(KEY)).catch(() => {});
    }
  } catch {
    // Private browsing: the steps still work, they are just not remembered.
  }
}

interface AddItemState {
  /** Null until something has been chosen. */
  draft: AddItemDraft | null;
  restore: () => Promise<void>;
  save: (draft: AddItemDraft) => void;
  clear: () => void;
}

export const useAddItemStore = create<AddItemState>((set, get) => ({
  draft: null,
  restore: async () => {
    if (get().draft) return;
    const text = await read();
    if (!text || get().draft) return;
    try {
      const draft = { ...emptyDraft(), ...(JSON.parse(text) as Partial<AddItemDraft>) };
      // A half-finished item of a type that no longer exists starts again.
      set({ draft: draft.typeId && !findType(draft.typeId) ? { ...draft, step: 0, categoryId: null, typeId: null } : draft });
    } catch {
      write(null);
    }
  },
  save: (draft) => {
    set({ draft });
    write(draft);
  },
  clear: () => {
    set({ draft: null });
    write(null);
  },
}));
