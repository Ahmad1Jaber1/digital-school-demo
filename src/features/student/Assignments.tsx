import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { DrawPad } from '@/components/ui/DrawPad';
import { Stars } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { learningService } from '@/services';
import { useLocale } from '@/lib/useLocale';
import { KidButton, KidOverlay } from './kit';
import { useStudent } from './StudentLayout';

export function AssignmentsList() {
  const { t, l, fmt } = useLocale();
  const student = useStudent();
  const assignments = useDemo((s) => s.assignments);
  const submissions = useDemo((s) => s.submissions);
  const grades = useDemo((s) => s.gradeEntries);
  const subjects = useDemo((s) => s.subjects);
  const list = useMemo(
    () => assignments.filter((a) => a.classId === student.classId).sort((a, b) => b.dueDate.localeCompare(a.dueDate)),
    [assignments, student.classId],
  );

  return (
    <div>
      <h1 className="mb-4 text-3xl font-black text-navy-800">📝 {t('student.homework')}</h1>
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((a, i) => {
          const subj = subjects.find((s) => s.id === a.subjectId);
          const sub = submissions.find((s) => s.assignmentId === a.id && s.studentId === student.id);
          const grade = grades.find((g) => g.assignmentId === a.id && g.studentId === student.id);
          const status = grade ? 'graded' : sub ? 'submitted' : 'todo';
          return (
            <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Link to={`/student/assignments/${a.id}`} className={`flex items-center gap-4 rounded-3xl bg-white p-4 shadow-kid transition active:translate-y-0.5 ${status === 'todo' ? 'ring-4 ring-kid-grape/40' : ''}`}>
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-4xl" style={{ background: `${subj?.color}33` }}>{subj?.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-lg font-black text-navy-800">{l(a.title)}</div>
                  <div className="text-sm font-bold text-ink-mute">{t('student.due', { date: fmt.date(a.dueDate, { weekday: 'long', day: 'numeric', month: 'short' }) })}</div>
                </div>
                {status === 'todo' && <span className="rounded-full bg-kid-grape px-3 py-1.5 text-sm font-black text-white">{t('student.todo')}</span>}
                {status === 'submitted' && <span className="rounded-full bg-teal-50 px-3 py-1.5 text-sm font-black text-teal-700">{t('student.submitted')}</span>}
                {status === 'graded' && grade && <Stars value={grade.stars} size={14} />}
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function AssignmentDo() {
  const { id = '' } = useParams();
  const { t, l } = useLocale();
  const nav = useNavigate();
  const student = useStudent();
  const toast = useUI((s) => s.toast);
  const celebrate = useUI((s) => s.celebrate);
  const a = useDemo((s) => s.assignments.find((x) => x.id === id));
  const existing = useDemo((s) => s.submissions.find((x) => x.assignmentId === id && x.studentId === student.id));
  const grade = useDemo((s) => s.gradeEntries.find((g) => g.assignmentId === id && g.studentId === student.id));
  const [answers, setAnswers] = useState<Record<string, string>>(existing?.answers ?? {});
  const [drawing, setDrawing] = useState<string | undefined>(existing?.drawing);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  if (!a) return <Navigate to="/student/assignments" replace />;
  const readOnly = !!existing;

  const complete = a.items.every((it) => (it.kind === 'draw' ? !!drawing : !!answers[it.id]));
  const send = async () => {
    if (!complete) {
      toast(t('student.needAnswers'), 'warning');
      return;
    }
    setSending(true);
    await learningService.submitAssignment(student.id, a.id, { ...answers, ...(drawing ? Object.fromEntries(a.items.filter((i) => i.kind === 'draw').map((i) => [i.id, 'drawing'])) : {}) }, drawing);
    await learningService.awardStars(student.id, 1);
    setSending(false);
    setSent(true);
    celebrate('+1 ⭐');
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <button type="button" onClick={() => nav('/student/assignments')} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-kid" aria-label={t('common.back')}>
          <ArrowRight size={26} className="ltr:rotate-180" />
        </button>
        <h1 className="flex-1 text-2xl font-black text-navy-800">{l(a.title)}</h1>
        {grade && <Stars value={grade.stars} size={22} />}
      </div>
      {readOnly && (
        <div className="mb-4 rounded-3xl bg-teal-50 px-5 py-3 font-black text-teal-700">
          ✓ {t('student.viewOnly')}
          {grade?.feedback && <span className="block text-sm font-bold text-navy-800">{t('student.teacherSays')}: {l(grade.feedback)}</span>}
        </div>
      )}
      <div className="space-y-4">
        {a.items.map((it, n) => (
          <div key={it.id} className="rounded-[28px] bg-white p-5 shadow-kid">
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-500 font-en text-lg font-black text-navy-900">{n + 1}</span>
              <h2 className="text-2xl font-black text-navy-800">{l(it.prompt)}</h2>
            </div>
            {it.art && <div className="mb-3 text-center text-5xl" dir="ltr">{it.art}</div>}
            {it.kind !== 'draw' && it.options && (
              <div className="grid grid-cols-3 gap-3">
                {it.options.map((o) => {
                  const chosen = answers[it.id] === o;
                  return (
                    <motion.button
                      key={o}
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      disabled={readOnly}
                      onClick={() => setAnswers((prev) => ({ ...prev, [it.id]: o }))}
                      className={`flex h-24 items-center justify-center rounded-3xl border-4 text-5xl font-black shadow-kid transition ${chosen ? 'border-gold-500 bg-gold-100' : 'border-transparent bg-bg'} ${it.kind === 'count' ? 'font-en text-navy-800' : ''}`}
                    >
                      {o}
                    </motion.button>
                  );
                })}
              </div>
            )}
            {it.kind === 'draw' &&
              (readOnly ? (
                drawing ? <img src={drawing} alt="" className="mx-auto w-full max-w-xl rounded-3xl border-4 border-line" /> : <div className="flex h-40 items-center justify-center rounded-3xl bg-bg text-6xl">✏️</div>
              ) : (
                <div className="mx-auto max-w-xl"><DrawPad onChange={setDrawing} clearLabel={t('student.clear')} /></div>
              ))}
          </div>
        ))}
      </div>
      {!readOnly && (
        <div className="sticky bottom-0 mt-5 flex justify-center bg-gradient-to-t from-[#FFF9EE] pb-1 pt-4">
          <KidButton className="h-16 w-full max-w-sm text-2xl" color={complete ? '#22A06B' : '#8592A8'} disabled={sending} onClick={() => void send()}>
            {sending ? t('student.sending') : `📤 ${t('student.send')}`}
          </KidButton>
        </div>
      )}
      <KidOverlay open={sent} onClose={() => nav('/student/assignments')}>
        <div className="text-7xl">🎉</div>
        <h2 className="mt-3 text-3xl font-black text-navy-800">{t('student.sentTitle')}</h2>
        <p className="mt-1 text-lg font-bold text-ink-soft">{t('student.sentSub')}</p>
        <KidButton className="mt-5" onClick={() => nav('/student/assignments')}>{t('student.great')}</KidButton>
      </KidOverlay>
    </div>
  );
}
