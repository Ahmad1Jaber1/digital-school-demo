import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock, Megaphone, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { KidAvatar } from '@/components/ui/Avatar';
import { AttendanceChip } from '@/components/ui/StatusChip';
import { SimBadge, Stars } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { useSimClock } from '@/lib/useSim';
import { todayStatus } from '@/lib/attendance';
import { parentStatus, STATUS_META, useChild } from './hooks';

export function Tile({ to, children, className = '' }: { to?: string; children: ReactNode; className?: string }) {
  const { isRTL } = useLocale();
  const Chev = isRTL ? ChevronLeft : ChevronRight;
  const body = (
    <div className={`flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-card ${className}`}>
      <div className="min-w-0 flex-1">{children}</div>
      {to && <Chev size={18} className="shrink-0 text-ink-mute" />}
    </div>
  );
  return to ? <Link to={to} className="block transition active:scale-[.99]">{body}</Link> : body;
}

export function ParentHome() {
  const { t, l, fmt } = useLocale();
  const child = useChild();
  const clock = useSimClock();
  const state = useDemo();
  const cls = state.classes.find((c) => c.id === child.classId);
  const teacher = state.teachers.find((x) => x.id === cls?.homeroomTeacherId);
  const status = parentStatus(state.presence[child.id]);
  const meta = STATUS_META[status];
  const today = todayStatus(state, child.id);
  const first = l(child.name).split(' ')[0];

  const latestMark = state.gradeEntries.filter((g) => g.studentId === child.id && g.assignmentId).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0];
  const markAssignment = latestMark ? state.assignments.find((a) => a.id === latestMark.assignmentId) : null;
  const pending = state.assignments.filter((a) => a.classId === child.classId && a.dueDate >= state.today && !state.submissions.some((s) => s.assignmentId === a.id && s.studentId === child.id));
  const ann = state.announcements.find((a) => a.scope.kind === 'school' || (a.scope.kind === 'class' ? a.scope.classId === child.classId : a.scope.gradeId === cls?.gradeId));
  const wallet = state.wallets.find((w) => w.studentId === child.id);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-3xl bg-navy-800 p-4 text-white shadow-lift">
        <div className="flex items-center gap-3">
          <KidAvatar spec={child.avatar} size={64} ring="#DA9A2B" />
          <div className="min-w-0">
            <div className="truncate text-lg font-black">{l(child.name)}</div>
            <div className="truncate text-xs text-white/65">{cls?.code} · {teacher ? l(teacher.name) : ''}</div>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={status}
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className={`mt-4 flex items-center gap-3 rounded-2xl px-4 py-3.5 ring-2 ${meta.cls}`}
            data-testid="parent-status"
          >
            <span className="text-3xl">{meta.emoji}</span>
            <span className="text-lg font-black">{t(`parent.status_${status}`)}</span>
          </motion.div>
        </AnimatePresence>
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-white/60">
          <span className="flex items-center gap-1"><Clock size={12} /> {t('parent.updated', { time: clock.label })}</span>
          <SimBadge dark />
        </div>
      </div>

      <p className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-ink-mute"><ShieldCheck size={13} className="text-success" /> {t('parent.insideOnly')}</p>

      <Tile to="/parent/attendance">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-ink-mute">{t('parent.arrivalToday')}</div>
            <div className="text-lg font-black text-navy-800" dir="ltr">{today.arrival ? fmt.time(today.arrival) : '—'}</div>
          </div>
          <AttendanceChip status={today.status} />
        </div>
      </Tile>

      {latestMark && markAssignment && (
        <Tile to="/parent/marks">
          <div className="text-xs font-bold text-ink-mute">{t('parent.latestMark')}</div>
          <div className="mt-0.5 flex items-center justify-between gap-2">
            <span className="truncate font-extrabold text-navy-800">{l(markAssignment.title)}</span>
            <Stars value={latestMark.stars} size={14} />
          </div>
          {latestMark.feedback && <div className="mt-1 truncate text-xs text-ink-soft">“{l(latestMark.feedback)}”</div>}
        </Tile>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Tile to="/parent/homework">
          <div className="text-xs font-bold text-ink-mute">{t('parent.pendingHomework')}</div>
          <div className="text-2xl font-black text-navy-800">{pending.length}</div>
        </Tile>
        <Tile to="/parent/wallet">
          <div className="text-xs font-bold text-ink-mute">{t('parent.walletBalance')}</div>
          <div className="truncate text-lg font-black text-navy-800">{wallet ? fmt.money(wallet.balance) : '—'}</div>
        </Tile>
      </div>

      {ann && (
        <div className="rounded-2xl border border-gold-500/30 bg-gold-100 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-gold-700"><Megaphone size={14} /> {t('parent.latestAnnouncement')} · {fmt.date(ann.at)}</div>
          <div className="mt-1 font-extrabold text-navy-800">{l(ann.title)}</div>
          <p className="mt-0.5 text-sm text-ink-soft">{l(ann.body)}</p>
        </div>
      )}

      <p className="px-1 pb-2 text-center text-[11px] text-ink-mute">{t('parent.greeting', { name: first })}</p>
    </div>
  );
}
