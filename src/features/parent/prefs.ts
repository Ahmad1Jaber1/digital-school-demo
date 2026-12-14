import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { NotificationKind } from '@/types';

export const PREF_KINDS = ['arrival', 'mark', 'note', 'homework', 'announcement', 'topup'] as const;
export type PrefKind = (typeof PREF_KINDS)[number];

interface PrefsState {
  enabled: Record<PrefKind, boolean>;
  toggle: (k: PrefKind) => void;
}

/** Parent push preferences (per device, like a real phone app). */
export const usePrefs = create<PrefsState>()(
  persist(
    (set, get) => ({
      enabled: { arrival: true, mark: true, note: true, homework: true, announcement: true, topup: true },
      toggle: (k) => set({ enabled: { ...get().enabled, [k]: !get().enabled[k] } }),
    }),
    { name: 'ds-parent-prefs', storage: createJSONStorage(() => localStorage) },
  ),
);

export function pushAllowed(enabled: Record<PrefKind, boolean>, kind: NotificationKind) {
  const k = (kind === 'departure' ? 'arrival' : kind) as PrefKind;
  return (PREF_KINDS as readonly string[]).includes(k) ? enabled[k] : true;
}
