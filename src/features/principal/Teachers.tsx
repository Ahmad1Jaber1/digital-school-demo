import { Clock, Phone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Teacher } from '@/types';
import { InitialsAvatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { PlanStatusChip } from '@/components/ui/StatusChip';
import { Card, Chip, SectionTitle } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { useSimClock } from '@/lib/useSim';
import { toMinutes } from '@/lib/time';
import { useUI } from '@/store/ui';
import { tBoth } from '@/lib/i18nBoth';
import { missingPlans, teacherCompliance } from './hooks';

function complianceTone(pct: number) {
  return pct >= 90 ? 'bg-success' : pct >= 80 ? 'bg-warning' : 'bg-danger';
}

export function TeachersList() {
  const { t, l } = useLocale();
  const clock = useSimClock();
  const teachers = useDemo((s) => s.teachers);
  const classes = useDemo((s) => s.classes);
  const subjects = useDemo((s) => s.subjects);
  const timetable = useDemo((s) => s.timetable);
  const plans = useDemo((s) => s.lessonPlans);
  const today = useDemo((s) => s.today);
  const [open, setOpen] = useState<Teacher | null>(null);

  return (
    <div>
      <SectionTitle title={t('principal.teachersTitle')} subtitle={t('principal.teachersSub', { n: teachers.length })} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {teachers.map((tc) => {
          const pct = teacherCompliance(tc.id, timetable, plans, today);
          const arrived = tc.checkInTime && toMinutes(tc.checkInTime) <= clock.minutes;
          return (
            <button key={tc.id} type="button" onClick={() => setOpen(tc)} className="text-start">
              <Card className="h-full p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                <div className="flex items-center gap-3">
                  <InitialsAvatar text={l(tc.initials)} color={tc.color} size={46} />
                  <div className="min-w-0">
                    <div className="truncate font-extrabold text-navy-800">{l(tc.name)}</div>
                    <div className="truncate text-xs text-ink-mute">{tc.subjectIds.map((id) => subjects.find((s) => s.id === id)?.emoji).join(' ')} {tc.subjectIds.map((id) => l(subjects.find((s) => s.id === id)?.name)).join('، ')}</div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tc.classIds.map((cid) => <Chip key={cid} tone="neutral">{classes.find((c) => c.id === cid)?.code}</Chip>)}
                  {tc.isHomeroom && <Chip tone="gold">{t('principal.homeroom')}</Chip>}
                </div>
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs font-bold"><span className="text-ink-soft">{t('principal.compliance')}</span><span className="text-navy-800">{pct}%</span></div>
                  <div className="h-2 rounded-full bg-bg"><div className={`h-2 rounded-full ${complianceTone(pct)}`} style={{ width: `${pct}%` }} /></div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-xs font-bold">
                  <Clock size={13} className="text-ink-mute" />
                  {arrived ? <span className="text-success">{t('principal.checkedInAt', { time: tc.checkInTime })}</span> : tc.checkInTime ? <span className="text-ink-mute">{t('principal.notCheckedIn')}</span> : <span className="text-danger">{t('principal.onLeave')}</span>}
                </div>
              </Card>
            </button>
          );
        })}
      </div>
      <TeacherModal teacher={open} onClose={() => setOpen(null)} />
    </div>
  );
}

function TeacherModal({ teacher, onClose }: { teacher: Teacher | null; onClose: () => void }) {
  const { t, l } = useLocale();
  const classes = useDemo((s) => s.classes);
  const subjects = useDemo((s) => s.subjects);
  const timetable = useDemo((s) => s.timetable);
  const plans = useDemo((s) => s.lessonPlans);
  const today = useDemo((s) => s.today);
  const remind = useDemo((s) => s.remindTeacher);
  const toast = useUI((s) => s.toast);
  if (!teacher) return <Modal open={false} onClose={onClose}>{null}</Modal>;
  const slots = timetable.filter((sl) => sl.teacherId === teacher.id && sl.subjectId !== 'break').sort((a, b) => a.start.localeCompare(b.start));
  const missing = missingPlans(timetable, plans, today).filter((m) => m.teacherId === teacher.id);
  const pct = teacherCompliance(teacher.id, timetable, plans, today);
  return (
    <Modal open onClose={onClose} size="lg" title={<span className="flex items-center gap-3"><InitialsAvatar text={l(teacher.initials)} color={teacher.color} size={36} />{l(teacher.name)}</span>}>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-3 text-sm">
          <span className="chip bg-bg text-navy-800"><Phone size={13} /> <span dir="ltr">{teacher.phone}</span></span>
          <span className="chip bg-bg text-navy-800">{t('principal.compliance')}: {pct}%</span>
          {teacher.checkInTime ? <span className="chip bg-success-soft text-success">{t('principal.checkInTime')}: {teacher.checkInTime}</span> : <span className="chip bg-danger-soft text-danger">{t('principal.onLeave')}</span>}
        </div>
        <div>
          <h4 className="mb-2 text-sm font-extrabold text-navy-800">{t('principal.todaySchedule')}</h4>
          <ul className="space-y-1.5">
            {slots.map((sl) => {
              const subj = subjects.find((s) => s.id === sl.subjectId);
              const plan = plans.find((p) => p.classId === sl.classId && p.date === today && p.period === sl.period);
              return (
                <li key={sl.id} className="flex items-center justify-between gap-2 rounded-xl bg-bg px-3 py-2 text-sm">
                  <span><span className="font-bold text-ink-mute" dir="ltr">{sl.start}</span> · {subj?.emoji} {l(subj?.name)} · {classes.find((c) => c.id === sl.classId)?.code}</span>
                  {plan ? (
                    <Link to={`/principal/approvals/${plan.id}`} onClick={onClose}><PlanStatusChip status={plan.status} /></Link>
                  ) : (
                    <PlanStatusChip status="missing" />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        {missing.length > 0 && (
          <button
            type="button"
            className="btn h-10 bg-gold-500 px-5 text-sm text-navy-900 hover:bg-gold-600"
            onClick={() => {
              remind(teacher.id, tBoth('principal.missingCount', { n: missing.length }));
              toast(t('principal.reminderSent'));
              onClose();
            }}
          >
            🔔 {t('principal.sendReminder')}
          </button>
        )}
      </div>
    </Modal>
  );
}
