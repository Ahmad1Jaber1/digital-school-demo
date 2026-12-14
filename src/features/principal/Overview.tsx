import { AlertTriangle, BookCheck, ClipboardCheck, GraduationCap, Map as MapIcon, ShieldAlert, Star, Tablet, UserCheck } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardHeader, Chip, SectionTitle, SimBadge } from '@/components/ui/misc';
import { Button } from '@/components/ui/Button';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { useSimClock } from '@/lib/useSim';
import { avg, CLASS_CHART_COLOR, CLASS_ORDER, missingPlans, slotAt, useSchoolAttendance } from './hooks';

/** Small trend line for a KPI tile (no axes; value is in the tile). */
export function Sparkline({ values, color = '#1E8FA5', label }: { values: number[]; color?: string; label: string }) {
  if (values.length < 2) return null;
  const w = 96;
  const h = 28;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (w - 4) + 2, h - 3 - ((v - min) / span) * (h - 6)]);
  const last = pts[pts.length - 1];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="shrink-0" style={{ direction: 'ltr' }}>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r={3} fill={color} stroke="#fff" strokeWidth={1.5} />
    </svg>
  );
}

function Kpi({ icon, label, value, sub, spark, tone = 'gold', to }: { icon: ReactNode; label: string; value: ReactNode; sub?: ReactNode; spark?: ReactNode; tone?: 'gold' | 'teal' | 'navy'; to?: string }) {
  const toneCls = tone === 'teal' ? 'bg-teal-50 text-teal-700' : tone === 'navy' ? 'bg-navy-800 text-white' : 'bg-gold-100 text-gold-700';
  const body = (
    <Card className="h-full p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-center gap-2">
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${toneCls}`}>{icon}</span>
        <span className="text-xs font-bold text-ink-soft">{label}</span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[28px] font-black leading-none text-navy-800">{value}</div>
          {sub && <div className="mt-1.5 text-xs text-ink-mute">{sub}</div>}
        </div>
        {spark}
      </div>
    </Card>
  );
  return to ? <Link to={to} className="block h-full">{body}</Link> : body;
}

const tooltipStyle = { borderRadius: 12, border: '1px solid #E3E8EF', fontSize: 12, fontFamily: 'inherit' };

export function PrincipalOverview() {
  const { t, l, fmt, isRTL } = useLocale();
  const clock = useSimClock();
  const today = useDemo((s) => s.today);
  const classes = useDemo((s) => s.classes);
  const students = useDemo((s) => s.students);
  const history = useDemo((s) => s.attendanceHistory);
  const timetable = useDemo((s) => s.timetable);
  const plans = useDemo((s) => s.lessonPlans);
  const assignments = useDemo((s) => s.assignments);
  const submissions = useDemo((s) => s.submissions);
  const grades = useDemo((s) => s.gradeEntries);
  const subjects = useDemo((s) => s.subjects);
  const devices = useDemo((s) => s.devices);
  const events = useDemo((s) => s.attendanceEvents);
  const presence = useDemo((s) => s.presence);
  const att = useSchoolAttendance();

  const classOf = useMemo(() => new Map(students.map((s) => [s.id, s.classId])), [students]);
  const orderedClasses = useMemo(() => CLASS_ORDER.map((id) => classes.find((c) => c.id === id)).filter((c): c is NonNullable<typeof c> => !!c), [classes]);

  // ---- attendance trend (per class, 2 weeks) ----
  const trend = useMemo(() => {
    const dates = [...new Set(history.map((h) => h.date))].sort();
    const rows = dates.map((date) => {
      const row: Record<string, string | number> = { date, label: fmt.date(date) };
      for (const c of orderedClasses) {
        const day = history.filter((h) => h.date === date && classOf.get(h.studentId) === c.id);
        row[c.id] = day.length ? Math.round((100 * day.filter((h) => h.status !== 'absent').length) / day.length) : 0;
      }
      const all = history.filter((h) => h.date === date);
      row.all = all.length ? Math.round((100 * all.filter((h) => h.status !== 'absent').length) / all.length) : 0;
      return row;
    });
    if (att.settled) {
      const row: Record<string, string | number> = { date: today, label: t('common.today') };
      for (const c of orderedClasses) {
        const b = att.byClass(c.id);
        row[c.id] = b.total ? Math.round((100 * b.here) / b.total) : 0;
      }
      row.all = Math.round((100 * att.here) / att.total);
      rows.push(row);
    }
    return rows;
  }, [history, orderedClasses, classOf, fmt, att, today, t]);

  // ---- performance by class ----
  const perf = useMemo(
    () => orderedClasses.map((c) => ({ id: c.id, name: c.code, value: Number(avg(grades.filter((g) => classOf.get(g.studentId) === c.id).map((g) => g.stars)).toFixed(2)) })),
    [orderedClasses, grades, classOf],
  );

  // ---- engagement by subject: homework completion rate ----
  const engagement = useMemo(() => {
    const out: { id: string; name: string; value: number }[] = [];
    for (const subj of subjects) {
      const list = assignments.filter((a) => a.subjectId === subj.id && a.dueDate <= today);
      if (!list.length) continue;
      let expected = 0;
      let done = 0;
      for (const a of list) {
        expected += students.filter((s) => s.classId === a.classId).length;
        done += submissions.filter((x) => x.assignmentId === a.id).length;
      }
      out.push({ id: subj.id, name: `${subj.emoji} ${l(subj.name)}`, value: expected ? Math.round((100 * done) / expected) : 0 });
    }
    return out.sort((a, b) => b.value - a.value);
  }, [subjects, assignments, submissions, students, today, l]);
  const completion = engagement.length ? Math.round(avg(engagement.map((e) => e.value))) : 0;

  // ---- KPIs ----
  const attPct = att.total ? Math.round((100 * att.here) / att.total) : 0;
  const attSpark = trend.map((r) => Number(r.all));
  const inSession = orderedClasses.filter((c) => {
    const sl = slotAt(timetable, c.id, clock.minutes);
    return sl && sl.subjectId !== 'break';
  }).length;
  const onBreak = orderedClasses.some((c) => slotAt(timetable, c.id, clock.minutes)?.subjectId === 'break');
  const avgStars = avg(grades.map((g) => g.stars));
  const perfSpark = useMemo(() => {
    const dates = [...new Set(grades.map((g) => g.date))].sort().slice(-8);
    return dates.map((d) => avg(grades.filter((g) => g.date === d).map((g) => g.stars)));
  }, [grades]);
  const studentDevices = devices.filter((d) => d.assignedTo && classOf.has(d.assignedTo));
  const dev = { online: studentDevices.filter((d) => d.mdmStatus === 'online').length, charging: studentDevices.filter((d) => d.mdmStatus === 'charging').length, offline: studentDevices.filter((d) => d.mdmStatus === 'offline').length };

  // ---- attention list ----
  const pendingApprovals = plans.filter((p) => p.status === 'submitted').length;
  const missing = missingPlans(timetable, plans, today).length;
  const rejected = events.filter((e) => e.type === 'check_in' && e.geofenceResult === 'outside').length;
  const absentees = att.rows.filter((r) => r.status === 'absent');
  const onCampus = Object.values(presence).filter((p) => p !== 'not_arrived' && p !== 'left').length;

  const lineName = (id: string) => classes.find((c) => c.id === id)?.code ?? id;

  return (
    <div>
      <SectionTitle
        title={t('principal.overviewTitle')}
        subtitle={t('principal.overviewSub', { date: fmt.dateLong(today), time: clock.label })}
        action={<Link to="/principal/campus"><Button variant="navy" icon={<MapIcon size={16} />}>{t('principal.openCampus')}</Button></Link>}
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        <Kpi
          icon={<UserCheck size={17} />}
          label={t('principal.kpiAttendance')}
          value={att.here === 0 && !att.settled ? '—' : fmt.pct(attPct)}
          sub={att.settled ? t('principal.kpiAttendanceSub', { here: att.here, total: att.total, late: att.late }) : t('principal.kpiArriving', { here: att.here, total: att.total })}
          spark={<Sparkline values={attSpark} label={t('principal.trend2w')} />}
          to="/principal/reports"
        />
        <Kpi
          icon={<GraduationCap size={17} />}
          label={t('principal.kpiInSession')}
          value={`${inSession}/${orderedClasses.length}`}
          sub={onBreak ? t('principal.breakNow') : inSession ? t('principal.classesRunning') : t('principal.dayNotStarted')}
          tone="teal"
          to="/principal/classes"
        />
        <Kpi
          icon={<BookCheck size={17} />}
          label={t('principal.kpiCompletion')}
          value={fmt.pct(completion)}
          sub={t('principal.kpiCompletionSub')}
          spark={<Sparkline values={engagement.map((e) => e.value).reverse()} color="#DA9A2B" label={t('principal.kpiCompletion')} />}
          to="/principal/reports"
        />
        <Kpi
          icon={<Star size={17} />}
          label={t('principal.kpiPerformance')}
          value={<>{fmt.num(avgStars, 1)}<span className="text-base text-ink-mute"> / 5</span></>}
          sub={t('principal.kpiPerformanceSub')}
          spark={<Sparkline values={perfSpark} color="#22A06B" label={t('principal.kpiPerformance')} />}
          to="/principal/reports"
        />
        <Kpi
          icon={<Tablet size={17} />}
          label={t('principal.kpiTablets')}
          value={`${dev.online}/${studentDevices.length}`}
          tone="navy"
          sub={
            <span className="flex flex-col gap-1.5">
              <span className="flex h-2 w-28 gap-[2px] overflow-hidden rounded-full" dir="ltr">
                <span className="bg-success" style={{ flex: dev.online }} />
                <span className="bg-warning" style={{ flex: dev.charging }} />
                <span className="bg-danger" style={{ flex: dev.offline || 0.0001 }} />
              </span>
              <span className="flex flex-wrap gap-x-2">
                <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-success" />{t('principal.mdm_online')} {dev.online}</span>
                <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-warning" />{t('principal.mdm_charging')} {dev.charging}</span>
                <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-danger" />{t('principal.mdm_offline')} {dev.offline}</span>
              </span>
            </span>
          }
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={t('principal.chartTrend')} subtitle={t('principal.chartTrendSub')} />
          <div className="h-[280px] px-2 pb-3 pt-2" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#EEF1F5" vertical={false} />
                <XAxis dataKey="label" reversed={isRTL} tick={{ fontSize: 11, fill: '#6B778C' }} tickLine={false} axisLine={{ stroke: '#E3E8EF' }} />
                <YAxis domain={[60, 100]} orientation={isRTL ? 'right' : 'left'} tick={{ fontSize: 11, fill: '#6B778C' }} tickLine={false} axisLine={false} unit="%" width={44} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number, name: string) => [`${v}%`, lineName(name)]} />
                <Legend formatter={(v: string) => <span className="text-xs font-bold text-ink-soft">{lineName(v)}</span>} iconType="circle" />
                {orderedClasses.map((c) => (
                  <Line key={c.id} type="monotone" dataKey={c.id} stroke={CLASS_CHART_COLOR[c.id]} strokeWidth={2} dot={{ r: 3, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 5 }} isAnimationActive={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title={t('principal.attention')} icon={<AlertTriangle size={18} />} />
          <ul className="space-y-2 p-5">
            <AttentionRow to="/principal/approvals" icon={<ClipboardCheck size={16} />} text={t('principal.attApprovals', { n: pendingApprovals })} tone={pendingApprovals ? 'warning' : 'success'} />
            <AttentionRow to="/principal/approvals?tab=missing" icon={<BookCheck size={16} />} text={t('principal.attMissing', { n: missing })} tone={missing ? 'warning' : 'success'} />
            <AttentionRow to="/principal/audit" icon={<ShieldAlert size={16} />} text={t('principal.attRejected', { n: rejected })} tone={rejected ? 'danger' : 'success'} />
            <AttentionRow to="/principal/campus" icon={<MapIcon size={16} />} text={t('principal.attOnCampus', { n: onCampus })} tone="info" sim />
          </ul>
          <div className="border-t border-line px-5 py-4">
            <p className="mb-2 text-xs font-bold text-ink-mute">{t('principal.absentToday')}</p>
            {!att.settled ? (
              <p className="text-sm text-ink-mute">{t('principal.absentAfter')}</p>
            ) : absentees.length === 0 ? (
              <p className="text-sm text-success">✓ {t('principal.noAbsences')}</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {absentees.map((r) => {
                  const s = students.find((x) => x.id === r.id)!;
                  return <Link key={r.id} to={`/principal/students/${r.id}`}><Chip tone="danger">{l(s.name)} · {classes.find((c) => c.id === s.classId)?.code}</Chip></Link>;
                })}
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title={t('principal.chartPerf')} subtitle={t('principal.chartPerfSub')} />
          <div className="h-[240px] px-2 pb-3 pt-2" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={isRTL ? [...perf].reverse() : perf} margin={{ top: 22, right: 16, left: 0, bottom: 0 }} barCategoryGap="35%">
                <CartesianGrid stroke="#EEF1F5" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#2D3A4D', fontWeight: 700 }} tickLine={false} axisLine={{ stroke: '#E3E8EF' }} />
                <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} orientation={isRTL ? 'right' : 'left'} tick={{ fontSize: 11, fill: '#6B778C' }} tickLine={false} axisLine={false} width={32} />
                <Tooltip cursor={{ fill: '#F5F7FA' }} contentStyle={tooltipStyle} formatter={(v: number) => [`${v} ⭐`, t('principal.avgStars')]} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  {perf.map((p) => <Cell key={p.id} fill={CLASS_CHART_COLOR[p.id]} />)}
                  <LabelList dataKey="value" position="top" style={{ fontSize: 12, fontWeight: 800, fill: '#1B2A44' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title={t('principal.chartEngagement')} subtitle={t('principal.chartEngagementSub')} />
          <ul className="space-y-3.5 p-5">
            {engagement.map((e) => (
              <li key={e.id} className="group" title={`${e.name}: ${e.value}%`}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-bold text-navy-800">{e.name}</span>
                  <span className="font-black text-navy-800">{fmt.pct(e.value)}</span>
                </div>
                <div className="h-3 rounded-full bg-bg">
                  <div className="h-3 rounded-full bg-teal-600 transition-all group-hover:bg-teal-700" style={{ width: `${e.value}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function AttentionRow({ to, icon, text, tone, sim }: { to: string; icon: ReactNode; text: string; tone: 'warning' | 'success' | 'danger' | 'info'; sim?: boolean }) {
  const cls = { warning: 'bg-warning-soft text-[#9A6A00]', success: 'bg-success-soft text-success', danger: 'bg-danger-soft text-danger', info: 'bg-teal-50 text-teal-700' }[tone];
  return (
    <li>
      <Link to={to} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-bg">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cls}`}>{icon}</span>
        <span className="min-w-0 flex-1 text-sm font-bold text-navy-800">{text}</span>
        {sim && <SimBadge />}
      </Link>
    </li>
  );
}
