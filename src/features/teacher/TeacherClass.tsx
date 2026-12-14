import { motion } from 'framer-motion';
import { BookOpen, ClipboardList, MessageSquarePlus, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KidAvatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, SectionTitle, SimBadge } from '@/components/ui/misc';
import { Modal } from '@/components/ui/Modal';
import { AttendanceChip, PlanStatusChip } from '@/components/ui/StatusChip';
import { bookById } from '@/data/books';
import { zoneById } from '@/data/floorplan';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import { useSimClock } from '@/lib/useSim';
import type { DayStatus, Student } from '@/types';
import { BookPagePreview } from './BookPagePreview';
import { useClassAttendance, useTeacherClass } from './hooks';
import { useTeacher } from './TeacherLayout';

/** Send a templated note to a child's parent (shows up in the parent app). */
export function SendNoteModal({ student, open, onClose }: { student: Student | null; open: boolean; onClose: () => void }) {
  const { t, l } = useLocale();
  const teacher = useTeacher();
  const ensureThread = useDemo((s) => s.ensureThread);
  const sendMessage = useDemo((s) => s.sendMessage);
  const toast = useUI((s) => s.toast);
  const [text, setText] = useState('');
  if (!student) return null;
  const first = l(student.name).split(' ')[0];
  const tpls = [student?.gender === 'm' ? 'tplGreatM' : 'tplGreatF', 'tplHomework', 'tplMeet', 'tplFruit'].map((k) => t(`teacher.${k}`, { name: first }));
  const send = () => {
    const id = ensureThread(teacher.id, student.id);
    sendMessage(id, 'teacher', text || tpls[0]);
    toast(t('teacher.sent'));
    setText('');
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={`${t('teacher.quickNote')} — ${l(student.name)}`} footer={<><Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button onClick={send}>{t('teacher.sendNote')}</Button></>}>
      <p className="label">{t('teacher.templates')}</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {tpls.map((tp) => (
          <button key={tp} type="button" onClick={() => setText(tp)} className={`rounded-full border px-3 py-1.5 text-start text-xs font-bold transition ${text === tp ? 'border-gold-500 bg-gold-100 text-gold-700' : 'border-line hover:border-gold-500'}`}>{tp}</button>
        ))}
      </div>
      <textarea className="input min-h-[110px]" value={text} placeholder={tpls[0]} onChange={(e) => setText(e.target.value)} />
    </Modal>
  );
}

function OverrideMenu({ onPick, onClose }: { onPick: (s: DayStatus | null) => void; onClose: () => void }) {
  const { t } = useLocale();
  const items: [DayStatus | null, string, string][] = [
    [null, t('teacher.autoMode'), 'text-ink-soft'],
    ['present', t('teacher.setPresent'), 'text-success'],
    ['late', t('teacher.setLate'), 'text-[#9A6A00]'],
    ['absent', t('teacher.setAbsent'), 'text-danger'],
  ];
  return (
    <>
      <div className="fixed inset-0 z-20" onClick={onClose} />
      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="absolute start-0 top-full z-30 mt-1 w-44 rounded-xl border border-line bg-white p-1 shadow-lift">
        {items.map(([s, label, color]) => (
          <button key={label} type="button" onClick={() => onPick(s)} className={`block w-full rounded-lg px-3 py-2 text-start text-sm font-bold hover:bg-bg ${color}`}>{label}</button>
        ))}
      </motion.div>
    </>
  );
}

