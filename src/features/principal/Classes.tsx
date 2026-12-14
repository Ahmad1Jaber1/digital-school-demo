import { ChevronLeft, ChevronRight, Lock, Phone, ShieldCheck, Tablet, Users } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { InitialsAvatar, KidAvatar } from '@/components/ui/Avatar';
import { AttendanceChip } from '@/components/ui/StatusChip';
import { Card, CardHeader, Chip, EmptyState, SectionTitle, SimBadge, Stars } from '@/components/ui/misc';
import { zoneById } from '@/data/floorplan';
import { BADGES } from '@/data/lesson';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { tBothL } from '@/lib/i18nBoth';
import { todayStatus, isHere } from '@/lib/attendance';
import { avg, CLASS_CHART_COLOR, slotAt, useSchoolAttendance } from './hooks';
import { useSimClock } from '@/lib/useSim';

function Crumbs({ items }: { items: { to?: string; label: string }[] }) {
  const { isRTL } = useLocale();
  const Sep = isRTL ? ChevronLeft : ChevronRight;
  return (
    <nav className="mb-3 flex flex-wrap items-center gap-1 text-sm font-semibold text-ink-mute">
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          {i > 0 && <Sep size={14} />}
          {it.to ? <Link to={it.to} className="hover:text-gold-700">{it.label}</Link> : <span className="text-navy-800">{it.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function ClassesList() {
  const { t, l } = useLocale();
  const grades = useDemo((s) => s.grades);
  const classes = useDemo((s) => s.classes);
  const teachers = useDemo((s) => s.teachers);
  const timetable = useDemo((s) => s.timetable);
  const subjects = useDemo((s) => s.subjects);
  const gradeEntries = useDemo((s) => s.gradeEntries);
  const students = useDemo((s) => s.students);
  const clock = useSimClock();
  const att = useSchoolAttendance();
  const tenant = useDemo((s) => s.tenant);

  return (
    <div>
      <Crumbs items={[{ label: l(tenant.name) }]} />
      <SectionTitle title={t('principal.classesTitle')} subtitle={t('principal.classesSub', { classes: classes.length, students: students.length })} />
      <div className="space-y-6">
        {[...grades].sort((a, b) => a.order - b.order).map((g) => (
          <section key={g.id}>
            <h2 className="mb-3 text-lg font-black text-navy-800">{l(g.name)}</h2>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {classes.filter((c) => c.gradeId === g.id).map((c) => {
                const b = att.byClass(c.id);
                const teacher = teachers.find((x) => x.id === c.homeroomTeacherId);
                const slot = slotAt(timetable, c.id, clock.minutes);
                const subj = slot && slot.subjectId !== 'break' ? subjects.find((s) => s.id === slot.subjectId) : null;
                const ids = new Set(students.filter((s) => s.classId === c.id).map((s) => s.id));
                const perf = avg(gradeEntries.filter((x) => ids.has(x.studentId)).map((x) => x.stars));
                return (
                  <Link key={c.id} to={`/principal/classes/${c.id}`} className="block">
                    <Card className="h-full overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
                      <div className="h-1.5" style={{ background: CLASS_CHART_COLOR[c.id] ?? c.color }} />
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xl font-black text-navy-800">{c.code}</div>
                            <div className="text-sm text-ink-soft">{l(c.name).split('—')[1]?.trim() ?? l(c.name)}</div>
                          </div>
                          <span className="rounded-full bg-navy-800 px-3 py-1 text-sm font-black text-white">{b.here}/{b.total}</span>
                        </div>
                        <div className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
                          {teacher && <InitialsAvatar text={l(teacher.initials)} color={teacher.color} size={28} />}
                          <span className="font-bold text-navy-800">{teacher ? l(teacher.name) : ''}</span>
                        </div>
                        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                          <div className="rounded-xl bg-bg p-2"><div className="text-xs text-ink-mute">{t('status.late')}</div><div className="font-black text-navy-800">{b.late}</div></div>
                          <div className="rounded-xl bg-bg p-2"><div className="text-xs text-ink-mute">{t('status.absent')}</div><div className="font-black text-navy-800">{b.absent}</div></div>
                          <div className="rounded-xl bg-bg p-2"><div className="text-xs text-ink-mute">{t('principal.avgStars')}</div><div className="font-black text-navy-800">{perf.toFixed(1)}</div></div>
                        </div>
                        <div className="mt-3 text-xs font-bold text-ink-mute">
                          {slot ? (slot.subjectId === 'break' ? `🍎 ${t('principal.breakNow')}` : `${t('principal.nowTeaching')}: ${subj?.emoji} ${subj ? l(subj.name) : ''}`) : t('principal.dayNotStarted')}
                        </div>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function ClassDetail() {
  const { id } = useParams();
  const { t, l, fmt } = useLocale();
  const cls = useDemo((s) => s.classes.find((c) => c.id === id));
  const grades = useDemo((s) => s.grades);
  const tenant = useDemo((s) => s.tenant);
  const allStudents = useDemo((s) => s.students);
  const gradeEntries = useDemo((s) => s.gradeEntries);
  const presence = useDemo((s) => s.presence);
  const stars = useDemo((s) => s.stars);
  const teachers = useDemo((s) => s.teachers);
  const att = useSchoolAttendance();
  const students = useMemo(() => allStudents.filter((s) => s.classId === id), [allStudents, id]);
  if (!cls) return <Navigate to="/principal/classes" replace />;
  const grade = grades.find((g) => g.id === cls.gradeId);
  const b = att.byClass(cls.id);
  const teacher = teachers.find((x) => x.id === cls.homeroomTeacherId);

  return (
    <div>
      <Crumbs items={[{ to: '/principal/classes', label: l(tenant.name) }, { to: '/principal/classes', label: grade ? l(grade.name) : '' }, { label: cls.code }]} />
      <SectionTitle title={l(cls.name)} subtitle={`${teacher ? l(teacher.name) : ''} · ${t('principal.presentOf', { here: b.here, total: b.total })}`} />
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line text-start text-xs font-bold text-ink-mute">
              <th className="p-3 text-start">{t('teacher.student')}</th>
              <th className="p-3 text-start">{t('principal.today')}</th>
              <th className="p-3 text-start">{t('principal.arrival')}</th>
              <th className="p-3 text-start">{t('principal.location')}</th>
              <th className="p-3 text-start">{t('principal.avgStars')}</th>
              <th className="p-3 text-start">⭐</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => {
              const row = att.rows.find((r) => r.id === s.id)!;
              const p = presence[s.id];
              const z = p && p !== 'not_arrived' && p !== 'left' ? zoneById(p) : null;
              const perf = avg(gradeEntries.filter((g) => g.studentId === s.id).map((g) => g.stars));
              return (
                <tr key={s.id} className="border-b border-line/60 last:border-0 hover:bg-bg/60">
                  <td className="p-2.5">
                    <Link to={`/principal/students/${s.id}`} className="flex items-center gap-2.5 font-bold text-navy-800 hover:text-gold-700">
                      <KidAvatar spec={s.avatar} size={34} />
                      {l(s.name)}
                    </Link>
                  </td>
                  <td className="p-2.5"><AttendanceChip status={row.status} /></td>
                  <td className="p-2.5 text-ink-soft" dir="ltr">{row.arrival ? fmt.time(row.arrival) : '—'}</td>
                  <td className="p-2.5 text-ink-soft">{z ? `${z.emoji} ${l(z.name)}` : p === 'left' ? `🏠 ${t('principal.leftSchool')}` : '—'}</td>
                  <td className="p-2.5"><Stars value={Math.round(perf)} size={13} /></td>
                  <td className="p-2.5 font-bold text-navy-800">{stars[s.id] ?? 0}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

const recentViews = new Map<string, number>();

export function StudentProfile() {
  const { id } = useParams();
  const { t, l, fmt } = useLocale();
  const s = useDemo((st) => st.students.find((x) => x.id === id));
  const state = useDemo();
  const addAudit = useDemo((st) => st.addAudit);

  useEffect(() => {
    if (!s) return;
    const last = recentViews.get(s.id) ?? 0;
    if (Date.now() - last < 10_000) return; // StrictMode / quick re-visits log once
    recentViews.set(s.id, Date.now());
    const st = useDemo.getState();
    addAudit({ actor: st.principal.name, role: 'principal', action: 'view_profile', target: tBothL('audit.profileTarget', { name: s.name }) });
  }, [s, addAudit]);

  if (!s) return <Navigate to="/principal/classes" replace />;
  const cls = state.classes.find((c) => c.id === s.classId)!;
  const grade = state.grades.find((g) => g.id === cls.gradeId);
  const guardian = state.guardians.find((g) => g.id === s.guardianIds[0]);
  const consent = state.guardianStudents.find((g) => g.studentId === s.id);
  const device = state.devices.find((d) => d.id === s.deviceId);
  const today = todayStatus(state, s.id);
  const p = state.presence[s.id];
  const zone = p && p !== 'not_arrived' && p !== 'left' ? zoneById(p) : null;
  const history = state.attendanceHistory.filter((h) => h.studentId === s.id).sort((a, b) => a.date.localeCompare(b.date));
  const grades = state.gradeEntries.filter((g) => g.studentId === s.id);
  const assignments = state.assignments.filter((a) => a.classId === s.classId).sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  const notes = state.behaviorNotes.filter((n) => n.studentId === s.id);
  const badges = state.badges[s.id] ?? [];
  const age = Math.floor((Date.parse(state.today) - Date.parse(s.dob)) / (365.25 * 864e5));
  const dot = { present: 'bg-success', late: 'bg-warning', absent: 'bg-danger' };

  return (
    <div>
      <Crumbs items={[{ to: '/principal/classes', label: l(state.tenant.name) }, { to: '/principal/classes', label: grade ? l(grade.name) : '' }, { to: `/principal/classes/${cls.id}`, label: cls.code }, { label: l(s.name) }]} />

      <Card className="mb-5 overflow-hidden">
        <div className="flex flex-wrap items-center gap-5 bg-navy-800 p-5 text-white">
          <KidAvatar spec={s.avatar} size={84} ring="#DA9A2B" />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-black text-white">{l(s.name)}</h1>
            <p className="mt-1 text-sm text-white/70">{l(cls.name)} · {t('principal.age', { n: age })} · <span dir="ltr">{s.idCardNo}</span></p>
            <div className="mt-3 flex flex-wrap gap-2">
              <AttendanceChip status={today.status} />
              {zone && <span className="chip bg-white/10 text-white">{zone.emoji} {l(zone.name)} <SimBadge dark /></span>}
              <span className="chip bg-gold-500 text-navy-900">⭐ {state.stars[s.id] ?? 0}</span>
              <span className="chip bg-white/10 text-white">🔥 {t('principal.streak', { n: state.streaks[s.id] ?? 0 })}</span>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <Card>
            <CardHeader title={t('principal.attendanceHistory')} subtitle={t('principal.last2Weeks')} />
            <div className="p-5">
              <div className="flex flex-wrap gap-2">
                {history.map((h) => (
                  <div key={h.date} className="flex w-14 flex-col items-center gap-1 rounded-xl bg-bg p-2" title={`${h.date} · ${t(`status.${h.status}`)}${h.arrival ? ` · ${h.arrival}` : ''}`}>
                    <span className="text-[11px] font-bold text-ink-mute">{fmt.weekday(h.date)}</span>
                    <span className={`h-4 w-4 rounded-full ${dot[h.status]}`} />
                    <span className="text-[11px] text-ink-soft">{fmt.date(h.date, { day: 'numeric' })}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                <Chip tone="success">{t('status.present')}: {history.filter((h) => h.status === 'present').length}</Chip>
                <Chip tone="warning">{t('status.late')}: {history.filter((h) => h.status === 'late').length}</Chip>
                <Chip tone="danger">{t('status.absent')}: {history.filter((h) => h.status === 'absent').length}</Chip>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title={t('principal.marksBySubject')} />
            <div className="grid gap-3 p-5 sm:grid-cols-2">
              {state.subjects.map((subj) => {
                const list = grades.filter((g) => g.subjectId === subj.id);
                if (!list.length) return null;
                const a = avg(list.map((g) => g.stars));
                return (
                  <div key={subj.id} className="flex items-center justify-between gap-2 rounded-xl bg-bg px-3 py-2.5">
                    <span className="text-sm font-bold text-navy-800">{subj.emoji} {l(subj.name)}</span>
                    <span className="flex items-center gap-2"><Stars value={Math.round(a)} size={13} /><span className="text-xs font-bold text-ink-mute">{a.toFixed(1)}</span></span>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardHeader title={t('principal.assignments')} />
            <ul className="divide-y divide-line/70 px-5 pb-3">
              {assignments.length === 0 && <EmptyState title={t('principal.noAssignments')} />}
              {assignments.map((a) => {
                const g = grades.find((x) => x.assignmentId === a.id);
                const sub = state.submissions.find((x) => x.assignmentId === a.id && x.studentId === s.id);
                return (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-navy-800">{l(a.title)}</span>
                      <span className="text-xs text-ink-mute">{t('principal.due', { date: fmt.date(a.dueDate) })}</span>
                    </span>
                    {g ? <Stars value={g.stars} size={13} /> : sub ? <Chip tone="info">{t('status.submitted')}</Chip> : a.dueDate < state.today ? <Chip tone="danger">{t('status.missing')}</Chip> : <Chip tone="neutral">{t('principal.open')}</Chip>}
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader title={t('principal.guardian')} icon={<Users size={18} />} />
            <div className="space-y-2 p-5 text-sm">
              <p className="font-bold text-navy-800">{guardian ? l(guardian.name) : '—'} <span className="font-normal text-ink-mute">({guardian ? t(`principal.rel_${guardian.relation}`) : ''})</span></p>
              <p className="flex items-center gap-2 text-ink-soft"><Phone size={14} /> <span dir="ltr">{guardian?.phone}</span></p>
              <p className="flex items-center gap-2 text-ink-soft"><ShieldCheck size={14} className="text-success" /> {consent?.consent.location ? t('principal.consentGiven', { date: fmt.date(consent.consent.date) }) : t('principal.consentMissing')}</p>
            </div>
          </Card>
          <Card>
            <CardHeader title={t('principal.device')} icon={<Tablet size={18} />} />
            <div className="space-y-2 p-5 text-sm">
              <p className="font-bold text-navy-800" dir="ltr">{device?.serial}</p>
              {device && (
                <p className="flex flex-wrap items-center gap-2">
                  <Chip tone={device.mdmStatus === 'online' ? 'success' : device.mdmStatus === 'charging' ? 'warning' : 'danger'}>{t(`principal.mdm_${device.mdmStatus}`)}</Chip>
                  <span className="text-ink-soft">🔋 {device.battery}%</span>
                </p>
              )}
            </div>
          </Card>
          <Card>
            <CardHeader title={t('principal.medical')} icon={<Lock size={18} />} />
            <div className="p-5">
              <span className="chip bg-navy-800 text-white">🔒 {t('principal.restricted')}</span>
              <p className="mt-2 text-xs text-ink-mute">{s.hasMedicalNotes ? t('principal.medicalHint') : t('principal.medicalNone')}</p>
            </div>
          </Card>
          <Card>
            <CardHeader title={t('principal.behavior')} />
            <ul className="space-y-2 p-5">
              {notes.length === 0 && <p className="text-sm text-ink-mute">—</p>}
              {notes.slice(0, 6).map((n) => (
                <li key={n.id} className={`rounded-xl px-3 py-2 text-sm ${n.kind === 'positive' ? 'bg-success-soft text-[#1C7F55]' : 'bg-warning-soft text-[#9A6A00]'}`}>
                  {n.kind === 'positive' ? '👍' : '⚠️'} {l(n.text)}
                  <span className="mt-0.5 block text-[11px] opacity-70">{fmt.date(n.at)}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader title={t('principal.badges')} />
            <div className="flex flex-wrap gap-2 p-5">
              {badges.length === 0 && <p className="text-sm text-ink-mute">—</p>}
              {badges.map((bid) => {
                const b = BADGES.find((x) => x.id === bid);
                return b ? <span key={bid} className="chip bg-gold-100 text-gold-700">{b.emoji} {l(b.name)}</span> : null;
              })}
            </div>
          </Card>
          {isHere(today.status) && today.arrival && (
            <p className="text-center text-xs text-ink-mute">{t('principal.arrivedAt', { time: fmt.time(today.arrival) })}</p>
          )}
        </div>
      </div>
    </div>
  );
}
