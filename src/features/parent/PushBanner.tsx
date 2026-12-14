import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AppNotification } from '@/types';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { pushAllowed, usePrefs } from './prefs';

/**
 * Phone-style push notification that slides down from the top of the parent app
 * whenever a new notification arrives — from this tab or another (cross-tab sync).
 */
export function PushBanner({ recipientId, framed }: { recipientId: string; framed: boolean }) {
  const { t, l } = useLocale();
  const nav = useNavigate();
  const notifications = useDemo((s) => s.notifications);
  const tenant = useDemo((s) => s.tenant);
  const enabled = usePrefs((s) => s.enabled);
  const seen = useRef<Set<string> | null>(null);
  const [queue, setQueue] = useState<AppNotification[]>([]);

  useEffect(() => {
    const mine = notifications.filter((n) => n.role === 'parent' && (n.recipientId === null || n.recipientId === recipientId));
    if (!seen.current) {
      seen.current = new Set(mine.map((n) => n.id)); // existing ones are not "new"
      return;
    }
    const fresh = mine.filter((n) => !seen.current!.has(n.id));
    if (!fresh.length) return;
    fresh.forEach((n) => seen.current!.add(n.id));
    const show = fresh.filter((n) => pushAllowed(enabled, n.kind)).reverse();
    if (show.length) setQueue((q) => [...q, ...show].slice(-4));
  }, [notifications, recipientId, enabled]);

  const current = queue[0];
  useEffect(() => {
    if (!current) return;
    if ('vibrate' in navigator) navigator.vibrate?.(60);
    const id = setTimeout(() => setQueue((q) => q.slice(1)), 4500);
    return () => clearTimeout(id);
  }, [current]);

  return (
    <div className={`pointer-events-none absolute inset-x-2.5 z-[70] ${framed ? 'top-11' : 'top-2'}`} aria-live="polite">
      <AnimatePresence>
        {current && (
          <motion.button
            key={current.id}
            type="button"
            data-testid="push-banner"
            initial={{ y: -120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -120, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            onClick={() => {
              setQueue((q) => q.slice(1));
              if (current.link) nav(current.link);
            }}
            className="pointer-events-auto block w-full rounded-[22px] bg-white/95 p-3 text-start shadow-[0_12px_40px_rgba(20,28,46,.28)] ring-1 ring-black/5 backdrop-blur"
          >
            <div className="flex items-center gap-2 text-[11px] font-bold text-ink-mute">
              <SchoolBadge size={18} />
              <span className="flex-1 truncate">{l(tenant.name)}</span>
              <span>{t('principal.now')}</span>
            </div>
            <div className="mt-1 text-sm font-extrabold text-navy-800">{l(current.title)}</div>
            <div className="line-clamp-2 text-xs text-ink-soft">{l(current.body)}</div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
