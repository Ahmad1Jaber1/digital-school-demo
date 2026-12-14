import { create } from 'zustand';
import type { L10n } from '@/types';
import { uid } from '@/lib/tab';

export type ToastTone = 'success' | 'info' | 'warning' | 'danger';
export interface Toast { id: string; text: string | L10n; tone: ToastTone }

interface UIState {
  toasts: Toast[];
  presenterOpen: boolean;
  assistantOpen: boolean;
  reward: { id: number; text: string } | null;
  celebrate: (text: string) => void;
  toast: (text: string | L10n, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;
  setPresenterOpen: (v: boolean) => void;
  togglePresenter: () => void;
  setAssistantOpen: (v: boolean) => void;
}

/** Local, non-persisted UI state for this tab. */
export const useUI = create<UIState>()((set, get) => ({
  toasts: [],
  presenterOpen: false,
  assistantOpen: false,
  reward: null,
  celebrate: (text) => {
    const id = Date.now();
    set({ reward: { id, text } });
    setTimeout(() => get().reward?.id === id && set({ reward: null }), 1500);
  },
  toast: (text, tone = 'success') => {
    const id = uid('t');
    set({ toasts: [...get().toasts, { id, text, tone }].slice(-4) });
    setTimeout(() => get().dismissToast(id), 3200);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  setPresenterOpen: (presenterOpen) => set({ presenterOpen }),
  togglePresenter: () => set({ presenterOpen: !get().presenterOpen }),
  setAssistantOpen: (assistantOpen) => set({ assistantOpen }),
}));
