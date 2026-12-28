/** Which notifications the user wants. */
import { create } from 'zustand';

export type NotificationKind = 'bookings' | 'messages' | 'deposits' | 'priceDrops' | 'tips';

interface State {
  on: Record<NotificationKind, boolean>;
  toggle: (kind: NotificationKind) => void;
}

export const useNotificationStore = create<State>((set) => ({
  on: { bookings: true, messages: true, deposits: true, priceDrops: true, tips: false },
  toggle: (kind) => set((s) => ({ on: { ...s.on, [kind]: !s.on[kind] } })),
}));
