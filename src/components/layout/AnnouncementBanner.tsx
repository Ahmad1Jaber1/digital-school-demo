import { AnimatePresence, motion } from 'framer-motion';
import { Megaphone, X } from 'lucide-react';
import { useState } from 'react';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';

/** Latest announcement as a dismissible banner (teacher & child apps). */
export function AnnouncementBanner({ audience, kid = false, classIds }: { audience: string; kid?: boolean; classIds?: string[] }) {
  const { t, l } = useLocale();
  const announcements = useDemo((s) => s.announcements);
  const classes = useDemo((s) => s.classes);
  // Only announcements addressed to this user's class(es), grade or the whole school.
  const latest = announcements.find((a) => {
    if (a.scope.kind === 'school' || !classIds) return true;
    if (a.scope.kind === 'class') return classIds.includes(a.scope.classId);
    const gradeId = a.scope.gradeId;
    return classIds.some((id) => classes.find((c) => c.id === id)?.gradeId === gradeId);
  });
  const [dismissed, setDismissed] = useState<string | null>(null);
  const show = latest && dismissed !== latest.id;
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key={latest.id + audience}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="no-print overflow-hidden"
        >
          <div className={`flex items-center gap-3 px-4 py-2.5 sm:px-8 ${kid ? 'rounded-2xl bg-kid-sun/30 text-navy-900' : 'border-b border-gold-500/30 bg-gold-100 text-navy-800'}`}>
            <Megaphone size={18} className="shrink-0 text-gold-700" />
            <p className="min-w-0 flex-1 truncate text-sm">
              <span className="font-extrabold">{l(latest.title)}</span>
              <span className="hidden text-ink-soft sm:inline"> — {l(latest.body)}</span>
            </p>
            <button type="button" onClick={() => setDismissed(latest.id)} className="rounded-full p-1 text-ink-soft hover:bg-black/5" aria-label={t('common.close')}>
              <X size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
