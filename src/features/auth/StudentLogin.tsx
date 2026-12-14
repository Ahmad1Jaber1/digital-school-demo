import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, QrCode, Delete } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TabletShell } from '@/components/layout/TabletShell';
import { KidAvatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { FEATURED } from '@/data/seed';
import { useDemo } from '@/store/demoStore';
import { useSession } from '@/store/session';
import { useLocale } from '@/lib/useLocale';

const PICTURES = ['🍎', '🚗', '⭐', '🐱', '🌈', '🎈', '🌙', '🐟', '🌻'];

export function StudentLogin() {
  const { t, l } = useLocale();
  const nav = useNavigate();
  const allStudents = useDemo((s) => s.students);
  const classes = useDemo((s) => s.classes);
  const setStudent = useSession((s) => s.setStudent);
  const students = useMemo(() => allStudents.filter((s) => s.classId === FEATURED.classId), [allStudents]);
  const cls = classes.find((c) => c.id === FEATURED.classId);
  const [picked, setPicked] = useState<string | null>(null);
  const [pics, setPics] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrDone, setQrDone] = useState(false);
  const student = students.find((s) => s.id === picked);

  const finish = (id: string) => {
    setStudent(id);
    setSuccess(true);
    setTimeout(() => nav('/student/home'), 1100);
  };

  useEffect(() => {
    if (pics.length === 3 && picked) {
      const tmr = setTimeout(() => finish(picked), 350);
      return () => clearTimeout(tmr);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pics, picked]);

  useEffect(() => {
    if (!qrOpen) return;
    setQrDone(false);
    const a = setTimeout(() => setQrDone(true), 2200);
    const b = setTimeout(() => {
      setQrOpen(false);
      finish(FEATURED.studentId);
    }, 3200);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qrOpen]);

  return (
    <TabletShell>
      <div className="flex items-center justify-between gap-3 bg-gradient-to-l from-kid-sky/30 via-kid-sun/20 to-kid-pink/25 px-5 py-4">
        <button type="button" onClick={() => (picked ? (setPicked(null), setPics([])) : nav('/'))} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-navy-800 shadow-kid active:translate-y-0.5" aria-label={t('common.back')}>
          <ArrowRight size={26} className="ltr:rotate-180" />
        </button>
        <div className="flex items-center gap-3">
          <SchoolBadge size={44} />
          <div className="text-center">
            <div className="text-lg font-black text-navy-800">{cls ? l(cls.name) : ''}</div>
          </div>
        </div>
        <button type="button" onClick={() => setQrOpen(true)} className="flex h-14 items-center gap-2 rounded-2xl bg-navy-800 px-4 font-black text-white shadow-kid active:translate-y-0.5">
          <QrCode size={24} />
          <span className="hidden sm:inline">{t('login.scanQr')}</span>
        </button>
      </div>

      <div className="relative flex-1 overflow-y-auto px-5 py-5">
        <AnimatePresence mode="wait">
          {!picked ? (
            <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <h1 className="mb-5 text-center text-2xl font-black text-navy-800 md:text-3xl">{t('login.pickAvatar')}</h1>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-5">
                {students.map((s, i) => (
                  <motion.button
                    key={s.id}
                    type="button"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.015 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setPicked(s.id)}
                    className={`flex min-h-[56px] flex-col items-center gap-1.5 rounded-3xl bg-white p-2.5 shadow-kid transition hover:-translate-y-0.5 ${s.id === FEATURED.studentId ? 'ring-4 ring-gold-500' : ''}`}
                  >
                    <KidAvatar spec={s.avatar} size={64} />
                    <span className="line-clamp-1 text-sm font-extrabold text-navy-800">{l(s.name).split(' ')[0]}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div key="pics" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="mx-auto flex max-w-lg flex-col items-center">
              {student && <KidAvatar spec={student.avatar} size={96} ring="#DA9A2B" />}
              <h1 className="mt-3 text-2xl font-black text-navy-800">{t('login.welcome', { name: student ? l(student.name).split(' ')[0] : '' })}</h1>
              <p className="mt-1 font-bold text-ink-soft">{t('login.pickPictures')}</p>
              <div className="my-5 flex gap-3" dir="ltr">
                {[0, 1, 2].map((i) => (
                  <motion.div key={i} animate={pics[i] ? { scale: [1.2, 1] } : {}} className={`flex h-[72px] w-[72px] items-center justify-center rounded-3xl border-4 border-dashed text-4xl ${pics[i] ? 'border-gold-500 bg-gold-100' : 'border-line bg-white'}`}>
                    {pics[i] ?? ''}
                  </motion.div>
                ))}
                <button type="button" onClick={() => setPics((p) => p.slice(0, -1))} className="flex h-[72px] w-[60px] items-center justify-center rounded-3xl bg-white text-ink-soft shadow-kid" aria-label={t('login.clear')}>
                  <Delete size={26} />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {PICTURES.map((p) => (
                  <motion.button
                    key={p}
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    disabled={pics.length >= 3}
                    onClick={() => setPics((x) => (x.length < 3 ? [...x, p] : x))}
                    className="flex h-[84px] w-[84px] items-center justify-center rounded-3xl bg-white text-5xl shadow-kid transition hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {p}
                  </motion.button>
                ))}
              </div>
              {student?.id === FEATURED.studentId && <p className="mt-4 text-sm font-bold text-ink-mute">{t('login.hintPictures')}</p>}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {success && (
            <motion.div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#FFF9EE]/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {['⭐', '🌟', '✨', '⭐', '🌟', '✨', '⭐', '🌟'].map((s, i) => (
                <motion.span
                  key={i}
                  className="absolute text-4xl"
                  initial={{ x: 0, y: 0, scale: 0 }}
                  animate={{ x: Math.cos((i / 8) * Math.PI * 2) * 160, y: Math.sin((i / 8) * Math.PI * 2) * 120, scale: 1.2, opacity: [1, 1, 0] }}
                  transition={{ duration: 1 }}
                >
                  {s}
                </motion.span>
              ))}
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }} className="text-7xl">🎉</motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Modal open={qrOpen} onClose={() => setQrOpen(false)} title={t('login.scanQr')} size="sm">
        <div className="flex flex-col items-center gap-4 py-2">
          <div className="relative h-56 w-56 overflow-hidden rounded-3xl bg-navy-900">
            <div className="absolute inset-6 grid grid-cols-5 gap-1 opacity-70">
              {Array.from({ length: 25 }, (_, i) => (
                <span key={i} className={`rounded-sm ${[0, 1, 4, 5, 7, 9, 12, 15, 17, 19, 20, 21, 23, 24].includes(i) ? 'bg-white' : 'bg-transparent'}`} />
              ))}
            </div>
            {['start-3 top-3 border-s-4 border-t-4', 'end-3 top-3 border-e-4 border-t-4', 'start-3 bottom-3 border-s-4 border-b-4', 'end-3 bottom-3 border-e-4 border-b-4'].map((c) => (
              <span key={c} className={`absolute h-10 w-10 rounded-md border-gold-500 ${c}`} />
            ))}
            {!qrDone && <span className="absolute inset-x-4 h-1 animate-scan rounded-full bg-gold-500 shadow-[0_0_16px_4px_rgba(218,154,43,.6)]" />}
            {qrDone && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute inset-0 flex items-center justify-center bg-success/80 text-6xl">✓</motion.div>
            )}
          </div>
          <p className="text-center font-bold text-navy-800">{qrDone ? t('login.scanned') : t('login.scanning')}</p>
        </div>
      </Modal>
    </TabletShell>
  );
}
