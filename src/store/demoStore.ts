import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Announcement, AnnouncementScope, AppNotification, Assignment, AttendanceEvent, AuditLog, BehaviorNote, DayStatus, GradeEntry, L10n, LessonPlan, Message, Role, Submission, Tenant } from '@/types';
import { buildSeed, SEED_VERSION, type DemoData } from '@/data/seed';
import { CAMPUS_POLYGON } from '@/data/floorplan';
import { hm, isoAt, todayISO } from '@/lib/time';
import { uid } from '@/lib/tab';
import { pointInPolygon } from '@/lib/geo';
import { tBoth, tBothL } from '@/lib/i18nBoth';
import { createThrottledStorage } from './throttledStorage';

export const STORE_KEY = 'ds-demo-data';
export const storage = createThrottledStorage();

export interface DemoActions {
  resetDemo: () => void;
  setTenant: (patch: Partial<Tenant>) => void;
  addNotification: (n: Omit<AppNotification, 'id' | 'at' | 'read'> & { at?: string }) => AppNotification;
  markNotificationsRead: (role: Role, recipientId: string | null) => void;
  addAudit: (entry: Omit<AuditLog, 'id' | 'at'> & { at?: string }) => void;
  // --- child app ---
  checkIn: (studentId: string) => CheckInResult;
  addStars: (studentId: string, n: number) => void;
  awardBadge: (studentId: string, badgeId: string) => boolean;
  submitAssignment: (studentId: string, assignmentId: string, answers: Record<string, string>, drawing?: string) => void;
  setPin: (pin: [number, number] | null) => void;
  // --- teacher ---
  setAttendanceOverride: (studentId: string, status: DayStatus | null, actor: L10n) => void;
  saveLessonPlan: (plan: LessonPlan) => void;
  submitLessonPlan: (planId: string) => void;
  createAssignment: (a: Assignment) => void;
  publishGrade: (submissionId: string, stars: GradeEntry['stars'], feedback: L10n | null) => void;
  sendMessage: (threadId: string, from: Message['from'], text: string) => void;
  ensureThread: (teacherId: string, studentId: string) => string;
  addBehaviorNote: (note: Omit<BehaviorNote, 'id' | 'at'>) => void;
  // --- principal ---
  decidePlan: (planId: string, decision: 'approved' | 'returned', comment: string) => void;
  remindTeacher: (teacherId: string, title: L10n) => void;
  postAnnouncement: (a: { title: L10n; body: L10n; scope: AnnouncementScope }) => Announcement;
  // --- parent ---
  topUp: (walletId: string, amount: number) => void;
  setDailyLimit: (walletId: string, limit: number) => void;
  toggleBlockedItem: (walletId: string, item: string) => void;
}

export type CheckInResult = { status: 'ok' | 'already' | 'rejected'; time: string };

/** "07:52" → "7:52" for friendly notification text. */
export const friendlyTime = (min: number) => hm(min).replace(/^0/, '');

export type DemoState = DemoData & DemoActions;

/** Keys of DemoData — the part that is persisted and synced across tabs. */
export const DATA_KEYS = Object.keys(buildSeed('2026-01-04')) as (keyof DemoData)[];

