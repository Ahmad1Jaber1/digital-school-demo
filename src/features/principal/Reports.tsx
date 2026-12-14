import { Download, FileText, Printer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { KidAvatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, SectionTitle } from '@/components/ui/misc';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { GRADED_SUBJECTS } from '@/data/seed';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import { downloadCsv } from '@/lib/download';
import { tBothL } from '@/lib/i18nBoth';
import { avg } from './hooks';

const KINDS = ['attendance', 'performance', 'engagement'] as const;
type Kind = (typeof KINDS)[number];
const tooltipStyle = { borderRadius: 12, border: '1px solid #E3E8EF', fontSize: 12 };

export function Reports() {
  const { t, l, fmt, isRTL } = useLocale();
  const toast = useUI((s) => s.toast);
  const addAudit = useDemo((s) => s.addAudit);
  const tenant = useDemo((s) => s.tenant);
  const principal = useDemo((s) => s.principal);
  const classes = useDemo((s) => s.classes);
  const students = useDemo((s) => s.students);
  const subjects = useDemo((s) => s.subjects);
  const history = useDemo((s) => s.attendanceHistory);
  const grades = useDemo((s) => s.gradeEntries);
  const assignments = useDemo((s) => s.assignments);
  const submissions = useDemo((s) => s.submissions);
  const stars = useDemo((s) => s.stars);

  const dates = useMemo(() => [...new Set(history.map((h) => h.date))].sort(), [history]);
  const [kind, setKind] = useState<Kind>('attendance');
  const [classId, setClassId] = useState<string>('c-kg2a');
  const [from, setFrom] = useState(dates[0] ?? '');
  const [to, setTo] = useState(dates[dates.length - 1] ?? '');
  const inRange = (d: string) => d.slice(0, 10) >= from && d.slice(0, 10) <= to;

  const list = useMemo(() => students.filter((s) => classId === 'all' || s.classId === classId), [students, classId]);
  const classCode = classId === 'all' ? t('principal.allClasses') : classes.find((c) => c.id === classId)?.code ?? '';
  const rangeDates = dates.filter(inRange);

  // ---- tables ----
  const attendance = list.map((s) => {
    const h = history.filter((x) => x.studentId === s.id && inRange(x.date));
    const present = h.filter((x) => x.status === 'present').length;
    const late = h.filter((x) => x.status === 'late').length;
    const absent = h.filter((x) => x.status === 'absent').length;
    return { s, present, late, absent, rate: h.length ? Math.round((100 * (present + late)) / h.length) : 0 };
  });
  const attendanceByDay = rangeDates.map((d) => {
    const h = history.filter((x) => x.date === d && list.some((s) => s.id === x.studentId));
    return { label: fmt.date(d), present: h.filter((x) => x.status === 'present').length, late: h.filter((x) => x.status === 'late').length, absent: h.filter((x) => x.status === 'absent').length };
  });
  const performance = list.map((s) => {
    const g = grades.filter((x) => x.studentId === s.id && inRange(x.date));
    const bySubj = Object.fromEntries(GRADED_SUBJECTS.map((sid) => [sid, avg(g.filter((x) => x.subjectId === sid).map((x) => x.stars))]));
    return { s, bySubj, overall: avg(g.map((x) => x.stars)) };
  });
  const engagement = list.map((s) => {
    const due = assignments.filter((a) => a.classId === s.classId && inRange(a.dueDate));
    const done = due.filter((a) => submissions.some((x) => x.assignmentId === a.id && x.studentId === s.id)).length;
    return { s, due: due.length, done, rate: due.length ? Math.round((100 * done) / due.length) : 0, stars: stars[s.id] ?? 0 };
  });

  const rows = (): (string | number)[][] => {
    if (kind === 'attendance') return [[t('teacher.student'), t('status.present'), t('status.late'), t('status.absent'), t('principal.rate')], ...attendance.map((r) => [l(r.s.name), r.present, r.late, r.absent, `${r.rate}%`])];
    if (kind === 'performance') return [[t('teacher.student'), ...GRADED_SUBJECTS.map((sid) => l(subjects.find((x) => x.id === sid)?.name)), t('teacher.average')], ...performance.map((r) => [l(r.s.name), ...GRADED_SUBJECTS.map((sid) => (r.bySubj[sid] ? r.bySubj[sid].toFixed(1) : '—')), r.overall.toFixed(1)])];
    return [[t('teacher.student'), t('principal.assigned'), t('status.submitted'), t('principal.rate'), '⭐'], ...engagement.map((r) => [l(r.s.name), r.due, r.done, `${r.rate}%`, r.stars])];
  };

  const audit = (format: string) =>
    addAudit({ actor: principal.name, role: 'principal', action: 'export_report', target: tBothL('audit.reportTarget', { report: { ar: t(`principal.rep_${kind}`, { lng: 'ar' }), en: t(`principal.rep_${kind}`, { lng: 'en' }) }, cls: classCode, format }) });

  const exportCsv = () => {
    downloadCsv(`report-${kind}-${classId === 'all' ? 'school' : classCode}-${from}_${to}.csv`, rows());
    audit('CSV');
    toast(t('teacher.exported'));
  };
  const exportPdf = () => {
    audit('PDF');
    window.print();
  };

  const table = rows();

  return (
    <div>
      <SectionTitle
        title={t('principal.reportsTitle')}
        subtitle={t('principal.reportsSub')}
        action={
          <div className="no-print flex gap-2">
            <Button variant="outline" icon={<Download size={16} />} onClick={exportCsv}>{t('principal.exportExcel')}</Button>
            <Button variant="navy" icon={<Printer size={16} />} onClick={exportPdf}>{t('principal.exportPdf')}</Button>
          </div>
        }
      />

      <Card className="no-print mb-5 p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <button key={k} type="button" onClick={() => setKind(k)} className={`btn h-10 px-4 text-sm ${kind === k ? 'bg-navy-800 text-white' : 'border border-line bg-white text-navy-800 hover:border-gold-500'}`}>
                {t(`principal.rep_${k}`)}
              </button>
            ))}
          </div>
          <label className="block">
            <span className="label">{t('principal.class')}</span>
            <select className="input h-10 w-40" value={classId} onChange={(e) => setClassId(e.target.value)}>
              <option value="all">{t('principal.allClasses')}</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">{t('principal.from')}</span>
            <select className="input h-10 w-56" value={from} onChange={(e) => { setFrom(e.target.value); if (e.target.value > to) setTo(e.target.value); }}>
              {dates.map((d) => <option key={d} value={d}>{fmt.weekday(d)} {fmt.date(d)}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">{t('principal.to')}</span>
            <select className="input h-10 w-56" value={to} onChange={(e) => { setTo(e.target.value); if (e.target.value < from) setFrom(e.target.value); }}>
              {dates.map((d) => <option key={d} value={d}>{fmt.weekday(d)} {fmt.date(d)}</option>)}
            </select>
          </label>
        </div>
      </Card>

      {/* Print header — only visible on paper/PDF */}
      <div className="print-only mb-6">
        <div className="flex items-center gap-3 border-b-2 border-navy-800 pb-3">
          <SchoolBadge size={44} />
          <div>
            <div className="text-xl font-black text-navy-800">{l(tenant.name)}</div>
            <div className="text-sm text-ink-soft">{t(`principal.rep_${kind}`)} · {classCode} · {fmt.date(from)} – {fmt.date(to)}</div>
          </div>
        </div>
      </div>

      {kind === 'attendance' && (
        <Card className="print-area mb-5">
          <CardHeader title={t('principal.dailyAttendance')} subtitle={`${classCode} · ${t('principal.days', { n: rangeDates.length })}`} />
          <div className="h-[240px] px-2 pb-3 pt-2" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={isRTL ? [...attendanceByDay].reverse() : attendanceByDay} margin={{ top: 10, right: 16, left: 0, bottom: 0 }} barCategoryGap="25%">
                <CartesianGrid stroke="#EEF1F5" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6B778C' }} tickLine={false} axisLine={{ stroke: '#E3E8EF' }} />
                <YAxis orientation={isRTL ? 'right' : 'left'} tick={{ fontSize: 11, fill: '#6B778C' }} tickLine={false} axisLine={false} width={32} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#F5F7FA' }} contentStyle={tooltipStyle} formatter={(v: number, n: string) => [v, t(`status.${n}`)]} />
                <Legend formatter={(v: string) => <span className="text-xs font-bold text-ink-soft">{t(`status.${v}`)}</span>} iconType="circle" />
                <Bar dataKey="present" stackId="a" fill="#22A06B" stroke="#fff" strokeWidth={1} isAnimationActive={false} />
                <Bar dataKey="late" stackId="a" fill="#E8A317" stroke="#fff" strokeWidth={1} isAnimationActive={false} />
                <Bar dataKey="absent" stackId="a" fill="#D64545" stroke="#fff" strokeWidth={1} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card className="print-area overflow-x-auto">
        <CardHeader title={<span className="flex items-center gap-2"><FileText size={16} /> {t(`principal.rep_${kind}`)}</span>} subtitle={t('principal.rowsCount', { n: table.length - 1 })} />
        <table className="mt-3 w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-line">
              {table[0].map((h, i) => <th key={i} className="p-3 text-start text-xs font-bold text-ink-mute">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {table.slice(1).map((r, i) => (
              <tr key={i} className="border-b border-line/60 last:border-0">
                {r.map((c, j) => (
                  <td key={j} className={`p-2.5 ${j === 0 ? 'font-bold text-navy-800' : 'text-ink-soft'}`}>
                    {j === 0 ? <span className="flex items-center gap-2"><span className="no-print"><KidAvatar spec={list[i].avatar} size={26} /></span>{c}</span> : c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <p className="print-only mt-6 text-xs text-ink-mute">{t('app.poweredBy')} · {t('app.demoNote')}</p>
    </div>
  );
}
