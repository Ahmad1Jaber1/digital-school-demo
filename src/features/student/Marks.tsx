import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { GRADED_SUBJECTS } from '@/data/seed';
import { Stars } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { useStudent } from './StudentLayout';

const FACE = ['😐', '😐', '🙂', '😄', '🤩'];

/** Age-appropriate marks: stars and emoji per subject — no numbers. */
export function Marks() {
  const { t, l } = useLocale();
  const student = useStudent();
  const entries = useDemo((s) => s.gradeEntries);
  const subjects = useDemo((s) => s.subjects);
  const mine = useMemo(() => entries.filter((g) => g.studentId === student.id).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)), [entries, student.id]);

  return (
    <div>
      <h1 className="mb-4 text-3xl font-black text-navy-800">😊 {t('student.marks')}</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {GRADED_SUBJECTS.map((sid, i) => {
          const subj = subjects.find((s) => s.id === sid)!;
          const list = mine.filter((g) => g.subjectId === sid);
          const avg = list.length ? Math.round(list.reduce((n, g) => n + g.stars, 0) / list.length) : 0;
          return (
            <motion.div key={sid} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="flex flex-col items-center gap-2 rounded-[28px] bg-white p-4 text-center shadow-kid" style={{ borderBottom: `8px solid ${subj.color}` }}>
              <span className="text-4xl">{subj.emoji}</span>
              <span className="font-black text-navy-800">{l(subj.name)}</span>
              <span className="text-6xl">{avg ? FACE[avg - 1] : '🌱'}</span>
              <Stars value={avg} size={18} />
            </motion.div>
          );
        })}
      </div>
      <h2 className="mb-3 mt-6 text-2xl font-black text-navy-800">{t('student.recent')}</h2>
      <div className="space-y-3">
        {mine.filter((g) => g.feedback).slice(0, 4).map((g) => {
          const subj = subjects.find((s) => s.id === g.subjectId)!;
          return (
            <div key={g.id} className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-kid">
              <span className="text-4xl">{subj.emoji}</span>
              <div className="min-w-0 flex-1">
                <Stars value={g.stars} size={20} />
                <p className="mt-1 font-bold text-navy-800">{l(g.feedback)}</p>
              </div>
              <span className="text-4xl">{FACE[g.stars - 1]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
