import type { DemoData } from '@/data/seed';
import { TAB_ID } from '@/lib/tab';
import { DATA_KEYS, STORE_KEY, storage, useDemo } from '@/store/demoStore';

/**
 * Cross-tab realtime sync.
 *
 * - Every message is tagged with this tab's TAB_ID; a tab ignores its own messages.
 * - Remote patches are applied with `applyingRemote = true`, so the store
 *   subscription does not re-broadcast them (no echo loops between tabs).
 * - BroadcastChannel is the primary transport; the `storage` event is the
 *   fallback for browsers without it.
 *
 * The same message shape is what a WebSocket/realtime channel would carry in
 * production (DEMO_SPEC §5).
 */
export type SyncMessage =
  | { type: 'patch'; tabId: string; at: number; patch: Partial<DemoData> }
  | { type: 'hello'; tabId: string; at: number; openedAt: number; presenter: boolean; visible?: boolean }
  | { type: 'bye'; tabId: string; at: number }
  | { type: 'heartbeat'; tabId: string; at: number; openedAt: number; presenter: boolean; visible?: boolean }
  | { type: 'push'; tabId: string; at: number; payload: unknown };

type Listener = (msg: SyncMessage) => void;

let channel: BroadcastChannel | null = null;
let applyingRemote = false;
const listeners = new Set<Listener>();
let started = false;

export function postSync(msg: SyncMessage) {
  if (channel) {
    try {
      channel.postMessage(msg);
    } catch {
      /* closed */
    }
  }
}

export function onSyncMessage(fn: Listener) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function isApplyingRemote() {
  return applyingRemote;
}

export function startSync() {
  if (started) return;
  started = true;

  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel('ds-realtime');
    channel.onmessage = (ev: MessageEvent<SyncMessage>) => {
      const msg = ev.data;
      if (!msg || msg.tabId === TAB_ID) return; // ignore our own messages
      if (msg.type === 'patch') {
        applyingRemote = true;
        try {
          useDemo.setState(msg.patch as Partial<DemoData>);
        } finally {
          applyingRemote = false;
        }
      }
      listeners.forEach((fn) => fn(msg));
    };
  } else {
    // Fallback: another tab persisted new state → rehydrate from localStorage.
    window.addEventListener('storage', (e) => {
      if (e.key !== STORE_KEY || !e.newValue) return;
      applyingRemote = true;
      void Promise.resolve(useDemo.persist.rehydrate()).finally(() => {
        applyingRemote = false;
      });
    });
  }

  // Broadcast the top-level data keys that changed locally.
  useDemo.subscribe((state, prev) => {
    if (applyingRemote) return;
    const patch: Partial<DemoData> = {};
    let changed = false;
    for (const k of DATA_KEYS) {
      if (state[k] !== prev[k]) {
        (patch as Record<string, unknown>)[k] = state[k];
        changed = true;
      }
    }
    if (!changed) return;
    if (channel) postSync({ type: 'patch', tabId: TAB_ID, at: Date.now(), patch });
    else storage.flush(); // make the storage event fire promptly in the fallback path
  });
}
