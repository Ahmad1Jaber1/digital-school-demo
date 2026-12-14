import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Phone } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { LangToggle } from '@/components/layout/LangToggle';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { QrCode } from '@/components/ui/QrCode';
import { CLOSING, closingNumbers } from '@/data/closing';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';

/** Count up from 0 to `to` with an ease-out curve (respects reduced motion). */
function useCountUp(to: number, ms = 1800, delay = 0) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setV(to);
      return;
    }
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now + delay;
      const p = Math.min(1, Math.max(0, (now - start) / ms));
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms, delay]);
  return v;
}

function Counter({ emoji, value, digits = 0, suffix, label, delay }: { emoji: string; value: number; digits?: number; suffix?: string; label: string; delay: number }) {
  const { fmt } = useLocale();
  const v = useCountUp(value, 1800, delay);
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay / 1000, duration: 0.5 }}
      className="rounded-3xl border border-white/10 bg-white/[.04] p-6 text-center backdrop-blur"
    >
      <div className="text-4xl">{emoji}</div>
      <div className="mt-3 font-black tabular-nums text-gold-400" style={{ fontSize: 'clamp(2rem, 4.2vw, 3.6rem)', lineHeight: 1.05 }}>
        {fmt.num(v, digits)}
        {suffix && <span className="ms-2 text-[0.45em] font-extrabold text-gold-300">{suffix}</span>}
      </div>
      <div className="mt-2 text-sm font-bold text-white/75 md:text-base">{label}</div>
    </motion.div>
  );
}

/** Sheets of paper drifting in the background. */
function Sheets() {
  const sheets = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ i, x: (i * 73) % 100, d: 14 + ((i * 37) % 10), delay: -((i * 29) % 14), r: (i * 47) % 360, s: 0.6 + ((i * 13) % 5) / 10 })), []);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {sheets.map((p) => (
        <motion.div
          key={p.i}
          className="absolute top-[-80px] h-16 w-12 rounded-[3px] border border-white/10 bg-white/[.05]"
          style={{ left: `${p.x}%`, scale: p.s }}
          animate={{ y: ['0vh', '115vh'], rotate: [p.r, p.r + 160], opacity: [0, 0.9, 0] }}
          transition={{ duration: p.d, repeat: Infinity, delay: p.delay, ease: 'linear' }}
        />
      ))}
    </div>
  );
}

