import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BOOKS } from '@/data/books';
import { useLocale } from '@/lib/useLocale';

export function BookCover({ bookId, size = 'lg' }: { bookId: string; size?: 'sm' | 'lg' }) {
  const { l } = useLocale();
  const book = BOOKS.find((b) => b.id === bookId)!;
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden rounded-e-3xl rounded-s-lg text-white shadow-[6px_8px_0_rgba(0,0,0,.12)] ${size === 'lg' ? 'aspect-[3/4] w-full' : 'h-28 w-20'}`}
      style={{ background: book.cover.bg }}
    >
      <span className="absolute inset-y-0 start-0 w-3 bg-black/15" />
      <span className="absolute -end-6 -top-6 h-24 w-24 rounded-full bg-white/20" />
      <span className="absolute -bottom-8 start-6 h-20 w-20 rounded-full bg-white/15" />
      <span className={size === 'lg' ? 'text-8xl drop-shadow' : 'text-4xl'}>{book.cover.emoji}</span>
      {size === 'lg' && <span className="mt-3 px-3 text-center text-2xl font-black drop-shadow">{l(book.title)}</span>}
    </div>
  );
}

export function Library() {
  const { t, l } = useLocale();
  return (
    <div>
      <h1 className="mb-4 text-3xl font-black text-navy-800">📚 {t('student.library')}</h1>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
        {BOOKS.map((b, i) => (
          <motion.div key={b.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Link to={`/student/book/${b.id}`} className="group block">
              <motion.div whileHover={{ rotate: -2, y: -6 }} whileTap={{ scale: 0.96 }}>
                <BookCover bookId={b.id} />
              </motion.div>
              <div className="mt-3 flex items-center justify-between gap-2 px-1">
                <div>
                  <div className="text-lg font-black text-navy-800">{l(b.title)}</div>
                  <div className="text-sm font-bold text-ink-mute">{t('student.pages', { n: b.pages.length })}</div>
                </div>
                <span className="rounded-2xl bg-navy-800 px-4 py-2.5 font-black text-white shadow-kid">{t('student.read')} ▸</span>
              </div>
            </Link>
          </motion.div>
        ))}
        <Link to="/student/lesson" className="flex aspect-[3/4] flex-col items-center justify-center gap-3 rounded-3xl border-4 border-dashed border-kid-lime bg-kid-lime/10 p-4 text-center">
          <span className="text-7xl">🧩</span>
          <span className="text-xl font-black text-navy-800">{t('student.taskLesson')}</span>
        </Link>
      </div>
    </div>
  );
}
