import { AnimatePresence, motion } from 'framer-motion';
import { Bell } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import type { Role } from '@/types';

export function NotificationsBell({ role, recipientId, tone = 'dark' }: { role: Role; recipientId: string | null; tone?: 'dark' | 'light' }) {
  const { t, l, fmt } = useLocale();
  const nav = useNavigate();
  const all = useDemo((s) => s.notifications);
  const markRead = useDemo((s) => s.markNotificationsRead);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const items = useMemo(() => all.filter((n) => n.role === role && (n.recipientId === null || n.recipientId === recipientId)).slice(0, 12), [all, role, recipientId]);
  const unread = items.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t('common.notifications')}
        className={`relative inline-flex h-9 w-9 items-center justify-center rounded-full transition ${tone === 'dark' ? 'text-white hover:bg-white/10' : 'text-navy-800 hover:bg-navy-800/5'}`}
      >
        <Bell size={19} />
        {unread > 0 && (
          <span className="absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-black text-white ring-2 ring-slate-700">
            {unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute end-0 top-11 z-[60] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-white text-navy-800 shadow-lift"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <span className="font-extrabold">{t('common.notifications')}</span>
              {unread > 0 && (
                <button type="button" className="text-xs font-bold text-teal-600 hover:underline" onClick={() => markRead(role, recipientId)}>
                  {t('common.markAllRead')}
                </button>
              )}
            </div>
            <div className="scrollbar-thin max-h-96 overflow-y-auto">
              {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-ink-mute">{t('common.noNotifications')}</p>}
              {items.map((n) => (
                <button
                  type="button"
                  key={n.id}
                  onClick={() => {
                    setOpen(false);
                    markRead(role, recipientId);
                    if (n.link) nav(n.link);
                  }}
                  className={`flex w-full gap-3 border-b border-line/60 px-4 py-3 text-start transition hover:bg-bg ${n.read ? '' : 'bg-gold-50'}`}
                >
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-gold-500'}`} />
                  <span className="min-w-0">
                    <span className="block text-sm font-bold">{l(n.title)}</span>
                    <span className="block text-xs text-ink-soft">{l(n.body)}</span>
                    <span className="mt-0.5 block text-[11px] text-ink-mute">{fmt.date(n.at)} · {fmt.time(n.at)}</span>
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
