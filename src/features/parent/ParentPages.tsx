import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DayStatus } from '@/types';
import { Chip, EmptyState, Stars } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { parseISODate, toISODate } from '@/lib/time';
import { todayStatus } from '@/lib/attendance';
import { useChild } from './hooks';

const CELL: Record<DayStatus | 'today' | 'none' | 'weekend', string> = {
  present: 'bg-success text-white',
  late: 'bg-warning text-navy-900',
  absent: 'bg-danger text-white',
  today: 'bg-white text-navy-800 ring-2 ring-gold-500',
  none: 'bg-white text-ink-mute',
  weekend: 'bg-transparent text-ink-mute/50',
};

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-3 px-1">
      <h1 className="text-xl font-black text-navy-800">{title}</h1>
      {sub && <p className="text-xs text-ink-mute">{sub}</p>}
    </div>
  );
}

export function ParentAttendance() {
  const { t, fmt, isRTL, locale } = useLocale();
  const child = useChild();
  const state = useDemo();
  const today = state.today;
  const history = useMemo(() => new Map(state.attendanceHistory.filter((h) => h.studentId === child.id).map((h) => [h.date, h])), [state.attendanceHistory, child.id]);
  const now = todayStatus(state, child.id);
  const months = useMemo(() => {
    const set = new Set([...history.keys(), today].map((d) => d.slice(0, 7)));
    return [...set].sort();
  }, [history, today]);
  const [mi, setMi] = useState(months.length - 1);
  const month = months[Math.min(mi, months.length - 1)];
  const first = parseISODate(`${month}-01`);
  const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const lead = first.getDay(); // calendar starts on Sunday (school week Sun–Thu)
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(new Date(2026, 0, 4 + i)));

  const cellFor = (d: string): keyof typeof CELL => {
    const dow = parseISODate(d).getDay();
    if (dow === 5 || dow === 6) return 'weekend';
    if (d === today) return now.status === 'pending' ? 'today' : now.status;
    return history.get(d)?.status ?? 'none';
  };
  const all = [...history.values()];
  const count = (s: DayStatus) => all.filter((h) => h.status === s).length;
  const rate = all.length ? Math.round((100 * (count('present') + count('late'))) / all.length) : 0;
  const Prev = isRTL ? ChevronRight : ChevronLeft;
  const Next = isRTL ? ChevronLeft : ChevronRight;

  return (
    <div>
      <PageTitle title={t('nav.attendance')} sub={t('parent.attendanceSub')} />
      <div className="rounded-3xl bg-white p-4 shadow-card">
        <div className="mb-3 flex items-center justify-between">
          <button type="button" disabled={mi <= 0} onClick={() => setMi(mi - 1)} className="rounded-full p-1.5 text-navy-800 hover:bg-bg disabled:opacity-30" aria-label={t('common.back')}><Prev size={18} /></button>
          <span className="font-extrabold text-navy-800">{fmt.date(first, { month: 'long', year: 'numeric' })}</span>
          <button type="button" disabled={mi >= months.length - 1} onClick={() => setMi(mi + 1)} className="rounded-full p-1.5 text-navy-800 hover:bg-bg disabled:opacity-30" aria-label={t('common.next')}><Next size={18} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {weekdays.map((w, i) => <div key={i} className="text-[11px] font-bold text-ink-mute">{w}</div>)}
          {Array.from({ length: lead }, (_, i) => <div key={`l${i}`} />)}
          {Array.from({ length: daysIn }, (_, i) => {
            const d = toISODate(new Date(first.getFullYear(), first.getMonth(), i + 1));
            const c = d > today ? 'weekend' : cellFor(d);
            const h = history.get(d);
            return (
              <div key={d} title={h ? `${t(`status.${h.status}`)}${h.arrival ? ` · ${h.arrival}` : ''}` : undefined} className={`flex aspect-square items-center justify-center rounded-xl text-xs font-bold ${CELL[c]} ${d > today ? 'opacity-40' : ''}`}>
                {i + 1}
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-3 text-[11px] font-bold text-ink-soft">
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-success" />{t('status.present')}</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-warning" />{t('status.late')}</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-danger" />{t('status.absent')}</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full ring-2 ring-gold-500" />{t('common.today')}</span>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {([['present', count('present')], ['late', count('late')], ['absent', count('absent')]] as const).map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white p-2.5 text-center shadow-card">
            <div className="text-xl font-black text-navy-800">{v}</div>
            <div className="text-[11px] font-bold text-ink-mute">{t(`status.${k}`)}</div>
          </div>
        ))}
        <div className="rounded-2xl bg-navy-800 p-2.5 text-center text-white">
          <div className="text-xl font-black">{rate}%</div>
          <div className="text-[11px] font-bold text-white/70">{t('parent.rate')}</div>
        </div>
      </div>
      <p className="mt-3 px-1 text-[11px] text-ink-mute">{t('parent.attendanceNote')}</p>
    </div>
  );
}

export function ParentMarks() {
  const { t, l, fmt } = useLocale();
  const child = useChild();
  const subjects = useDemo((s) => s.subjects);
  const grades = useDemo((s) => s.gradeEntries);
  const assignments = useDemo((s) => s.assignments);
  const teachers = useDemo((s) => s.teachers);
  const mine = useMemo(() => grades.filter((g) => g.studentId === child.id).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)), [grades, child.id]);
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div>
      <PageTitle title={t('nav.marks')} sub={t('parent.marksSub')} />
      <div className="space-y-2.5">
        {subjects.map((subj) => {
          const list = mine.filter((g) => g.subjectId === subj.id);
          if (!list.length) return null;
          const avg = list.reduce((n, g) => n + g.stars, 0) / list.length;
          const isOpen = open === subj.id;
          const teacher = teachers.find((x) => x.subjectIds.includes(subj.id) && x.classIds.includes(child.classId));
          return (
            <div key={subj.id} className="overflow-hidden rounded-2xl bg-white shadow-card">
              <button type="button" onClick={() => setOpen(isOpen ? null : subj.id)} className="flex w-full items-center gap-3 p-3.5 text-start">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl text-xl" style={{ background: `${subj.color}22` }}>{subj.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold text-navy-800">{l(subj.name)}</span>
                  <span className="text-[11px] text-ink-mute">{teacher ? l(teacher.name) : ''} · {t('parent.marksCount', { n: list.length })}</span>
                </span>
                <span className="text-end">
                  <Stars value={Math.round(avg)} size={13} />
                  <span className="block text-[11px] font-bold text-ink-mute">{avg.toFixed(1)} / 5</span>
                </span>
              </button>
              {isOpen && (
                <ul className="divide-y divide-line/70 border-t border-line bg-bg/50 px-3.5">
                  {list.map((g) => {
                    const a = assignments.find((x) => x.id === g.assignmentId);
                    return (
                      <li key={g.id} className="py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-bold text-navy-800">{a ? l(a.title) : t('parent.classwork')}</span>
                          <Stars value={g.stars} size={12} />
                        </div>
                        <div className="text-[11px] text-ink-mute">{fmt.date(g.date)}</div>
                        {g.feedback && <p className="mt-1 rounded-lg bg-white px-2.5 py-1.5 text-xs text-ink-soft">💬 {l(g.feedback)}</p>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
        {mine.length === 0 && <EmptyState emoji="🌱" title={t('parent.noMarks')} />}
      </div>
    </div>
  );
}

export function ParentHomework() {
  const { t, l, fmt } = useLocale();
  const child = useChild();
  const assignments = useDemo((s) => s.assignments);
  const submissions = useDemo((s) => s.submissions);
  const grades = useDemo((s) => s.gradeEntries);
  const subjects = useDemo((s) => s.subjects);
  const today = useDemo((s) => s.today);
  const [tab, setTab] = useState<'pending' | 'done'>('pending');
  const list = assignments.filter((a) => a.classId === child.classId).sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  const sub = (id: string) => submissions.find((s) => s.assignmentId === id && s.studentId === child.id);
  const pending = list.filter((a) => !sub(a.id));
  const done = list.filter((a) => sub(a.id));
  const shown = tab === 'pending' ? pending : done;

  return (
    <div>
      <PageTitle title={t('nav.homework')} sub={t('parent.homeworkSub')} />
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-full bg-white p-1 shadow-card">
        {(['pending', 'done'] as const).map((k) => (
          <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-full py-2 text-sm font-bold transition ${tab === k ? 'bg-navy-800 text-white' : 'text-ink-soft'}`}>
            {t(`parent.hw_${k}`)} ({k === 'pending' ? pending.length : done.length})
          </button>
        ))}
      </div>
      <div className="space-y-2.5">
        {shown.length === 0 && <EmptyState emoji={tab === 'pending' ? '🎉' : '📭'} title={t(tab === 'pending' ? 'parent.noPending' : 'parent.noDone')} />}
        {shown.map((a) => {
          const subj = subjects.find((s) => s.id === a.subjectId);
          const s = sub(a.id);
          const g = grades.find((x) => x.assignmentId === a.id && x.studentId === child.id);
          const overdue = !s && a.dueDate < today;
          return (
            <div key={a.id} className="rounded-2xl bg-white p-3.5 shadow-card">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl" style={{ background: `${subj?.color ?? '#ccc'}22` }}>{subj?.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-navy-800">{l(a.title)}</div>
                  <div className="text-[11px] text-ink-mute">{l(subj?.name)} · {t('parent.dueOn', { date: `${fmt.weekday(a.dueDate)} ${fmt.date(a.dueDate)}` })}</div>
                </div>
                {g ? <Stars value={g.stars} size={12} /> : s ? <Chip tone="info">{t('status.submitted')}</Chip> : overdue ? <Chip tone="danger">{t('status.missing')}</Chip> : a.dueDate === today ? <Chip tone="warning">{t('parent.dueToday')}</Chip> : <Chip tone="neutral">{t('parent.open')}</Chip>}
              </div>
              {s && <p className="mt-2 text-[11px] text-ink-mute">✓ {t('parent.submittedAt', { date: fmt.date(s.submittedAt), time: fmt.time(s.submittedAt) })}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
