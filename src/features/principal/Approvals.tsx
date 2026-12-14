import { BookOpen, Check, CornerUpLeft, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { InitialsAvatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { PlanStatusChip } from '@/components/ui/StatusChip';
import { Card, CardHeader, Chip, EmptyState, SectionTitle } from '@/components/ui/misc';
import { bookById } from '@/data/books';
import { BookPagePreview } from '@/features/teacher/BookPagePreview';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import { tBoth } from '@/lib/i18nBoth';
import { missingPlans } from './hooks';

const TABS = ['submitted', 'approved', 'returned', 'missing'] as const;
type Tab = (typeof TABS)[number];

export function Approvals() {
  const { t, l, fmt } = useLocale();
  const [params, setParams] = useSearchParams();
  const tab: Tab = (TABS as readonly string[]).includes(params.get('tab') ?? '') ? (params.get('tab') as Tab) : 'submitted';
  const plans = useDemo((s) => s.lessonPlans);
  const teachers = useDemo((s) => s.teachers);
  const classes = useDemo((s) => s.classes);
  const subjects = useDemo((s) => s.subjects);
  const timetable = useDemo((s) => s.timetable);
  const today = useDemo((s) => s.today);
  const remind = useDemo((s) => s.remindTeacher);
  const toast = useUI((s) => s.toast);
  const [reminded, setReminded] = useState<Set<string>>(new Set());

  const missing = missingPlans(timetable, plans, today);
  const counts: Record<Tab, number> = {
    submitted: plans.filter((p) => p.status === 'submitted').length,
    approved: plans.filter((p) => p.status === 'approved').length,
    returned: plans.filter((p) => p.status === 'returned').length,
    missing: missing.length,
  };
  const list = tab === 'missing' ? [] : plans.filter((p) => p.status === tab).sort((a, b) => (b.submittedAt ?? '').localeCompare(a.submittedAt ?? ''));

  return (
    <div>
      <SectionTitle title={t('principal.approvalsTitle')} subtitle={t('principal.approvalsSub')} />
      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setParams({ tab: k })}
            className={`btn h-10 px-4 text-sm ${tab === k ? 'bg-navy-800 text-white' : 'border border-line bg-white text-navy-800 hover:border-gold-500'}`}
          >
            {t(`status.${k}`)}
            <span className={`rounded-full px-2 text-xs ${tab === k ? 'bg-gold-500 text-navy-900' : 'bg-bg text-ink-soft'}`}>{counts[k]}</span>
          </button>
        ))}
      </div>

      <Card>
        {tab === 'missing' ? (
          missing.length === 0 ? (
            <EmptyState emoji="🎉" title={t('principal.noMissing')} />
          ) : (
            <ul className="divide-y divide-line/70">
              {missing.map((sl) => {
                const tc = teachers.find((x) => x.id === sl.teacherId);
                const subj = subjects.find((s) => s.id === sl.subjectId);
                const key = `${sl.teacherId}-${sl.classId}-${sl.period}`;
                return (
                  <li key={sl.id} className="flex flex-wrap items-center gap-3 p-4">
                    {tc && <InitialsAvatar text={l(tc.initials)} color={tc.color} size={38} />}
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-navy-800">{tc ? l(tc.name) : ''}</div>
                      <div className="text-xs text-ink-mute">{subj?.emoji} {l(subj?.name)} · {classes.find((c) => c.id === sl.classId)?.code} · {t('principal.periodAt', { n: sl.period, time: sl.start })}</div>
                    </div>
                    <PlanStatusChip status="missing" />
                    <Button
                      size="sm"
                      variant={reminded.has(key) ? 'ghost' : 'soft'}
                      disabled={reminded.has(key)}
                      onClick={() => {
                        if (!sl.teacherId || !subj) return;
                        remind(sl.teacherId, { ar: `${subj.name.ar} · ${t('principal.periodShort', { n: sl.period, lng: 'ar' })}`, en: `${subj.name.en} · ${t('principal.periodShort', { n: sl.period, lng: 'en' })}` });
                        setReminded(new Set(reminded).add(key));
                        toast(t('principal.reminderSent'));
                      }}
                    >
                      {reminded.has(key) ? `✓ ${t('principal.reminded')}` : `🔔 ${t('principal.sendReminder')}`}
                    </Button>
                  </li>
                );
              })}
            </ul>
          )
        ) : list.length === 0 ? (
          <EmptyState emoji="📭" title={t('principal.queueEmpty')} />
        ) : (
          <ul className="divide-y divide-line/70">
            {list.map((p) => {
              const tc = teachers.find((x) => x.id === p.teacherId);
              const subj = subjects.find((s) => s.id === p.subjectId);
              return (
                <li key={p.id}>
                  <Link to={`/principal/approvals/${p.id}`} className="flex flex-wrap items-center gap-3 p-4 transition hover:bg-bg/70">
                    {tc && <InitialsAvatar text={l(tc.initials)} color={tc.color} size={38} />}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 font-bold text-navy-800">{l(p.title)} {p.aiDrafted && <Sparkles size={14} className="text-gold-600" />}</div>
                      <div className="text-xs text-ink-mute">{tc ? l(tc.name) : ''} · {subj?.emoji} {l(subj?.name)} · {classes.find((c) => c.id === p.classId)?.code} · {fmt.weekday(p.date, 'long')} {fmt.date(p.date)}</div>
                    </div>
                    <PlanStatusChip status={p.status} />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}

export function ApprovalDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { t, l, fmt } = useLocale();
  const plan = useDemo((s) => s.lessonPlans.find((p) => p.id === id));
  const teachers = useDemo((s) => s.teachers);
  const classes = useDemo((s) => s.classes);
  const subjects = useDemo((s) => s.subjects);
  const decide = useDemo((s) => s.decidePlan);
  const toast = useUI((s) => s.toast);
  const [comment, setComment] = useState('');
  const [preview, setPreview] = useState(false);
  if (!plan) return <Navigate to="/principal/approvals" replace />;
  const tc = teachers.find((x) => x.id === plan.teacherId);
  const subj = subjects.find((s) => s.id === plan.subjectId);
  const book = plan.bookRef ? bookById(plan.bookRef.bookId) : null;
  const canDecide = plan.status === 'submitted';

  const act = (decision: 'approved' | 'returned') => {
    if (decision === 'returned' && !comment.trim()) {
      toast(t('principal.returnNeedsComment'), 'warning');
      return;
    }
    decide(plan.id, decision, comment);
    toast(tBoth(decision === 'approved' ? 'principal.approvedToast' : 'principal.returnedToast'));
    nav('/principal/approvals');
  };

  return (
    <div>
      <Link to="/principal/approvals" className="mb-3 inline-block text-sm font-bold text-ink-mute hover:text-gold-700">← {t('principal.backToQueue')}</Link>
      <SectionTitle
        title={<span className="flex flex-wrap items-center gap-3">{l(plan.title)} <PlanStatusChip status={plan.status} /></span>}
        subtitle={`${tc ? l(tc.name) : ''} · ${subj?.emoji} ${l(subj?.name)} · ${classes.find((c) => c.id === plan.classId)?.code} · ${fmt.dateLong(plan.date)}`}
      />
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          {plan.aiDrafted && (
            <p className="flex items-center gap-2 rounded-xl bg-gold-100 px-4 py-2.5 text-sm font-bold text-gold-700"><Sparkles size={16} /> {t('principal.aiDraftedNote')}</p>
          )}
          <Card>
            <CardHeader title={t('teacher.objectives')} />
            <ol className="list-decimal space-y-1.5 p-5 ps-10 text-sm text-navy-800">{plan.objectives.map((o, i) => <li key={i}>{l(o)}</li>)}</ol>
          </Card>
          {plan.bookRef && book && (
            <Card>
              <CardHeader title={t('teacher.bookLink')} icon={<BookOpen size={18} />} />
              <div className="p-5">
                <button type="button" onClick={() => setPreview(true)} className="chip bg-teal-50 px-4 py-2 text-sm text-teal-700 hover:bg-teal-100">
                  📖 {l(book.title)} — {t('teacher.page')} {plan.bookRef.page}
                </button>
              </div>
            </Card>
          )}
          <div className="grid gap-5 md:grid-cols-2">
            <Card>
              <CardHeader title={t('teacher.resources')} />
              <ul className="list-disc space-y-1 p-5 ps-10 text-sm text-navy-800">{plan.resources.map((r, i) => <li key={i}>{l(r)}</li>)}</ul>
            </Card>
            <Card>
              <CardHeader title={t('teacher.assessment')} />
              <p className="p-5 text-sm text-navy-800">{l(plan.assessment)}</p>
            </Card>
          </div>
        </div>
        <div className="space-y-5">
          <Card>
            <CardHeader title={t('principal.decision')} />
            <div className="space-y-3 p-5">
              {plan.comments.map((c, i) => (
                <div key={i} className="rounded-xl bg-bg px-3 py-2 text-sm">
                  <div className="text-xs font-bold text-ink-mute">{l(c.name)} · {fmt.date(c.at)}</div>
                  <div className="text-navy-800">{c.text}</div>
                </div>
              ))}
              {canDecide ? (
                <>
                  <textarea className="input min-h-[96px]" placeholder={t('principal.commentPlaceholder')} value={comment} onChange={(e) => setComment(e.target.value)} />
                  <div className="flex flex-wrap gap-2">
                    {[t('principal.quickGood'), t('principal.quickBook'), t('principal.quickAssess')].map((q) => (
                      <button key={q} type="button" onClick={() => setComment(q)} className="chip bg-white text-xs text-ink-soft ring-1 ring-line hover:ring-gold-500">{q}</button>
                    ))}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button className="flex-1" icon={<Check size={16} />} onClick={() => act('approved')}>{t('principal.approve')}</Button>
                    <Button className="flex-1" variant="outline" icon={<CornerUpLeft size={16} />} onClick={() => act('returned')}>{t('principal.return')}</Button>
                  </div>
                </>
              ) : (
                <Chip tone={plan.status === 'approved' ? 'success' : 'neutral'}>{plan.decidedAt ? t('principal.decidedAt', { date: fmt.date(plan.decidedAt), time: fmt.time(plan.decidedAt) }) : t(`status.${plan.status}`)}</Chip>
              )}
            </div>
          </Card>
        </div>
      </div>
      {plan.bookRef && <BookPagePreview bookId={plan.bookRef.bookId} page={plan.bookRef.page} open={preview} onClose={() => setPreview(false)} />}
    </div>
  );
}
