import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Square, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { bookById } from '@/data/books';
import type { BookPage } from '@/types';
import { useLocale } from '@/lib/useLocale';
import { useReadAloud } from '@/lib/tts';
import { learningService } from '@/services';
import { useUI } from '@/store/ui';
import { useStudent } from './StudentLayout';

export function PageArt({ page }: { page: BookPage }) {
  if (page.kind === 'letter') {
    return (
      <div className="flex items-center justify-center gap-6">
        <span className="font-ar text-[120px] font-black leading-none text-kid-coral drop-shadow-[4px_4px_0_rgba(0,0,0,.08)] md:text-[150px]">{page.letter}</span>
        <motion.span animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2.4 }} className="text-[100px] leading-none md:text-[130px]">{page.art}</motion.span>
      </div>
    );
  }
  if (page.kind === 'count') {
    return (
      <div className="flex flex-col items-center gap-3">
        <div className="flex max-w-md flex-wrap justify-center gap-3" dir="ltr">
          {Array.from({ length: page.count ?? 1 }, (_, i) => (
            <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15 + i * 0.15, type: 'spring' }} className="text-7xl md:text-8xl">{page.art}</motion.span>
          ))}
        </div>
        <span className="font-en text-7xl font-black text-kid-sky drop-shadow-[3px_3px_0_rgba(0,0,0,.08)]">{page.count}</span>
      </div>
    );
  }
  if (page.kind === 'add' && page.add) {
    const [a, b] = page.add;
    const group = (n: number) => (
      <span className="flex flex-wrap justify-center gap-1">{Array.from({ length: n }, (_, i) => <span key={i} className="text-5xl md:text-6xl">{page.art}</span>)}</span>
    );
    return (
      <div className="flex flex-wrap items-center justify-center gap-4 font-en text-6xl font-black text-navy-800" dir="ltr">
        <span className="flex flex-col items-center">{group(a)}<span className="text-kid-sky">{a}</span></span>
        <span className="text-kid-coral">+</span>
        <span className="flex flex-col items-center">{group(b)}<span className="text-kid-sky">{b}</span></span>
        <span className="text-kid-coral">=</span>
        <span className="text-kid-lime">{a + b}</span>
      </div>
    );
  }
  return <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 2.5 }} className="text-[110px] leading-none">{page.art}</motion.div>;
}

export function BookReader() {
  const { bookId = '' } = useParams();
  const [params] = useSearchParams();
  const book = bookById(bookId);
  const { t, l, lang, isRTL } = useLocale();
  const nav = useNavigate();
  const student = useStudent();
  const celebrate = useUI((s) => s.celebrate);
  const initial = Math.max(0, Math.min((book?.pages.length ?? 1) - 1, Number(params.get('page') ?? 1) - 1));
  const [[idx, dir], setPage] = useState<[number, number]>([initial, 0]);
  const finished = useRef(false);
  const page = book?.pages[idx];
  const tts = useReadAloud(page?.text.ar ?? '');

  useEffect(() => {
    if (!book || idx !== book.pages.length - 1 || finished.current) return;
    finished.current = true;
    void learningService.awardStars(student.id, 1);
    void learningService.awardBadge(student.id, 'reader');
    setTimeout(() => celebrate(t('student.finishedBook')), 500);
  }, [idx, book, student.id, celebrate, t]);

  if (!book || !page) return <Navigate to="/student/library" replace />;
  const go = (d: number) => {
    const n = idx + d;
    if (n < 0 || n >= book.pages.length) return;
    tts.stop();
    setPage([n, d]);
  };
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const dx = info.offset.x;
    if (Math.abs(dx) < 70) return;
    // Arabic books turn the other way: in RTL, swiping right goes forward.
    const forward = isRTL ? dx > 0 : dx < 0;
    go(forward ? 1 : -1);
  };
  const flipOrigin = isRTL ? 'right center' : 'left center';

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center gap-3">
        <button type="button" onClick={() => nav('/student/library')} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-kid" aria-label={t('common.back')}>
          <ArrowRight size={26} className="ltr:rotate-180" />
        </button>
        <h1 className="flex-1 truncate text-2xl font-black text-navy-800">{l(book.title)}</h1>
        <span className="rounded-full bg-white px-4 py-2 font-black text-ink-soft shadow-kid">{t('student.page', { n: idx + 1, total: book.pages.length })}</span>
      </div>

      <div className="relative min-h-[340px] flex-1" style={{ perspective: 1400 }}>
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={idx}
            custom={dir}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={onDragEnd}
            initial={{ rotateY: dir === 0 ? 0 : (isRTL ? -1 : 1) * dir * 75, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: (isRTL ? 1 : -1) * 75, opacity: 0 }}
            transition={{ duration: 0.38, ease: 'easeInOut' }}
            style={{ transformOrigin: flipOrigin, background: page.bg }}
            className="absolute inset-0 flex cursor-grab touch-pan-y flex-col items-center justify-center gap-5 overflow-hidden rounded-[32px] border-4 border-white p-6 shadow-[0_10px_0_rgba(0,0,0,.08)] active:cursor-grabbing"
          >
            <span className="absolute bottom-3 end-5 font-en text-lg font-black text-black/20">{page.n}</span>
            <PageArt page={page} />
            <p dir="rtl" lang="ar" className="kid-font max-w-2xl text-center text-3xl font-black leading-[1.9] text-navy-800 md:text-4xl">
              {tts.words.map((w, i) => (
                <motion.span
                  key={i}
                  animate={tts.active === i ? { scale: 1.12, backgroundColor: '#FFC93C' } : { scale: 1, backgroundColor: 'rgba(255,201,60,0)' }}
                  className="mx-1 inline-block rounded-xl px-1.5"
                >
                  {w}
                </motion.span>
              ))}
            </p>
            {lang === 'en' && <p className="-mt-2 text-center text-base font-bold text-ink-soft">{page.text.en}</p>}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button type="button" disabled={idx === 0} onClick={() => go(-1)} className="flex h-16 min-w-[120px] items-center justify-center gap-1 rounded-3xl bg-white px-5 text-lg font-black text-navy-800 shadow-kid disabled:opacity-40">
          <ChevronRight size={26} className="ltr:rotate-180" /> {t('student.prev')}
        </button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => (tts.playing ? tts.stop() : tts.play())}
          className={`flex h-20 items-center gap-3 rounded-full px-8 text-2xl font-black text-white shadow-kid ${tts.playing ? 'bg-kid-coral' : 'bg-teal-600'}`}
          aria-label={t('student.listen')}
        >
          {tts.playing ? <Square size={26} className="fill-current" /> : <Volume2 size={32} />}
          🔊 {tts.playing ? t('student.stop') : t('student.listen')}
        </motion.button>
        <button type="button" disabled={idx === book.pages.length - 1} onClick={() => go(1)} className="flex h-16 min-w-[120px] items-center justify-center gap-1 rounded-3xl bg-gold-500 px-5 text-lg font-black text-navy-900 shadow-kid disabled:opacity-40">
          {t('student.nextPage')} <ChevronLeft size={26} className="ltr:rotate-180" />
        </button>
      </div>
    </div>
  );
}
