import { ArrowRight, Check, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { KidAvatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, Chip, EmptyState, SectionTitle } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import type { GradeEntry, L10n } from '@/types';
import { useTeacher } from './TeacherLayout';

function useQueue() {
  const teacher = useTeacher();
  const submissions = useDemo((s) => s.submissions);
  const assignments = useDemo((s) => s.assignments);
  return useMemo(
    () => submissions
      .filter((s) => s.status === 'submitted' && assignments.some((a) => a.id === s.assignmentId && a.teacherId === teacher.id))
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
    [submissions, assignments, teacher.id],
  );
}

export function GradingQueue() {
  const { t, l, fmt } = useLocale();
  const nav = useNavigate();
  const queue = useQueue();
  const students = useDemo((s) => s.students);
  const assignments = useDemo((s) => s.assignments);
  const subjects = useDemo((s) => s.subjects);
  return (
    <div>
      <SectionTitle title={t('teacher.gradingTitle')} subtitle={t('teacher.gradingSub', { n: queue.length })} />
      <Card>
        {queue.length === 0 && <EmptyState emoji="🎉" title={t('teacher.queueEmpty')} />}
        <ul className="divide-y divide-line">
          {queue.map((sub) => {
            const st = students.find((x) => x.id === sub.studentId)!;
            const a = assignments.find((x) => x.id === sub.assignmentId)!;
            const subj = subjects.find((x) => x.id === a.subjectId);
            return (
              <li key={sub.id}>
                <button type="button" onClick={() => nav(`/teacher/grading/${sub.id}`)} className="flex w-full items-center gap-4 px-5 py-3.5 text-start transition hover:bg-bg">
                  <KidAvatar spec={st.avatar} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-navy-800">{l(st.name)}</div>
                    <div className="truncate text-sm text-ink-soft">{subj?.emoji} {l(a.title)}</div>
                  </div>
                  {sub.autoScore && <Chip tone={sub.autoScore.correct === sub.autoScore.total ? 'success' : 'warning'}>{t('teacher.autoScore', { c: sub.autoScore.correct, t: sub.autoScore.total })}</Chip>}
                  <span className="hidden text-xs text-ink-mute sm:block">{t('teacher.submittedAt', { time: `${fmt.date(sub.submittedAt)} ${fmt.time(sub.submittedAt)}` })}</span>
                  <span className="rounded-full bg-gold-500 px-4 py-1.5 text-sm font-bold text-navy-900">{t('teacher.openSubmission')}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}

const FEEDBACK: Record<number, L10n> = {
  5: { ar: 'أحسنتِ يا {n}! عمل رائع ومرتّب، استمري هكذا 🌟', en: 'Well done {n}! Wonderful, neat work — keep it up 🌟' },
  4: { ar: 'عمل جميل يا {n} 👏 نتدرّب قليلاً على كتابة الحرف.', en: 'Lovely work {n} 👏 a little more practice writing the letter.' },
  3: { ar: 'محاولة جيدة يا {n}، سنراجع الحرف معاً غداً 🙂', en: 'Good try {n} — we will review the letter together tomorrow 🙂' },
  2: { ar: 'شكراً على المحاولة يا {n}، نحتاج تدريباً إضافياً في الصف 💪', en: 'Thanks for trying {n} — some extra practice in class will help 💪' },
  1: { ar: 'سنعمل معاً على هذا الدرس يا {n} 💛', en: 'We will work on this lesson together, {n} 💛' },
};

export function GradingDetail() {
  const { id = '' } = useParams();
  return <GradingDetailInner key={id} id={id} />;
}

function GradingDetailInner({ id }: { id: string }) {
  const { t, l, lang, fmt } = useLocale();
  const nav = useNavigate();
  const queue = useQueue();
  const sub = useDemo((s) => s.submissions.find((x) => x.id === id));
  const a = useDemo((s) => s.assignments.find((x) => x.id === sub?.assignmentId));
  const st = useDemo((s) => s.students.find((x) => x.id === sub?.studentId));
  const publish = useDemo((s) => s.publishGrade);
  const toast = useUI((s) => s.toast);
  const auto = sub?.autoScore ? Math.max(2, Math.round(1 + (sub.autoScore.correct / Math.max(1, sub.autoScore.total)) * 4)) : 4;
  const [stars, setStars] = useState<number>(auto);
  const [text, setText] = useState('');
  if (!sub || !a || !st) return <Navigate to="/teacher/grading" replace />;
  const first = l(st.name).split(' ')[0];
  const suggest = () => setText(FEEDBACK[stars][lang].replace('{n}', first));
  const next = queue.find((q) => q.id !== sub.id);

  const doPublish = () => {
    const fb = text.trim() ? { ar: text.trim(), en: text.trim() } : { ar: FEEDBACK[stars].ar.replace('{n}', st.name.ar.split(' ')[0]), en: FEEDBACK[stars].en.replace('{n}', st.name.en.split(' ')[0]) };
    publish(sub.id, stars as GradeEntry['stars'], fb);
    toast(t('teacher.published'));
    nav(next ? `/teacher/grading/${next.id}` : '/teacher/grading');
  };

  return (
    <div>
      <button type="button" onClick={() => nav('/teacher/grading')} className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-navy-800">
        <ArrowRight size={16} className="ltr:rotate-180" /> {t('teacher.gradingTitle')}
      </button>
      <div className="mb-5 flex flex-wrap items-center gap-4">
        <KidAvatar spec={st.avatar} size={60} />
        <div className="flex-1">
          <h1 className="text-2xl font-black">{l(st.name)}</h1>
          <p className="text-sm text-ink-soft">{l(a.title)} · {t('teacher.submittedAt', { time: `${fmt.date(sub.submittedAt)} ${fmt.time(sub.submittedAt)}` })}</p>
        </div>
        {sub.autoScore && <Chip tone="info">{t('teacher.autoScore', { c: sub.autoScore.correct, t: sub.autoScore.total })}</Chip>}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <div className="space-y-3">
          {a.items.map((it, n) => {
            const ans = sub.answers[it.id];
            const ok = it.answer ? ans === it.answer : null;
            return (
              <Card key={it.id} className="p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-100 font-en text-sm font-black text-gold-700">{n + 1}</span>
                  <div className="flex-1">
                    <div className="font-bold text-navy-800">{l(it.prompt)}</div>
                    {it.art && <div className="mt-1 text-xl" dir="ltr">{it.art}</div>}
                    {it.kind === 'draw' ? (
                      sub.drawing ? <img src={sub.drawing} alt={t('teacher.drawing')} className="mt-2 max-h-48 rounded-xl border border-line" /> : <div className="mt-2 flex h-28 items-center justify-center rounded-xl bg-bg text-4xl">✏️ <span className="ms-2 text-sm text-ink-mute">{t('teacher.drawing')}</span></div>
                    ) : (
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                        <span className="text-ink-mute">{t('teacher.answer')}:</span>
                        <span className={`rounded-lg px-3 py-1 font-en text-2xl font-black ${ok ? 'bg-success-soft' : 'bg-danger-soft'}`}>{ans ?? '—'}</span>
                        {ok === false && <><span className="text-ink-mute">{t('teacher.correctAnswer')}:</span><span className="font-en text-2xl">{it.answer}</span></>}
                      </div>
                    )}
                  </div>
                  {ok !== null && (ok ? <Check className="text-success" /> : <X className="text-danger" />)}
                </div>
              </Card>
            );
          })}
        </div>
        <Card className="h-fit">
          <CardHeader title={t('teacher.rubric')} />
          <div className="space-y-5 p-5">
            <div className="flex justify-center gap-2" dir="ltr">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setStars(n)} className="text-4xl transition hover:scale-110" style={{ filter: n <= stars ? undefined : 'grayscale(1) opacity(.3)' }} aria-label={`${n}`}>⭐</button>
              ))}
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="label mb-0">{t('teacher.feedback')}</label>
                <button type="button" onClick={suggest} className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-700 hover:bg-gold-50"><Sparkles size={13} /> {t('teacher.aiSuggest')}</button>
              </div>
              <textarea className="input min-h-[110px]" value={text} onChange={(e) => setText(e.target.value)} placeholder={FEEDBACK[stars][lang].replace('{n}', first)} />
              <p className="mt-1 text-[11px] text-ink-mute">✨ {t('teacher.aiLabel')}</p>
            </div>
            <Button size="lg" className="w-full" onClick={doPublish}>{t('teacher.publish')}</Button>
            {next && <Button variant="ghost" size="sm" className="w-full" onClick={() => nav(`/teacher/grading/${next.id}`)}>{t('teacher.nextInQueue')}</Button>}
          </div>
        </Card>
      </div>
    </div>
  );
}
