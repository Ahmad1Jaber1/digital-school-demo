import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { KidAvatar } from '@/components/ui/Avatar';
import { SimBadge } from '@/components/ui/misc';
import { useDemo, type CheckInResult } from '@/store/demoStore';
import { attendanceService } from '@/services';
import { useLocale } from '@/lib/useLocale';
import { useSimMinutes } from '@/lib/useSim';
import { toMinutes } from '@/lib/time';
import { KidButton, KidOverlay } from './kit';
import { useStudent } from './StudentLayout';

export function useStudentCheckIn(studentId: string) {
  return useDemo((s) => s.attendanceEvents.find((e) => e.userId === studentId && e.type === 'check_in' && e.geofenceResult === 'inside'));
}

/** Check-in flow: locating → success (parent notified) or friendly rejection (logged). */
function CheckInFlow({ open, onClose, studentId }: { open: boolean; onClose: () => void; studentId: string }) {
  const { t } = useLocale();
  const [state, setState] = useState<'idle' | 'locating' | CheckInResult['status']>('idle');
  const [time, setTime] = useState('');
  const celebrate = (r: CheckInResult) => {
    setState(r.status);
    setTime(r.time);
  };
  const running = useRef(false);
  const start = async () => {
    if (running.current) return;
    running.current = true;
    setState('locating');
    try {
      celebrate(await attendanceService.checkIn(studentId));
    } finally {
      running.current = false;
    }
  };
  // Start automatically when opened.
  useEffect(() => {
    if (open) void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const close = () => {
    setState('idle');
    onClose();
  };

  return (
    <KidOverlay open={open} onClose={state === 'locating' ? undefined : close}>
      <div className="absolute end-4 top-4"><SimBadge /></div>
      {state === 'locating' && (
        <div className="flex flex-col items-center gap-5 py-6">
          <div className="relative flex h-28 w-28 items-center justify-center">
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-teal-500/40" />
            <span className="absolute inset-3 animate-pulse-ring rounded-full bg-teal-500/30 [animation-delay:.5s]" />
            <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-teal-600 text-white"><MapPin size={40} /></span>
          </div>
          <p className="text-2xl font-black text-navy-800">{t('student.locating')}</p>
        </div>
      )}
      {(state === 'ok' || state === 'already') && (
        <div className="flex flex-col items-center gap-3 py-2">
          <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 10 }} className="flex h-28 w-28 items-center justify-center rounded-full bg-success text-6xl text-white shadow-kid">
            ✓
          </motion.div>
          {['🎉', '⭐', '🎈', '✨', '🌟', '🎊'].map((e, i) => (
            <motion.span key={i} className="pointer-events-none absolute text-4xl" style={{ top: '30%', left: '50%' }} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: (i - 2.5) * 60, y: [-10, -120 - (i % 2) * 40, -60], opacity: [1, 1, 0] }} transition={{ duration: 1.6 }}>
              {e}
            </motion.span>
          ))}
          <h2 className="text-3xl font-black text-navy-800">{t('student.checkInOk')}</h2>
          <p className="text-lg font-bold text-ink-soft">{t('student.checkInOkSub', { time })}</p>
          <p className="rounded-full bg-teal-50 px-4 py-2 font-black text-teal-700">{t('student.parentTold')}</p>
          <KidButton className="mt-2" onClick={close}>{t('student.great')}</KidButton>
        </div>
      )}
      {state === 'rejected' && (
        <motion.div animate={{ x: [0, -10, 10, -6, 6, 0] }} transition={{ duration: 0.5 }} className="flex flex-col items-center gap-3 py-2">
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-warning-soft text-6xl">🏠</div>
          <h2 className="text-3xl font-black text-navy-800">{t('student.checkInFail')}</h2>
          <p className="text-lg font-bold text-ink-soft">{t('student.checkInFailSub')}</p>
          <div className="mt-2 flex gap-3">
            <KidButton color="#1E8FA5" onClick={() => void start()}>{t('student.tryAgain')}</KidButton>
            <KidButton color="#8592A8" onClick={close}>{t('common.close')}</KidButton>
          </div>
        </motion.div>
      )}
    </KidOverlay>
  );
}

