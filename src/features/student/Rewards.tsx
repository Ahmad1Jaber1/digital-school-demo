import { motion } from 'framer-motion';
import { BADGES } from '@/data/lesson';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { useStudent } from './StudentLayout';

export function Rewards() {
  const { t, l } = useLocale();
  const student = useStudent();
  const stars = useDemo((s) => s.stars[student.id] ?? 0);
  const streak = useDemo((s) => s.streaks[student.id] ?? 0);
  const earned = useDemo((s) => s.badges[student.id] ?? []);
  const nextGoal = Math.ceil((stars + 1) / 10) * 10;

  return (
    <div>
      <h1 className="mb-4 text-3xl font-black text-navy-800">⭐ {t('student.rewards')}</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-kid-sun to-gold-500 p-6 text-navy-900 shadow-kid">
          <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 18, ease: 'linear' }} className="absolute -end-8 -top-8 text-[150px] opacity-30">⭐</motion.span>
          <div className="relative">
            <div className="text-lg font-black">{t('student.totalStars')}</div>
            <div className="font-en text-7xl font-black">{stars}</div>
            <div className="mt-3 h-5 overflow-hidden rounded-full bg-white/50">
              <motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${((stars % 10) / 10) * 100}%` }} />
            </div>
            <div className="mt-1 text-sm font-black" dir="ltr">{stars} / {nextGoal} ⭐</div>
          </div>
        </div>
        <div className="flex items-center gap-5 rounded-[32px] bg-white p-6 shadow-kid">
          <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} className="text-8xl">🔥</motion.span>
          <div>
            <div className="text-lg font-black text-ink-soft">{t('student.streak')}</div>
            <div className="text-5xl font-black text-kid-coral">{t('student.streakDays', { n: streak })}</div>
            <div className="mt-2 flex gap-1.5">
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} className={`h-4 w-6 rounded-full ${i < Math.min(streak, 7) ? 'bg-kid-coral' : 'bg-line'}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <h2 className="mb-3 mt-6 text-2xl font-black text-navy-800">🏅 {t('student.badges')}</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {BADGES.map((b, i) => {
          const has = earned.includes(b.id);
          return (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`flex flex-col items-center gap-2 rounded-[28px] p-4 text-center shadow-kid ${has ? 'bg-white' : 'bg-white/50'}`}
            >
              <span className="flex h-20 w-20 items-center justify-center rounded-full text-5xl" style={{ background: has ? `${b.color}33` : '#E3E8EF', filter: has ? undefined : 'grayscale(1) opacity(.5)' }}>
                {b.emoji}
              </span>
              <span className={`font-black ${has ? 'text-navy-800' : 'text-ink-mute'}`}>{l(b.name)}</span>
              {!has && <span className="text-xs font-bold text-ink-mute">🔒 {t('student.locked')}</span>}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