/** Mini live map: who is in the classroom right now (desk grid) + where the rest are. */
function MiniClassMap({ classId, roomId }: { classId: string; roomId: string }) {
  const { t, l } = useLocale();
  const students = useDemo((s) => s.students);
  const presence = useDemo((s) => s.presence);
  const list = useMemo(() => students.filter((s) => s.classId === classId), [students, classId]);
  const inRoom = list.filter((s) => presence[s.id] === roomId);
  const elsewhere = new Map<string, number>();
  for (const s of list) {
    const p = presence[s.id];
    if (p && p !== roomId && p !== 'not_arrived' && p !== 'left') elsewhere.set(p, (elsewhere.get(p) ?? 0) + 1);
  }
  const majority = [...elsewhere.entries()].sort((a, b) => b[1] - a[1])[0];
  const where = majority && majority[1] > inRoom.length ? zoneById(majority[0]) : zoneById(roomId);

  return (
    <Card className="overflow-hidden">
      <CardHeader title={t('teacher.liveMap')} subtitle={where ? t('teacher.classIn', { place: l(where.name) }) : undefined} icon={<Users size={18} />} action={<SimBadge />} />
      <div className="p-5">
        <div className="relative rounded-2xl border-2 border-navy-800/10 bg-gradient-to-b from-[#FFF9EE] to-white p-3">
          <div className="mx-auto mb-3 h-2 w-1/2 rounded-full bg-navy-800/80" title="board" />
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 25 }, (_, i) => {
              const s = inRoom[i];
              return (
                <div key={i} className="flex aspect-square items-center justify-center rounded-xl bg-navy-800/5">
                  {s && (
                    <motion.div layoutId={`mini-${s.id}`} initial={{ scale: 0 }} animate={{ scale: 1 }} title={l(s.name)}>
                      <KidAvatar spec={s.avatar} size={34} />
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
          {inRoom.length === 0 && <p className="absolute inset-0 flex items-center justify-center text-sm font-bold text-ink-mute">{t('teacher.nobodyHere')}</p>}
        </div>
        {elsewhere.size > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {[...elsewhere.entries()].map(([zid, n]) => {
              const z = zoneById(zid);
              return <span key={zid} className="chip bg-teal-50 text-teal-700">{z?.emoji} {z ? l(z.name) : zid}: {n}</span>;
            })}
          </div>
        )}
      </div>
    </Card>
  );
}

export function TeacherClass() {
  const { t, l, fmt } = useLocale();
  const nav = useNavigate();
  const teacher = useTeacher();
  const cls = useTeacherClass();
  const clock = useSimClock();
  const today = useDemo((s) => s.today);
  const plans = useDemo((s) => s.lessonPlans);
  const submissions = useDemo((s) => s.submissions);
  const assignments = useDemo((s) => s.assignments);
  const setOverride = useDemo((s) => s.setAttendanceOverride);
  const toast = useUI((s) => s.toast);
  const att = useClassAttendance(cls.id);
  const [menu, setMenu] = useState<string | null>(null);
  const [noteFor, setNoteFor] = useState<Student | null>(null);
  const [preview, setPreview] = useState(false);

  const todayPlan = plans.find((p) => p.teacherId === teacher.id && p.date === today);
  const book = todayPlan?.bookRef ? bookById(todayPlan.bookRef.bookId) : undefined;
  const toGrade = submissions.filter((s) => s.status === 'submitted' && assignments.some((a) => a.id === s.assignmentId && a.teacherId === teacher.id)).length;
  const pct = att.total ? (att.present / att.total) * 100 : 0;

  return (
    <div>
      <SectionTitle title={t('teacher.classTitle', { code: cls.code })} subtitle={t('teacher.classSub', { date: fmt.dateLong(today), time: clock.label })} action={<SimBadge />} />

      <div className="grid gap-5 lg:grid-cols-3">
        {/* big live counter */}
        <div className="dot-grid relative overflow-hidden rounded-2xl bg-navy-900 p-6 text-white shadow-card">
          <span className="absolute -end-10 -top-10 h-40 w-40 rounded-full bg-gold-500/20" />
          <div className="relative flex items-center gap-5">
            <div className="relative h-28 w-28 shrink-0">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="10" />
                <motion.circle cx="50" cy="50" r="42" fill="none" stroke="rgb(var(--brand-primary))" strokeWidth="10" strokeLinecap="round" strokeDasharray={264} animate={{ strokeDashoffset: 264 - (264 * pct) / 100 }} transition={{ duration: 0.8 }} />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-en text-xl font-black">{fmt.pct(pct)}</span>
            </div>
            <div>
              <motion.div key={att.present} initial={{ scale: 1.2, color: '#F2C063' }} animate={{ scale: 1, color: '#fff' }} className="font-en text-5xl font-black" dir="ltr">
                {att.present}/{att.total}
              </motion.div>
              <div className="text-lg font-bold text-gold-300">{t('teacher.presentNow')}</div>
            </div>
          </div>
          <div className="relative mt-5 grid grid-cols-3 gap-2 text-center">
            {[[att.late, t('teacher.late'), 'text-warning'], [att.absent, t('teacher.absent'), 'text-danger'], [att.pending, t('teacher.notArrived'), 'text-white/60']].map(([n, label, c]) => (
              <div key={label as string} className="rounded-xl bg-white/5 py-2">
                <div className={`font-en text-2xl font-black ${c}`}>{n}</div>
                <div className="text-[11px] text-white/60">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* today's plan */}
        <Card className="flex flex-col">
          <CardHeader title={t('teacher.todayPlan')} icon={<BookOpen size={18} />} action={todayPlan && <PlanStatusChip status={todayPlan.status} />} />
          <div className="flex flex-1 flex-col gap-3 p-5">
            {todayPlan ? (
              <>
                <div className="text-lg font-extrabold text-navy-800">{l(todayPlan.title)}</div>
                <ul className="space-y-1 text-sm text-ink-soft">
                  {todayPlan.objectives.slice(0, 2).map((o, i) => <li key={i}>• {l(o)}</li>)}
                </ul>
                {book && todayPlan.bookRef && (
                  <button type="button" onClick={() => setPreview(true)} className="flex items-center gap-3 rounded-xl border border-teal-600/20 bg-teal-50 p-3 text-start transition hover:border-teal-600">
                    <span className="text-2xl">{book.cover.emoji}</span>
                    <span className="text-sm font-bold text-teal-700 underline-offset-2 hover:underline">{t('teacher.bookPage', { page: todayPlan.bookRef.page, book: l(book.title) })}</span>
                  </button>
                )}
                <Button variant="outline" size="sm" className="mt-auto self-start" onClick={() => nav(`/teacher/planner/${todayPlan.id}`)}>{t('teacher.openPlan')}</Button>
              </>
            ) : (
              <Button size="sm" onClick={() => nav('/teacher/planner')}>{t('teacher.addPlan')}</Button>
            )}
          </div>
        </Card>

        {/* grading */}
        <Card className="flex flex-col">
          <CardHeader title={t('teacher.toGrade')} icon={<ClipboardList size={18} />} />
          <div className="flex flex-1 flex-col justify-between gap-4 p-5">
            <div className="flex items-end gap-3">
              <span className="font-en text-6xl font-black text-navy-800">{toGrade}</span>
              <span className="pb-2 text-sm font-bold text-ink-mute">{t('teacher.gradingSub', { n: toGrade })}</span>
            </div>
            <Button className="self-start" onClick={() => nav('/teacher/grading')}>{t('teacher.gradeNow')}</Button>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader title={t('teacher.roster')} subtitle={t('teacher.overrideHint')} icon={<Users size={18} />} />
          <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
            {att.students.map((s) => {
              const row = att.rows.find((r) => r.id === s.id)!;
              return (
                <div key={s.id} className={`relative flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition ${row.status === 'absent' ? 'border-danger/30 bg-danger-soft/40' : row.status === 'pending' ? 'border-line bg-bg/60' : 'border-line bg-white'}`}>
                  <div className={row.status === 'pending' || row.status === 'absent' ? 'opacity-50 grayscale' : ''}>
                    <KidAvatar spec={s.avatar} size={48} />
                  </div>
                  <Link to={`/principal/students/${s.id}`} className="line-clamp-1 text-sm font-bold text-navy-800 hover:text-gold-600">{l(s.name)}</Link>
                  <div className="relative">
                    <button type="button" onClick={() => setMenu(menu === s.id ? null : s.id)} className="inline-flex items-center gap-1" aria-label={t('teacher.override')}>
                      <AttendanceChip status={row.status} />
                      {row.overridden && <span className="text-[10px] font-bold text-ink-mute">({t('teacher.overridden')})</span>}
                    </button>
                    {menu === s.id && (
                      <OverrideMenu
                        onClose={() => setMenu(null)}
                        onPick={(st) => {
                          setOverride(s.id, st, teacher.name);
                          setMenu(null);
                          toast(t('teacher.overrideSaved'));
                        }}
                      />
                    )}
                  </div>
                  {row.arrival && <span className="font-en text-[11px] text-ink-mute">{fmt.time(row.arrival)}</span>}
                  <button type="button" onClick={() => setNoteFor(s)} className="absolute end-1.5 top-1.5 rounded-full p-1.5 text-ink-mute transition hover:bg-gold-100 hover:text-gold-700" aria-label={t('teacher.quickNote')} title={t('teacher.quickNote')}>
                    <MessageSquarePlus size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        </Card>
        <MiniClassMap classId={cls.id} roomId={cls.roomId} />
      </div>

      <SendNoteModal student={noteFor} open={!!noteFor} onClose={() => setNoteFor(null)} />
      {todayPlan?.bookRef && <BookPagePreview bookId={todayPlan.bookRef.bookId} page={todayPlan.bookRef.page} open={preview} onClose={() => setPreview(false)} />}
    </div>
  );
}