export function StudentHome() {
  const { t, l, fmt } = useLocale();
  const student = useStudent();
  const minutes = useSimMinutes();
  const today = useDemo((s) => s.today);
  const allSlots = useDemo((s) => s.timetable);
  const subjects = useDemo((s) => s.subjects);
  const assignments = useDemo((s) => s.assignments);
  const submissions = useDemo((s) => s.submissions);
  const stars = useDemo((s) => s.stars[student.id] ?? 0);
  const cls = useDemo((s) => s.classes.find((c) => c.id === student.classId));
  const checkIn = useStudentCheckIn(student.id);
  const [flow, setFlow] = useState(false);

  const slots = useMemo(() => allSlots.filter((s) => s.classId === student.classId), [allSlots, student.classId]);
  const pending = useMemo(
    () => assignments.filter((a) => a.classId === student.classId && a.dueDate >= today && !submissions.some((s) => s.assignmentId === a.id && s.studentId === student.id)),
    [assignments, submissions, student, today],
  );
  const first = l(student.name).split(' ')[0];
  const greeting = minutes < toMinutes('11:30') ? t('student.greetingMorning', { name: first }) : t('student.greetingDay', { name: first });

  return (
    <div className="space-y-5">
      {/* greeting + check-in */}
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-kid-sky to-teal-600 p-5 text-white shadow-kid">
          <span className="absolute -end-6 -top-6 text-[120px] opacity-20">☀️</span>
          <div className="relative flex items-center gap-4">
            <KidAvatar spec={student.avatar} size={84} ring="#fff" />
            <div>
              <h1 className="text-2xl font-black leading-tight text-white md:text-3xl">{greeting}</h1>
              <p className="mt-1 font-bold text-white/85">{fmt.dateLong(today)}</p>
              <p className="text-sm font-bold text-white/70">{cls ? l(cls.name) : ''}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center gap-2 rounded-[28px] bg-white p-4 shadow-kid">
          {checkIn ? (
            <>
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success-soft text-4xl">✅</div>
              <div className="text-xl font-black text-success">{t('student.checkedIn')}</div>
              <div className="text-sm font-bold text-ink-soft">{t('student.checkedInAt', { time: fmt.time(checkIn.timestamp) })}</div>
            </>
          ) : (
            <>
              <motion.div animate={{ scale: [1, 1.04, 1] }} transition={{ repeat: Infinity, duration: 1.8 }} className="w-full">
                <KidButton className="h-20 w-full text-2xl" color="#22A06B" onClick={() => setFlow(true)}>
                  📍 {t('student.checkIn')}
                </KidButton>
              </motion.div>
              <SimBadge />
            </>
          )}
        </div>
      </div>

      {/* schedule */}
      <section>
        <h2 className="mb-2.5 text-xl font-black text-navy-800">🗓️ {t('student.schedule')}</h2>
        <div className="scrollbar-thin -mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
          {slots.map((slot) => {
            const subj = subjects.find((s) => s.id === slot.subjectId);
            const isNow = minutes >= toMinutes(slot.start) && minutes < toMinutes(slot.end);
            const past = minutes >= toMinutes(slot.end);
            const color = subj?.color ?? '#8BD346';
            return (
              <div
                key={slot.id}
                className={`relative flex min-w-[118px] flex-col items-center gap-1 rounded-3xl border-4 p-3 text-center transition ${isNow ? 'scale-105 shadow-kid' : ''} ${past ? 'opacity-50' : ''}`}
                style={{ background: `${color}22`, borderColor: isNow ? color : 'transparent' }}
              >
                {isNow && <span className="absolute -top-3 rounded-full px-2.5 py-0.5 text-xs font-black text-white" style={{ background: color }}>{t('student.now')}</span>}
                <span className="text-4xl">{subj?.emoji ?? '🍎'}</span>
                <span className="text-sm font-black text-navy-800">{subj ? l(subj.name) : t('student.break')}</span>
                <span className="font-en text-xs font-bold text-ink-soft" dir="ltr">{slot.start}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* tasks + stars */}
      <section className="grid gap-4 md:grid-cols-[1.6fr_1fr]">
        <div>
          <h2 className="mb-2.5 text-xl font-black text-navy-800">✅ {t('student.tasks')}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <Link to="/student/assignments" className="flex min-h-[110px] flex-col justify-between rounded-3xl bg-kid-grape p-4 text-white shadow-kid transition active:translate-y-0.5">
              <span className="text-4xl">📝</span>
              <span className="text-lg font-black leading-tight">{pending.length ? `${pending.length} ${t('student.taskHomework')}` : t('student.noHomework')}</span>
            </Link>
            <Link to="/student/lesson" className="flex min-h-[110px] flex-col justify-between rounded-3xl bg-kid-lime p-4 text-white shadow-kid transition active:translate-y-0.5">
              <span className="text-4xl">🧩</span>
              <span className="text-lg font-black leading-tight">{t('student.taskLesson')}</span>
            </Link>
            <Link to="/student/book/book-letters" className="flex min-h-[110px] flex-col justify-between rounded-3xl bg-kid-pink p-4 text-white shadow-kid transition active:translate-y-0.5">
              <span className="text-4xl">📖</span>
              <span className="text-lg font-black leading-tight">{t('student.taskBook')}</span>
            </Link>
          </div>
        </div>
        <Link to="/student/rewards" className="flex flex-col items-center justify-center rounded-[28px] bg-gradient-to-br from-kid-sun to-gold-500 p-4 text-navy-900 shadow-kid">
          <motion.span animate={{ rotate: [0, 12, -12, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="text-6xl">⭐</motion.span>
          <span className="font-en text-5xl font-black">{stars}</span>
          <span className="font-black">{t('student.stars')}</span>
        </Link>
      </section>

      <CheckInFlow open={flow} onClose={() => setFlow(false)} studentId={student.id} />
    </div>
  );
}