export function ClosingSlide() {
  const { t, l, fmt, isRTL, lang } = useLocale();
  const nav = useNavigate();
  const tenant = useDemo((s) => s.tenant);
  const [contact, setContact] = useState(false);
  const n = closingNumbers();
  const max = Math.max(n.paperTotal, n.license);
  const perStudentMonth = n.license / CLOSING.students / 10;
  const demoUrl = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';
  const Back = isRTL ? ArrowRight : ArrowLeft;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !contact && nav('/');
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav, contact]);

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-navy-900 text-white">
      <div className="dot-grid absolute inset-0 opacity-40" />
      <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-gold-500/15 blur-3xl" />
      <Sheets />

      <header className="relative z-10 flex items-center gap-3 px-5 py-4 sm:px-10">
        <button type="button" onClick={() => nav('/')} className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white" aria-label={t('common.startPage')}>
          <Back size={20} />
        </button>
        <SchoolBadge size={38} />
        <span className="hidden truncate font-extrabold sm:inline">{l(tenant.name)}</span>
        <span className="flex-1" />
        <LangToggle />
        <span className="sm:hidden"><Logo tone="light" size="sm" markOnly /></span>
        <span className="hidden sm:inline-flex"><Logo tone="light" size="sm" /></span>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-12 pt-4 sm:px-10 md:pt-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <span className="inline-block rounded-full bg-gold-500/15 px-4 py-1.5 text-sm font-bold text-gold-300">{t('closing.kicker')}</span>
          <h1 className="mt-4 font-black leading-tight text-white" style={{ fontSize: 'clamp(2.2rem, 5.5vw, 4.5rem)' }}>{t('closing.title')}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-white/70 md:text-lg">{t('closing.subtitle', { school: l(tenant.name), n: CLOSING.students })}</p>
        </motion.div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Counter emoji="📄" value={n.sheets} label={t('closing.sheets')} delay={200} />
          <Counter emoji="🌳" value={n.trees} digits={0} label={t('closing.trees')} delay={450} />
          <Counter emoji="🖨️" value={n.paperTotal} suffix={t('common.jod')} label={t('closing.cost')} delay={700} />
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }} className="mt-6 rounded-3xl border border-white/10 bg-white/[.04] p-6 backdrop-blur md:p-8">
          <h2 className="text-lg font-extrabold text-white md:text-xl">{t('closing.compare')}</h2>
          <div className="mt-5 space-y-4">
            <div>
              <div className="mb-1.5 flex justify-between gap-3 text-sm font-bold">
                <span className="text-white/80">📄 {t('closing.paperToday')}</span>
                <span className="tabular-nums">{fmt.num(Math.round(n.paperTotal))} {t('common.jod')}</span>
              </div>
              <div className="h-5 rounded-full bg-white/10">
                <motion.div className="h-5 rounded-full bg-gradient-to-l from-[#E8A317] to-[#D64545]" initial={{ width: 0 }} animate={{ width: `${(100 * n.paperTotal) / max}%` }} transition={{ delay: 1.3, duration: 1.2, ease: 'easeOut' }} />
              </div>
              <p className="mt-1 text-[11px] text-white/45">{t('closing.paperBreakdown', { printing: fmt.num(Math.round(n.printing)), books: fmt.num(Math.round(n.books)) })}</p>
            </div>
            <div>
              <div className="mb-1.5 flex justify-between gap-3 text-sm font-bold">
                <span className="text-white/80">💻 {t('closing.license')}</span>
                <span className="tabular-nums">{fmt.num(n.license)} {t('common.jod')}</span>
              </div>
              <div className="h-5 rounded-full bg-white/10">
                <motion.div className="h-5 rounded-full bg-gradient-to-l from-teal-400 to-teal-600" initial={{ width: 0 }} animate={{ width: `${(100 * n.license) / max}%` }} transition={{ delay: 1.5, duration: 1.2, ease: 'easeOut' }} />
              </div>
              <p className="mt-1 text-[11px] text-white/45">{t('closing.perStudent', { amount: fmt.num(perStudentMonth, 2) })}</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <p className="text-base font-extrabold md:text-lg">
              {n.saving > 0 ? (
                <>✅ {t('closing.saving', { amount: fmt.num(Math.round(n.saving)) })}</>
              ) : (
                <>✅ {t('closing.notJustPaper')}</>
              )}
            </p>
            <Button size="lg" upper icon={<Phone size={18} />} onClick={() => setContact(true)} className="text-base">{t('closing.contact')}</Button>
          </div>
        </motion.div>

        <p className="mt-5 text-center text-[11px] leading-relaxed text-white/40">
          {t('closing.assumptions', {
            students: CLOSING.students, perStudent: CLOSING.sheetsPerStudentPerDay, teachers: CLOSING.teachers, perTeacher: CLOSING.sheetsPerTeacherPerDay,
            office: CLOSING.officeSheetsPerDay, days: CLOSING.schoolDays, cost: CLOSING.costPerSheetJod, books: CLOSING.booksCostPerStudentJod, perTree: fmt.num(CLOSING.sheetsPerTree),
          })}
        </p>
        <p className="mt-2 text-center text-xs font-bold text-white/50">{t('app.poweredBy')}</p>
      </main>

      <Modal open={contact} onClose={() => setContact(false)} size="sm" title={t('closing.contact')}>
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo tone="dark" size="md" secretTap={false} />
          <p className="font-extrabold text-navy-800">{CLOSING.contact.company[lang]}</p>
          {CLOSING.contact.lines.map((line) => <p key={line} className="text-sm text-ink-soft" dir="ltr">{line}</p>)}
          <p className="text-sm text-ink-soft">{t('closing.pilot')}</p>
          <div className="rounded-2xl bg-white p-3 shadow-card"><QrCode value={demoUrl} size={150} /></div>
          <p className="text-xs text-ink-mute">{t('closing.scan')}</p>
        </div>
      </Modal>
    </div>
  );
}