export const useDemo = create<DemoState>()(
  persist(
    (set, get) => ({
      ...buildSeed(),

      resetDemo: () => {
        const fresh = buildSeed(todayISO());
        // Keep branding? No — reset restores everything, including the default school.
        set({ ...fresh });
      },

      setTenant: (patch) => set({ tenant: { ...get().tenant, ...patch } }),

      addNotification: (n) => {
        const full: AppNotification = { id: uid('n'), at: n.at ?? new Date().toISOString(), read: false, ...n };
        set({ notifications: [full, ...get().notifications].slice(0, 400) });
        return full;
      },

      markNotificationsRead: (role, recipientId) =>
        set({
          notifications: get().notifications.map((n) =>
            n.role === role && (n.recipientId === null || n.recipientId === recipientId) ? { ...n, read: true } : n,
          ),
        }),

      addAudit: (entry) => {
        const full: AuditLog = { id: uid('al'), at: entry.at ?? new Date().toISOString(), ...entry };
        set({ auditLog: [full, ...get().auditLog].slice(0, 300) });
      },

      checkIn: (studentId) => {
        const st = get();
        const student = st.students.find((x) => x.id === studentId);
        const minutes = st.sim.minutes;
        const time = friendlyTime(minutes);
        if (!student) return { status: 'rejected', time };
        const already = st.attendanceEvents.some((e) => e.userId === studentId && e.type === 'check_in' && e.geofenceResult === 'inside');
        if (already) return { status: 'already', time };
        const inside = !!st.sim.pin && pointInPolygon(st.sim.pin, CAMPUS_POLYGON);
        const at = isoAt(st.today, minutes);
        // Privacy rule: only the geofence RESULT is stored — never the coordinates.
        const ev: AttendanceEvent = { id: uid('ae'), userId: studentId, type: 'check_in', method: 'tablet', geofenceResult: inside ? 'inside' : 'outside', deviceId: student.deviceId, timestamp: at };
        const device = st.devices.find((d) => d.id === student.deviceId);
        if (!inside) {
          set({ attendanceEvents: [...st.attendanceEvents, ev] });
          get().addAudit({
            at,
            actor: tBoth('audit.attendanceSystem'),
            role: 'system',
            action: 'check_in_rejected',
            target: tBothL('audit.rejectedTarget', { name: student.name, device: device?.serial ?? student.deviceId }),
          });
          return { status: 'rejected', time };
        }
        const cls = st.classes.find((c) => c.id === student.classId);
        set({
          attendanceEvents: [...st.attendanceEvents, ev],
          presence: { ...st.presence, [studentId]: cls?.roomId ?? 'gate' },
        });
        const first = { ar: student.name.ar.split(' ')[0], en: student.name.en.split(' ')[0] };
        for (const gid of student.guardianIds) {
          get().addNotification({
            role: 'parent',
            recipientId: gid,
            kind: 'arrival',
            title: tBoth('notify.arrivalTitle'),
            body: tBothL(student.gender === 'f' ? 'notify.arrivalBodyF' : 'notify.arrivalBodyM', { name: first, time }),
            at,
            link: '/parent/home',
          });
        }
        return { status: 'ok', time };
      },

      addStars: (studentId, n) => {
        const st = get();
        const next = (st.stars[studentId] ?? 0) + n;
        set({ stars: { ...st.stars, [studentId]: next } });
        if (next >= 50) get().awardBadge(studentId, 'star50');
      },

      awardBadge: (studentId, badgeId) => {
        const st = get();
        const cur = st.badges[studentId] ?? [];
        if (cur.includes(badgeId)) return false;
        set({ badges: { ...st.badges, [studentId]: [...cur, badgeId] } });
        return true;
      },

      submitAssignment: (studentId, assignmentId, answers, drawing) => {
        const st = get();
        const a = st.assignments.find((x) => x.id === assignmentId);
        const student = st.students.find((x) => x.id === studentId);
        if (!a || !student) return;
        let correct = 0;
        let total = 0;
        for (const it of a.items) {
          if (it.kind === 'draw' || !it.answer) continue;
          total++;
          if (answers[it.id] === it.answer) correct++;
        }
        const sub: Submission = {
          id: `sb-${assignmentId}-${studentId}`,
          assignmentId,
          studentId,
          answers,
          drawing,
          submittedAt: isoAt(st.today, st.sim.minutes),
          status: 'submitted',
          autoScore: total ? { correct, total } : undefined,
        };
        set({ submissions: [...st.submissions.filter((x) => x.id !== sub.id), sub] });
        get().addNotification({
          role: 'teacher',
          recipientId: a.teacherId,
          kind: 'homework',
          title: tBoth('notify.submitTitle'),
          body: tBothL('notify.submitBody', { name: student.name, title: a.title }),
          link: '/teacher/grading',
        });
      },

      // Privacy rule: a location outside the campus is never stored — only "outside" (null).
      setPin: (pin) => set({ sim: { ...get().sim, pin: pin && pointInPolygon(pin, CAMPUS_POLYGON) ? pin : null } }),

      setAttendanceOverride: (studentId, status, actor) => {
        const st = get();
        const next = { ...st.attendanceOverrides };
        if (status) next[studentId] = status;
        else delete next[studentId];
        set({ attendanceOverrides: next });
        const student = st.students.find((x) => x.id === studentId);
        if (student) get().addAudit({ at: isoAt(st.today, st.sim.minutes), actor, role: 'teacher', action: 'attendance_override', target: tBothL('audit.overrideTarget', { name: student.name }) });
      },

      saveLessonPlan: (plan) => {
        const st = get();
        const exists = st.lessonPlans.some((p) => p.id === plan.id);
        set({ lessonPlans: exists ? st.lessonPlans.map((p) => (p.id === plan.id ? plan : p)) : [...st.lessonPlans, plan] });
      },

      submitLessonPlan: (planId) => {
        const st = get();
        const plan = st.lessonPlans.find((p) => p.id === planId);
        if (!plan) return;
        const teacher = st.teachers.find((x) => x.id === plan.teacherId);
        set({ lessonPlans: st.lessonPlans.map((p) => (p.id === planId ? { ...p, status: 'submitted', submittedAt: isoAt(st.today, st.sim.minutes) } : p)) });
        get().addNotification({ role: 'principal', recipientId: null, kind: 'plan', title: tBoth('notify.planSubmittedTitle'), body: tBothL('notify.planSubmittedBody', { name: teacher?.name ?? { ar: '', en: '' }, title: plan.title }), link: '/principal/approvals' });
      },

      createAssignment: (a) => {
        const st = get();
        set({ assignments: [...st.assignments, a] });
        const guardians = st.students.filter((s) => s.classId === a.classId).flatMap((s) => s.guardianIds);
        for (const gid of guardians) {
          get().addNotification({ role: 'parent', recipientId: gid, kind: 'homework', title: tBoth('notify.newHomeworkTitle'), body: a.title, link: '/parent/homework' });
        }
      },

      publishGrade: (submissionId, stars, feedback) => {
        const st = get();
        const sub = st.submissions.find((x) => x.id === submissionId);
        if (!sub) return;
        const a = st.assignments.find((x) => x.id === sub.assignmentId);
        const student = st.students.find((x) => x.id === sub.studentId);
        if (!a || !student) return;
        const entry: GradeEntry = {
          id: `ge-${a.id}-${student.id}`, studentId: student.id, subjectId: a.subjectId, assignmentId: a.id, stars, feedback,
          date: st.today, publishedAt: isoAt(st.today, st.sim.minutes),
        };
        set({
          submissions: st.submissions.map((x) => (x.id === submissionId ? { ...x, status: 'graded' } : x)),
          gradeEntries: [...st.gradeEntries.filter((g) => g.id !== entry.id), entry],
        });
        const first = { ar: student.name.ar.split(' ')[0], en: student.name.en.split(' ')[0] };
        for (const gid of student.guardianIds) {
          get().addNotification({ role: 'parent', recipientId: gid, kind: 'mark', title: tBoth('notify.markTitle'), body: tBothL('notify.markBody', { name: first, stars: '⭐'.repeat(stars), title: a.title }), link: '/parent/marks' });
        }
      },

      ensureThread: (teacherId, studentId) => {
        const st = get();
        const existing = st.threads.find((t) => t.teacherId === teacherId && t.studentId === studentId);
        if (existing) return existing.id;
        const student = st.students.find((x) => x.id === studentId)!;
        const id = uid('th');
        set({ threads: [...st.threads, { id, teacherId, studentId, guardianId: student.guardianIds[0] }] });
        return id;
      },

      sendMessage: (threadId, from, text) => {
        const st = get();
        const th = st.threads.find((t) => t.id === threadId);
        if (!th || !text.trim()) return;
        const msg: Message = { id: uid('m'), threadId, from, text: text.trim(), at: isoAt(st.today, st.sim.minutes) };
        set({ messages: [...st.messages, msg] });
        const teacher = st.teachers.find((x) => x.id === th.teacherId);
        if (from === 'teacher') {
          get().addNotification({ role: 'parent', recipientId: th.guardianId, kind: 'note', title: tBothL('notify.noteTitle', { name: teacher?.name ?? { ar: '', en: '' } }), body: { ar: msg.text, en: msg.text }, link: '/parent/messages' });
        } else {
          const g = st.guardians.find((x) => x.id === th.guardianId);
          get().addNotification({ role: 'teacher', recipientId: th.teacherId, kind: 'note', title: tBothL('notify.noteTitle', { name: g?.name ?? { ar: '', en: '' } }), body: { ar: msg.text, en: msg.text }, link: '/teacher/messages' });
        }
      },

      addBehaviorNote: (note) => {
        const st = get();
        const full: BehaviorNote = { id: uid('bn'), at: isoAt(st.today, st.sim.minutes), ...note };
        set({ behaviorNotes: [full, ...st.behaviorNotes] });
        if (note.kind === 'positive') get().addStars(note.studentId, 1);
      },

      decidePlan: (planId, decision, comment) => {
        const st = get();
        const plan = st.lessonPlans.find((p) => p.id === planId);
        if (!plan) return;
        const at = isoAt(st.today, st.sim.minutes);
        const comments = comment.trim() ? [...plan.comments, { by: 'principal' as const, name: st.principal.name, text: comment.trim(), at }] : plan.comments;
        set({ lessonPlans: st.lessonPlans.map((p) => (p.id === planId ? { ...p, status: decision, decidedAt: at, comments } : p)) });
        const teacher = st.teachers.find((x) => x.id === plan.teacherId);
        get().addNotification({
          role: 'teacher', recipientId: plan.teacherId, kind: 'plan',
          title: tBoth(decision === 'approved' ? 'notify.planApprovedTitle' : 'notify.planReturnedTitle'),
          body: plan.title, link: `/teacher/planner/${plan.id}`, at,
        });
        get().addAudit({ at, actor: st.principal.name, role: 'principal', action: decision === 'approved' ? 'approve_plan' : 'return_plan', target: tBothL('audit.planTarget', { name: teacher?.name ?? { ar: '', en: '' }, title: plan.title }) });
      },

      remindTeacher: (teacherId, title) => {
        get().addNotification({ role: 'teacher', recipientId: teacherId, kind: 'plan', title: tBoth('notify.planReminderTitle'), body: title, link: '/teacher/planner' });
      },

      postAnnouncement: ({ title, body, scope }) => {
        const st = get();
        const at = isoAt(st.today, st.sim.minutes);
        const ann: Announcement = { id: uid('an'), tenantId: st.tenant.id, title, body, scope, at, author: st.principal.name };
        set({ announcements: [ann, ...st.announcements] });
        const inScope = st.students.filter((s) => {
          if (scope.kind === 'school') return true;
          if (scope.kind === 'class') return s.classId === scope.classId;
          return st.classes.find((c) => c.id === s.classId)?.gradeId === scope.gradeId;
        });
        const guardianIds = [...new Set(inScope.flatMap((s) => s.guardianIds))];
        for (const gid of guardianIds) get().addNotification({ role: 'parent', recipientId: gid, kind: 'announcement', title, body, at, link: '/parent/home' });
        get().addNotification({ role: 'teacher', recipientId: null, kind: 'announcement', title, body, at, link: '/teacher/class' });
        get().addAudit({ at, actor: st.principal.name, role: 'principal', action: 'announcement', target: title });
        return ann;
      },

      topUp: (walletId, amount) => {
        const st = get();
        const w = st.wallets.find((x) => x.id === walletId);
        if (!w || amount <= 0) return;
        const at = new Date().toISOString();
        const balance = Math.round((w.balance + amount) * 1000) / 1000;
        set({
          wallets: st.wallets.map((x) => (x.id === walletId ? { ...x, balance } : x)),
          walletTx: [{ id: uid('tx'), walletId, kind: 'topup', item: tBoth('parent.topupItem'), emoji: '💳', amount, at }, ...st.walletTx],
        });
        const student = st.students.find((x) => x.id === w.studentId);
        for (const gid of student?.guardianIds ?? []) {
          get().addNotification({ role: 'parent', recipientId: gid, kind: 'topup', title: tBoth('notify.topupTitle'), body: tBothL('notify.topupBody', { amount: amount.toFixed(3), balance: balance.toFixed(3) }), at, link: '/parent/wallet' });
        }
      },

      setDailyLimit: (walletId, limit) => set({ wallets: get().wallets.map((x) => (x.id === walletId ? { ...x, dailyLimit: limit } : x)) }),

      toggleBlockedItem: (walletId, item) =>
        set({
          wallets: get().wallets.map((x) =>
            x.id === walletId ? { ...x, blockedItems: x.blockedItems.includes(item) ? x.blockedItems.filter((i) => i !== item) : [...x.blockedItems, item] } : x,
          ),
        }),
    }),
    {
      name: STORE_KEY,
      version: SEED_VERSION,
      storage: createJSONStorage(() => storage),
      partialize: (s) => {
        const out: Partial<DemoData> = {};
        for (const k of DATA_KEYS) (out as Record<string, unknown>)[k] = s[k];
        return out as DemoData;
      },
      // A new calendar day (or an old schema) re-seeds so dates stay realistic.
      merge: (persisted, current) => {
        const p = persisted as Partial<DemoData> | undefined;
        if (!p || p.version !== SEED_VERSION || p.today !== todayISO()) return current;
        return { ...current, ...p };
      },
      migrate: () => buildSeed() as unknown as DemoState,
    },
  ),
);

/** Read-only helper for non-React code. */
export const demo = () => useDemo.getState();

export function pickL10n(x: L10n, lang: 'ar' | 'en') {
  return x[lang];
}
