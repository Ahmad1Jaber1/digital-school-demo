import { Download } from 'lucide-react';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { KidAvatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card, SectionTitle } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import { downloadCsv } from '@/lib/download';
import { useTeacherClass } from './hooks';

const CELL = ['', 'bg-danger-soft text-danger', 'bg-[#FDE8D7] text-[#B4561C]', 'bg-warning-soft text-[#9A6A00]', 'bg-[#E3F5EC] text-[#1C7F55]', 'bg-success text-white'];

export function Gradebook() {
  const { t, l, fmt } = useLocale();
  const nav = useNavigate();
  const cls = useTeacherClass();
  const students = useDemo((s) => s.students);
  const assignments = useDemo((s) => s.assignments);
  const grades = useDemo((s) => s.gradeEntries);
  const submissions = useDemo((s) => s.submissions);
  const subjects = useDemo((s) => s.subjects);
  const toast = useUI((s) => s.toast);
  const rows = useMemo(() => students.filter((s) => s.classId === cls.id), [students, cls.id]);
  const cols = useMemo(() => assignments.filter((a) => a.classId === cls.id).sort((a, b) => a.dueDate.localeCompare(b.dueDate)), [assignments, cls.id]);

  const cell = (sid: string, aid: string) => {
    const g = grades.find((x) => x.studentId === sid && x.assignmentId === aid);
    if (g) return { kind: 'grade' as const, stars: g.stars };
    const sub = submissions.find((x) => x.studentId === sid && x.assignmentId === aid);
    return { kind: sub ? ('pending' as const) : ('missing' as const), stars: 0 };
  };
  const avg = (sid: string) => {
    const list = cols.map((a) => cell(sid, a.id)).filter((c) => c.kind === 'grade');
    return list.length ? list.reduce((n, c) => n + c.stars, 0) / list.length : 0;
  };

  const exportCsv = () => {
    const header = [t('teacher.student'), ...cols.map((a) => `${l(a.title)} (${a.dueDate})`), t('teacher.average')];
    const body = rows.map((s) => [l(s.name), ...cols.map((a) => { const c = cell(s.id, a.id); return c.kind === 'grade' ? c.stars : c.kind === 'pending' ? t('teacher.legendPending') : ''; }), avg(s.id).toFixed(1)]);
    downloadCsv(`gradebook-${cls.code}.csv`, [header, ...body]);
    toast(t('teacher.exported'));
  };

  return (
    <div>
      <SectionTitle title={t('teacher.gradebookTitle')} subtitle={t('teacher.gradebookSub', { code: cls.code })} action={<Button variant="outline" icon={<Download size={16} />} onClick={exportCsv}>{t('teacher.exportCsv')}</Button>} />
      <div className="mb-3 flex flex-wrap items-center gap-3 text-xs font-bold text-ink-soft">
        {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`rounded-md px-2 py-1 ${CELL[n]}`}>{n}★</span>)}
        <span className="rounded-md bg-teal-50 px-2 py-1 text-teal-700">⏳ {t('teacher.legendPending')}</span>
        <span className="rounded-md bg-bg px-2 py-1 text-ink-mute">— {t('teacher.legendMissing')}</span>
      </div>
      <Card className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="sticky start-0 z-10 bg-white p-3 text-start text-xs font-bold text-ink-mute">{t('teacher.student')}</th>
              {cols.map((a) => {
                const subj = subjects.find((s) => s.id === a.subjectId);
                return (
                  <th key={a.id} className="p-2 text-center align-bottom">
                    <div className="text-lg">{subj?.emoji}</div>
                    <div className="mx-auto line-clamp-2 max-w-[110px] text-[11px] font-bold text-navy-800">{l(a.title)}</div>
                    <div className="text-[10px] text-ink-mute">{fmt.date(a.dueDate)}</div>
                  </th>
                );
              })}
              <th className="p-3 text-center text-xs font-bold text-ink-mute">{t('teacher.average')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => {
              const av = avg(s.id);
              return (
                <tr key={s.id} className="border-b border-line/70 hover:bg-bg/60">
                  <td className="sticky start-0 z-10 bg-white p-2">
                    <div className="flex items-center gap-2">
                      <KidAvatar spec={s.avatar} size={30} />
                      <span className="whitespace-nowrap font-bold text-navy-800">{l(s.name)}</span>
                    </div>
                  </td>
                  {cols.map((a) => {
                    const c = cell(s.id, a.id);
                    const sub = submissions.find((x) => x.studentId === s.id && x.assignmentId === a.id);
                    return (
                      <td key={a.id} className="p-1.5 text-center">
                        {c.kind === 'grade' && <span className={`inline-flex h-8 w-12 items-center justify-center rounded-lg font-en font-black ${CELL[c.stars]}`}>{c.stars}★</span>}
                        {c.kind === 'pending' && sub && (
                          <button type="button" onClick={() => nav(`/teacher/grading/${sub.id}`)} className="inline-flex h-8 w-12 items-center justify-center rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100">⏳</button>
                        )}
                        {c.kind === 'missing' && <span className="text-ink-mute">—</span>}
                      </td>
                    );
                  })}
                  <td className="p-2 text-center font-en font-black text-navy-800">{av ? av.toFixed(1) : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
