import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpen, Check, Plus, Send, Sparkles, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, Chip, SectionTitle } from '@/components/ui/misc';
import { PlanStatusChip } from '@/components/ui/StatusChip';
import { BOOKS, bookById } from '@/data/books';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import { addDays, isSchoolDay, parseISODate } from '@/lib/time';
import type { L10n, LessonPlan } from '@/types';
import { BookPagePreview } from './BookPagePreview';
import { useTeacher } from './TeacherLayout';

function useWeek() {
  const today = useDemo((s) => s.today);
  return useMemo(() => {
    let start = today;
    while (parseISODate(start).getDay() !== 0) start = addDays(start, -1);
    return [0, 1, 2, 3, 4].map((n) => addDays(start, n)).filter(isSchoolDay);
  }, [today]);
}

export function Planner() {
  const { t, l, fmt } = useLocale();
  const nav = useNavigate();
  const teacher = useTeacher();
  const today = useDemo((s) => s.today);
  const timetable = useDemo((s) => s.timetable);
  const plans = useDemo((s) => s.lessonPlans);
  const subjects = useDemo((s) => s.subjects);
  const classes = useDemo((s) => s.classes);
  const save = useDemo((s) => s.saveLessonPlan);
  const week = useWeek();
  const slots = useMemo(() => timetable.filter((s) => s.teacherId === teacher.id), [timetable, teacher.id]);

  const createPlan = (date: string, slot: (typeof slots)[number]) => {
    const subjectId = slot.subjectId === 'break' ? 'arabic' : slot.subjectId;
    const plan: LessonPlan = {
      id: `lp-${teacher.id}-${date}-${slot.period}-${slot.classId}`,
      tenantId: teacher.tenantId, teacherId: teacher.id, classId: slot.classId, date, period: slot.period, subjectId,
      title: { ar: '', en: '' }, objectives: [], bookRef: null, resources: [], assessment: { ar: '', en: '' },
      status: 'draft', aiDrafted: false, comments: [],
    };
    save(plan);
    nav(`/teacher/planner/${plan.id}`);
  };

  return (
    <div>
      <SectionTitle title={t('teacher.plannerTitle')} subtitle={`${t('teacher.plannerSub')} · ${t('teacher.weekOf', { date: fmt.date(week[0], { day: 'numeric', month: 'long' }) })}`} />
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-separate border-spacing-0">
          <thead>
            <tr>
              <th className="w-44 border-b border-line p-3 text-start text-xs font-bold text-ink-mute" />
              {week.map((d) => (
                <th key={d} className={`border-b border-line p-3 text-start ${d === today ? 'bg-gold-50' : ''}`}>
                  <div className={`text-sm font-extrabold ${d === today ? 'text-gold-700' : 'text-navy-800'}`}>{fmt.weekday(d, 'long')}</div>
                  <div className="text-xs text-ink-mute">{fmt.date(d)}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slots.map((slot) => {
              const subj = subjects.find((s) => s.id === slot.subjectId);
              const cls = classes.find((c) => c.id === slot.classId);
              return (
                <tr key={slot.id}>
                  <td className="border-b border-line p-3 align-top">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{subj?.emoji}</span>
                      <div>
                        <div className="text-sm font-extrabold text-navy-800">{subj ? l(subj.name) : ''}</div>
                        <div className="text-xs text-ink-mute">{cls?.code} · {t('teacher.period', { n: slot.period })} · <span className="font-en">{slot.start}</span></div>
                      </div>
                    </div>
                  </td>
                  {week.map((d) => {
                    const plan = plans.find((p) => p.teacherId === teacher.id && p.classId === slot.classId && p.date === d && p.period === slot.period);
                    return (
                      <td key={d} className={`border-b border-s border-line p-2 align-top ${d === today ? 'bg-gold-50/60' : ''}`}>
                        {plan ? (
                          <button type="button" onClick={() => nav(`/teacher/planner/${plan.id}`)} className="w-full rounded-xl border border-line bg-white p-2.5 text-start shadow-sm transition hover:border-gold-500 hover:shadow-card">
                            <div className="line-clamp-2 min-h-[2.5em] text-[13px] font-bold text-navy-800">{l(plan.title) || t('teacher.newPlanTitle')}</div>
                            <div className="mt-1.5 flex items-center gap-1.5">
                              <PlanStatusChip status={plan.status} />
                              {plan.bookRef && <BookOpen size={13} className="text-teal-600" />}
                              {plan.aiDrafted && <Sparkles size={13} className="text-gold-600" />}
                            </div>
                          </button>
                        ) : (
                          <button type="button" onClick={() => createPlan(d, slot)} className="flex h-full min-h-[76px] w-full items-center justify-center rounded-xl border-2 border-dashed border-line text-xs font-bold text-ink-mute transition hover:border-gold-500 hover:text-gold-700">
                            {t('teacher.addPlan')}
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ------------------------------------------------------------------ editor
const STEPS: LessonPlan['status'][] = ['draft', 'submitted', 'approved'];

function ListEditor({ items, onChange, addLabel, disabled }: { items: L10n[]; onChange: (v: L10n[]) => void; addLabel: string; disabled: boolean }) {
  const { t, lang, l } = useLocale();
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-100 font-en text-xs font-black text-gold-700">{i + 1}</span>
          <input className="input py-2" disabled={disabled} value={l(it)} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, [lang]: e.target.value } : x)))} />
          {!disabled && (
            <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="rounded-full p-2 text-ink-mute hover:bg-danger-soft hover:text-danger" aria-label={t('common.remove')}><Trash2 size={15} /></button>
          )}
        </div>
      ))}
      {!disabled && (
        <button type="button" onClick={() => onChange([...items, { ar: '', en: '' }])} className="text-sm font-bold text-teal-600 hover:underline">{addLabel}</button>
      )}
    </div>
  );
}

function aiTemplate(plan: LessonPlan): Partial<LessonPlan> {
  const bookId = plan.bookRef?.bookId ?? (plan.subjectId === 'math' ? 'book-numbers' : 'book-letters');
  const book = bookById(bookId)!;
  const pageN = plan.bookRef?.page ?? Math.min(book.pages.length, 4);
  const page = book.pages.find((p) => p.n === pageN)!;
  const isLetter = page.kind === 'letter';
  const word = page.text.ar.split(' ')[1]?.replace('.', '') ?? '';
  return {
    title: isLetter
      ? { ar: `حرف ${page.letter} — ${word}`, en: `Letter ${page.letter} — ${page.text.en.split('.')[0]}` }
      : { ar: `${page.text.ar.split('.')[0]} — عدّ ومطابقة`, en: `${page.text.en.split('.')[0]} — count and match` },
    objectives: isLetter
      ? [
          { ar: `يتعرّف الطفل على شكل حرف ${page.letter} وصوته`, en: `Recognise the shape and sound of ${page.letter}` },
          { ar: `يذكر ثلاث كلمات تبدأ بحرف ${page.letter}`, en: `Say three words starting with ${page.letter}` },
          { ar: 'يتتبّع الحرف بإصبعه على الجهاز اللوحي', en: 'Trace the letter with a finger on the tablet' },
        ]
      : [
          { ar: 'يعدّ الأشياء حتى 5 بثقة', en: 'Count objects to 5 with confidence' },
          { ar: 'يطابق العدد مع المجموعة الصحيحة', en: 'Match a number to the right group' },
        ],
    bookRef: { bookId, page: pageN },
    resources: [
      { ar: `كتاب «${book.title.ar}» صفحة ${pageN} — قراءة صوتية`, en: `"${book.title.en}" page ${pageN} — read aloud` },
      { ar: 'تمرين سحب وإفلات من بنك الدرس', en: 'Drag-and-drop exercise from the lesson bank' },
      { ar: 'بطاقات صور للنشاط الجماعي', en: 'Picture cards for group activity' },
    ],
    assessment: { ar: 'تصحيح تلقائي للتمرين + نجوم من المعلمة + ملاحظة مباشرة', en: 'Auto-graded exercise + teacher stars + direct observation' },
    aiDrafted: true,
  };
}

export function PlanEditor() {
  const { id = '' } = useParams();
  const { t, l, fmt } = useLocale();
  const nav = useNavigate();
  const stored = useDemo((s) => s.lessonPlans.find((p) => p.id === id));
  const subjects = useDemo((s) => s.subjects);
  const classes = useDemo((s) => s.classes);
  const save = useDemo((s) => s.saveLessonPlan);
  const submit = useDemo((s) => s.submitLessonPlan);
  const toast = useUI((s) => s.toast);
  const [draft, setDraft] = useState<LessonPlan | null>(stored ?? null);
  const [thinking, setThinking] = useState(false);
  const [preview, setPreview] = useState(false);
  if (!stored || !draft) return <Navigate to="/teacher/planner" replace />;
  // keep local copy in sync when the principal decides in another tab
  const plan = draft.status === stored.status ? draft : { ...draft, status: stored.status, comments: stored.comments };
  const editable = plan.status === 'draft' || plan.status === 'returned';
  const subj = subjects.find((s) => s.id === plan.subjectId);
  const cls = classes.find((c) => c.id === plan.classId);
  const set = (patch: Partial<LessonPlan>) => setDraft({ ...plan, ...patch });
  const book = plan.bookRef ? bookById(plan.bookRef.bookId) : undefined;

  const runAi = () => {
    setThinking(true);
    setTimeout(() => {
      setDraft({ ...plan, ...aiTemplate(plan) });
      setThinking(false);
      toast(t('teacher.aiDone'), 'info');
    }, 1900);
  };
  const onSave = () => {
    save(plan);
    toast(t('teacher.saved'));
  };
  const onSubmit = () => {
    save(plan);
    submit(plan.id);
    setDraft({ ...plan, status: 'submitted' });
    toast(t('teacher.submittedToast'));
  };
  const stepIdx = plan.status === 'returned' ? 0 : STEPS.indexOf(plan.status);

  return (
    <div>
      <button type="button" onClick={() => nav('/teacher/planner')} className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-navy-800">
        <ArrowRight size={16} className="ltr:rotate-180" /> {t('teacher.plannerTitle')}
      </button>
      <SectionTitle
        title={l(plan.title) || t('teacher.newPlanTitle')}
        subtitle={`${subj?.emoji} ${subj ? l(subj.name) : ''} · ${cls?.code} · ${t('teacher.period', { n: plan.period })} · ${fmt.dateLong(plan.date)}`}
        action={
          <>
            {editable && (
              <Button variant="outline" icon={<Sparkles size={16} className="text-gold-600" />} onClick={runAi} disabled={thinking}>{t('teacher.aiDraft')}</Button>
            )}
            {editable && <Button variant="outline" onClick={onSave}>{t('teacher.saveDraft')}</Button>}
            {editable && <Button icon={<Send size={16} className="flip-rtl" />} onClick={onSubmit}>{t('teacher.submitApproval')}</Button>}
            {plan.status === 'approved' && <Button variant="outline" onClick={() => setDraft({ ...plan, status: 'draft' })}>{t('teacher.editAgain')}</Button>}
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <Card className="relative overflow-hidden">
          <AnimatePresence>
            {thinking && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-white/90 backdrop-blur-sm">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}><Sparkles size={40} className="text-gold-500" /></motion.div>
                <p className="font-bold text-navy-800">{t('teacher.aiThinking')}</p>
                <div className="w-72 space-y-2">{[90, 70, 80].map((w) => <div key={w} className="skeleton h-3" style={{ width: `${w}%` }} />)}</div>
              </motion.div>
            )}
          </AnimatePresence>
          {plan.aiDrafted && (
            <div className="flex items-center gap-2 border-b border-gold-500/30 bg-gold-50 px-5 py-2.5 text-sm font-bold text-gold-700">
              <Sparkles size={16} /> {t('teacher.aiDraft')} — {t('teacher.aiLabel')}
            </div>
          )}
          {!editable && plan.status !== 'returned' && (
            <div className="border-b border-line bg-bg px-5 py-2.5 text-sm font-bold text-ink-soft">{plan.status === 'approved' ? t('teacher.readOnlyApproved') : t('status.submitted')}</div>
          )}
          <div className="space-y-5 p-5">
            <div>
              <label className="label">{t('teacher.title')}</label>
              <input className="input" disabled={!editable} value={l(plan.title)} onChange={(e) => set({ title: { ...plan.title, ar: e.target.value, en: e.target.value } })} />
            </div>
            <div>
              <label className="label">{t('teacher.objectives')}</label>
              <ListEditor items={plan.objectives} onChange={(objectives) => set({ objectives })} addLabel={t('teacher.addObjective')} disabled={!editable} />
            </div>
            <div>
              <label className="label">{t('teacher.bookLink')}</label>
              <div className="flex flex-wrap items-center gap-2">
                <select className="input w-auto" disabled={!editable} value={plan.bookRef?.bookId ?? ''} onChange={(e) => set({ bookRef: e.target.value ? { bookId: e.target.value, page: 1 } : null })}>
                  <option value="">{t('teacher.noBook')}</option>
                  {BOOKS.map((b) => <option key={b.id} value={b.id}>{l(b.title)}</option>)}
                </select>
                {book && plan.bookRef && (
                  <>
                    <select className="input w-auto" disabled={!editable} value={plan.bookRef.page} onChange={(e) => set({ bookRef: { bookId: book.id, page: Number(e.target.value) } })}>
                      {book.pages.map((p) => <option key={p.n} value={p.n}>{t('teacher.page')} {p.n}</option>)}
                    </select>
                    <button type="button" onClick={() => setPreview(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-3 py-2.5 text-sm font-bold text-teal-700 hover:bg-teal-100">
                      <BookOpen size={16} /> {t('teacher.bookPage', { page: plan.bookRef.page, book: l(book.title) })}
                    </button>
                  </>
                )}
              </div>
            </div>
            <div>
              <label className="label">{t('teacher.resources')}</label>
              <ListEditor items={plan.resources} onChange={(resources) => set({ resources })} addLabel={t('teacher.addResource')} disabled={!editable} />
            </div>
            <div>
              <label className="label">{t('teacher.assessment')}</label>
              <textarea className="input min-h-[80px]" disabled={!editable} value={l(plan.assessment)} onChange={(e) => set({ assessment: { ar: e.target.value, en: e.target.value } })} />
            </div>
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader title={t('teacher.statusFlow')} action={<PlanStatusChip status={plan.status} />} />
            <ol className="space-y-3 p-5">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-3">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-black ${i < stepIdx || (i === stepIdx && s === 'approved') ? 'bg-success text-white' : i === stepIdx ? 'bg-gold-500 text-navy-900' : 'bg-bg text-ink-mute'}`}>
                    {i < stepIdx || (i === stepIdx && s === 'approved') ? <Check size={16} /> : i + 1}
                  </span>
                  <span className={`font-bold ${i <= stepIdx ? 'text-navy-800' : 'text-ink-mute'}`}>{t(`status.${s}`)}</span>
                </li>
              ))}
              {plan.status === 'returned' && <li><Chip tone="warning">{t('status.returned')}</Chip></li>}
            </ol>
          </Card>
          <Card>
            <CardHeader title={t('teacher.principalComments')} />
            <div className="space-y-3 p-5">
              {plan.comments.length === 0 && <p className="text-sm text-ink-mute">—</p>}
              {plan.comments.map((c, i) => (
                <div key={i} className="rounded-xl bg-bg p-3">
                  <div className="text-xs font-bold text-ink-mute">{l(c.name)} · {fmt.date(c.at)} {fmt.time(c.at)}</div>
                  <div className="mt-1 text-sm text-navy-800">{c.text}</div>
                </div>
              ))}
            </div>
          </Card>
          {editable && (
            <button type="button" onClick={runAi} className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-gold-500/50 bg-gold-50 p-4 text-start transition hover:bg-gold-100">
              <Plus size={18} className="text-gold-700" />
              <span className="text-sm font-bold text-gold-700">{t('teacher.aiDraft')} <span className="block text-xs font-semibold text-ink-soft">{t('teacher.aiLabel')}</span></span>
            </button>
          )}
        </div>
      </div>
      {plan.bookRef && <BookPagePreview bookId={plan.bookRef.bookId} page={plan.bookRef.page} open={preview} onClose={() => setPreview(false)} />}
    </div>
  );
}
