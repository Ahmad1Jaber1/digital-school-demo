import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Flag, Home, Repeat } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLocale } from '@/lib/useLocale';
import { ROLE_HOME } from '@/features/navConfig';
import type { Role } from '@/types';

const ROLES: { role: Role; emoji: string }[] = [
  { role: 'parent', emoji: '👨‍👩‍👧' },
  { role: 'student', emoji: '🧒' },
  { role: 'teacher', emoji: '👩‍🏫' },
  { role: 'principal', emoji: '🏫' },
];

/** Instant jump between the four apps — the presenter uses this constantly. */
export function RoleSwitcher({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const { t } = useLocale();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = (loc.pathname.split('/')[1] || '') as Role;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const go = (to: string) => {
    setOpen(false);
    nav(to);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-bold transition ${
          tone === 'dark' ? 'bg-white/10 text-white hover:bg-white/15' : 'border border-line bg-white text-navy-800 hover:border-gold-500'
        }`}
      >
        <Repeat size={15} />
        <span className="hidden sm:inline">{ROLES.find((r) => r.role === current) ? t(`roles.${current}`) : t('common.switchRole')}</span>
        <ChevronDown size={14} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute end-0 top-11 z-[60] w-64 overflow-hidden rounded-2xl border border-line bg-white p-1.5 text-navy-800 shadow-lift"
          >
            <div className="px-3 pb-1 pt-2 text-xs font-bold text-ink-mute">{t('common.switchRole')}</div>
            {ROLES.map((r) => (
              <button
                key={r.role}
                type="button"
                role="menuitem"
                onClick={() => go(ROLE_HOME[r.role])}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-bold transition hover:bg-gold-50 ${current === r.role ? 'bg-gold-100 text-gold-700' : ''}`}
              >
                <span className="text-lg">{r.emoji}</span>
                {t(`roles.${r.role}`)}
              </button>
            ))}
            <div className="my-1 h-px bg-line" />
            <button type="button" role="menuitem" onClick={() => go('/')} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-semibold text-ink-soft hover:bg-bg">
              <Home size={16} /> {t('common.startPage')}
            </button>
            <button type="button" role="menuitem" onClick={() => go('/closing')} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-semibold text-ink-soft hover:bg-bg">
              <Flag size={16} /> {t('common.closingSlide')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
