import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { bookById } from '@/data/books';
import { useLocale } from '@/lib/useLocale';
import { PageArt } from '@/features/student/BookReader';

/** Opens a specific book page — the link between a lesson plan and the digital book. */
export function BookPagePreview({ bookId, page, open, onClose }: { bookId: string; page: number; open: boolean; onClose: () => void }) {
  const { t, l, lang } = useLocale();
  const book = bookById(bookId);
  const [n, setN] = useState(page);
  useEffect(() => setN(page), [page, open]);
  const p = book?.pages.find((x) => x.n === n);
  if (!book) return null;
  return (
    <Modal open={open} onClose={onClose} size="lg" title={`${t('teacher.pagePreview')} — ${l(book.title)}`}>
      {p && (
        <div className="kid-font flex min-h-[340px] flex-col items-center justify-center gap-5 rounded-3xl border-4 border-white p-6 shadow-card" style={{ background: p.bg }}>
          <PageArt page={p} />
          <p dir="rtl" className="text-center text-3xl font-black leading-relaxed text-navy-800">{p.text.ar}</p>
          {lang === 'en' && <p className="-mt-3 text-sm font-bold text-ink-soft">{p.text.en}</p>}
        </div>
      )}
      <div className="mt-4 flex items-center justify-between">
        <button type="button" disabled={n <= 1} onClick={() => setN(n - 1)} className="btn h-9 border border-line px-3 text-sm disabled:opacity-40"><ChevronRight size={16} className="ltr:rotate-180" /></button>
        <span className="text-sm font-bold text-ink-soft">{t('student.page', { n, total: book.pages.length })}</span>
        <button type="button" disabled={n >= book.pages.length} onClick={() => setN(n + 1)} className="btn h-9 border border-line px-3 text-sm disabled:opacity-40"><ChevronLeft size={16} className="ltr:rotate-180" /></button>
      </div>
    </Modal>
  );
}
