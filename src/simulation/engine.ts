import { create } from 'zustand';
import type { AppNotification, AttendanceEvent, AuditLog, PresenceLocation } from '@/types';
import scenario from './scenario.json';
import { DAY_START, FEATURED } from '@/data/seed';
import { zoneById } from '@/data/floorplan';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { friendlyTime } from '@/store/demoStore';
import { isoAt, toMinutes } from '@/lib/time';
import { TAB_ID, TAB_OPENED_AT, uid } from '@/lib/tab';
import { tBoth, tBothL } from '@/lib/i18nBoth';
import { onSyncMessage, postSync } from './sync';

// ---------------------------------------------------------------------------
// Scenario
// ---------------------------------------------------------------------------
export type SimEventType = 'arrive' | 'enter_room' | 'leave_room' | 'check_in_rejected' | 'submit_assignment' | 'break_start' | 'break_end' | 'period_start' | 'dismissal';
export interface SimEvent {
  t: string;
  type: SimEventType;
  studentId?: string;
  roomId?: string;
  to?: 'left';
  assignmentId?: string;
}
interface TimedEvent extends SimEvent { m: number }

export const EVENTS: TimedEvent[] = (scenario.events as SimEvent[]).map((e) => ({ ...e, m: toMinutes(e.t) })).sort((a, b) => a.m - b.m);
export const SIM_END = toMinutes('14:00');
export const JUMPS = [
  { key: 'arrival', time: '07:45' },
  { key: 'class', time: '08:30' },
  { key: 'break', time: '10:00' },
  { key: 'dismissal', time: '13:15' },
] as const;

const onCampus = (p: PresenceLocation | undefined) => !!p && p !== 'not_arrived' && p !== 'left';
const first = (n: { ar: string; en: string }) => ({ ar: n.ar.split(' ')[0], en: n.en.split(' ')[0] });

/** Where a class should be at minute m (timetable room, else its homeroom). */
function classRoomAt(classId: string, m: number) {
  const st = useDemo.getState();
  const slot = st.timetable.find((sl) => sl.classId === classId && toMinutes(sl.start) <= m && m < toMinutes(sl.end));
  return slot?.roomId ?? st.classes.find((c) => c.id === classId)?.roomId ?? 'corridor';
}

/**
 * Apply a batch of scenario events in ONE store update (one cross-tab patch).
 * `silent` skips notifications/audit — used when rebuilding the day after a backwards jump.
 */
function applyEvents(events: TimedEvent[], silent: boolean) {
  if (!events.length) return;
  const st = useDemo.getState();
  const presence = { ...st.presence };
  const attendanceEvents = [...st.attendanceEvents];
  const notifications: AppNotification[] = [];
  const audit: AuditLog[] = [];
  const submits: TimedEvent[] = [];
  const student = (id?: string) => st.students.find((s) => s.id === id);
  const notifyGuardians = (sid: string, kind: 'arrival' | 'departure', m: number) => {
    const s = student(sid);
    if (!s || silent) return;
    const keyBody = kind === 'arrival' ? (s.gender === 'f' ? 'notify.arrivalBodyF' : 'notify.arrivalBodyM') : s.gender === 'f' ? 'notify.departureBodyF' : 'notify.departureBodyM';
    for (const gid of s.guardianIds) {
      notifications.push({
        id: uid('n'), role: 'parent', recipientId: gid, kind, read: false, at: isoAt(st.today, m), link: '/parent/home',
        title: tBoth(kind === 'arrival' ? 'notify.arrivalTitle' : 'notify.departureTitle'),
        body: tBothL(keyBody, { name: first(s.name), time: friendlyTime(m) }),
      });
    }
  };

  for (const e of events) {
    switch (e.type) {
      case 'arrive': {
        const s = student(e.studentId);
        if (!s) break;
        const already = attendanceEvents.some((x) => x.userId === s.id && x.type === 'check_in' && x.geofenceResult === 'inside');
        if (!already) {
          attendanceEvents.push({ id: uid('ae'), userId: s.id, type: 'check_in', method: 'tablet', geofenceResult: 'inside', deviceId: s.deviceId, timestamp: isoAt(st.today, e.m) });
          notifyGuardians(s.id, 'arrival', e.m);
        }
        if (!onCampus(presence[s.id])) presence[s.id] = 'gate';
        break;
      }
      case 'check_in_rejected': {
        const s = student(e.studentId);
        if (!s) break;
        const ev: AttendanceEvent = { id: uid('ae'), userId: s.id, type: 'check_in', method: 'tablet', geofenceResult: 'outside', deviceId: s.deviceId, timestamp: isoAt(st.today, e.m) };
        attendanceEvents.push(ev);
        if (!silent) {
          const serial = st.devices.find((d) => d.id === s.deviceId)?.serial ?? s.deviceId;
          audit.push({ id: uid('al'), at: ev.timestamp, actor: tBoth('audit.attendanceSystem'), role: 'system', action: 'check_in_rejected', target: tBothL('audit.rejectedTarget', { name: s.name, device: serial }) });
        }
        break;
      }
      case 'enter_room': {
        if (e.studentId && e.roomId && onCampus(presence[e.studentId]) && zoneById(e.roomId)) presence[e.studentId] = e.roomId;
        break;
      }
      case 'period_start':
      case 'break_end': {
        for (const s of st.students) if (onCampus(presence[s.id]) && presence[s.id] !== 'gate') presence[s.id] = classRoomAt(s.classId, e.m);
        break;
      }
      case 'break_start': {
        for (const s of st.students) if (onCampus(presence[s.id])) presence[s.id] = 'playground';
        break;
      }
      case 'dismissal': {
        for (const s of st.students) if (onCampus(presence[s.id])) presence[s.id] = 'gate';
        break;
      }
      case 'leave_room': {
        if (e.studentId && onCampus(presence[e.studentId])) {
          presence[e.studentId] = 'left';
          notifyGuardians(e.studentId, 'departure', e.m);
        }
        break;
      }
      case 'submit_assignment':
        submits.push(e);
        break;
    }
  }

  useDemo.setState({
    presence,
    attendanceEvents,
    ...(notifications.length ? { notifications: [...notifications.reverse(), ...st.notifications].slice(0, 400) } : {}),
    ...(audit.length ? { auditLog: [...audit.reverse(), ...st.auditLog].slice(0, 300) } : {}),
  });

  for (const e of submits) submitFor(e.studentId!, e.assignmentId!, silent);
}

/** A child submits homework from the tablet (answers follow a stable "ability"). */
function submitFor(studentId: string, assignmentId: string, silent = false) {
  const st = useDemo.getState();
  const a = st.assignments.find((x) => x.id === assignmentId);
  if (!a || st.submissions.some((x) => x.assignmentId === assignmentId && x.studentId === studentId)) return;
  const n = Number(studentId.slice(-2));
  const answers: Record<string, string> = {};
  a.items.forEach((it, i) => {
    if (it.kind === 'draw') answers[it.id] = 'drawing';
    else answers[it.id] = (n + i) % 4 === 0 && it.options ? it.options.find((o) => o !== it.answer) ?? it.answer ?? '' : it.answer ?? '';
  });
  if (silent) {
    // rebuild without pinging the teacher again
    const prev = st.notifications;
    st.submitAssignment(studentId, assignmentId, answers);
    useDemo.setState({ notifications: prev });
  } else st.submitAssignment(studentId, assignmentId, answers);
}

/** Advance the simulated clock to `target`, applying every event in between. */
export function advanceTo(target: number, silent = false) {
  const st = useDemo.getState();
  const to = Math.max(DAY_START, Math.min(SIM_END, Math.round(target)));
  let cursor = st.sim.cursor;
  const batch: TimedEvent[] = [];
  while (cursor < EVENTS.length && EVENTS[cursor].m <= to) batch.push(EVENTS[cursor++]);
  applyEvents(batch, silent);
  const after = useDemo.getState().sim;
  useDemo.setState({ sim: { ...after, minutes: to, cursor, playing: to >= SIM_END ? false : after.playing } });
}

/** Jump to a time of day. Backwards jumps rebuild the day from 07:30 silently. */
export function jumpTo(hhmm: string | number) {
  const target = typeof hhmm === 'number' ? hhmm : toMinutes(hhmm);
  const st = useDemo.getState();
  if (target >= st.sim.minutes) {
    advanceTo(target);
    return;
  }
  const presence: Record<string, PresenceLocation> = {};
  for (const s of st.students) presence[s.id] = 'not_arrived';
  useDemo.setState({ presence, attendanceEvents: [], attendanceOverrides: {}, sim: { ...st.sim, minutes: DAY_START, cursor: 0 } });
  advanceTo(target, true);
}

export function setPlaying(playing: boolean) {
  const st = useDemo.getState();
  useDemo.setState({ sim: { ...st.sim, playing: playing && st.sim.minutes < SIM_END } });
}
export function setSpeed(speed: 1 | 10 | 60) {
  const st = useDemo.getState();
  useDemo.setState({ sim: { ...st.sim, speed } });
}

// ---------------------------------------------------------------------------
// Presenter triggers
// ---------------------------------------------------------------------------
const nowEvent = (e: SimEvent): TimedEvent => ({ ...e, t: '', m: useDemo.getState().sim.minutes });

export const triggers = {
  saraArrives() {
    const st = useDemo.getState();
    st.setPin([540, 555]);
    applyEvents([nowEvent({ t: '', type: 'arrive', studentId: FEATURED.studentId })], false);
    const cls = st.classes.find((c) => c.id === FEATURED.classId);
    setTimeout(() => applyEvents([nowEvent({ t: '', type: 'enter_room', studentId: FEATURED.studentId, roomId: classRoomAt(FEATURED.classId, useDemo.getState().sim.minutes) ?? cls?.roomId })], false), 2500);
  },
  checkInRejected() {
    const st = useDemo.getState();
    const candidate = [FEATURED.lateTodayId, 'st-kg2b-07', 'st-kg1a-05'].find((id) => !onCampus(st.presence[id])) ?? 'st-kg1a-05';
    applyEvents([nowEvent({ t: '', type: 'check_in_rejected', studentId: candidate })], false);
  },
  startBreak() {
    applyEvents([nowEvent({ t: '', type: 'break_start' })], false);
  },
  dismissal() {
    applyEvents([nowEvent({ t: '', type: 'dismissal' })], false);
    setTimeout(() => {
      const st = useDemo.getState();
      applyEvents(st.students.filter((s) => onCampus(st.presence[s.id])).map((s) => nowEvent({ t: '', type: 'leave_room', studentId: s.id, to: 'left' })), false);
    }, 3000);
  },
  submitHomework() {
    submitFor(FEATURED.studentId, 'as-a7');
  },
  publishMark() {
    const st = useDemo.getState();
    let sub = st.submissions.find((x) => x.studentId === FEATURED.studentId && x.status === 'submitted');
    if (!sub) {
      submitFor(FEATURED.studentId, 'as-a7');
      sub = useDemo.getState().submissions.find((x) => x.studentId === FEATURED.studentId && x.status === 'submitted');
    }
    if (sub) useDemo.getState().publishGrade(sub.id, 5, tBoth('presenter.markFeedback'));
  },
};

// ---------------------------------------------------------------------------
// Clock ownership: presenter tab, else the earliest-opened tab.
// ---------------------------------------------------------------------------
interface Peer { openedAt: number; presenter: boolean; visible: boolean; seen: number }
const peers = new Map<string, Peer>();

export const useEngine = create<{ ownerTabId: string; isOwner: boolean; tabs: number }>()(() => ({ ownerTabId: '', isOwner: false, tabs: 1 }));
let electionReady = false; // a new tab listens for peers briefly before claiming the clock
const isVisible = () => typeof document === 'undefined' || document.visibilityState === 'visible';

function electOwner() {
  const now = Date.now();
  for (const [id, p] of peers) if (now - p.seen > 6500) peers.delete(id);
  if (!electionReady) return;
  const all = [{ id: TAB_ID, openedAt: TAB_OPENED_AT, presenter: useUI.getState().presenterOpen, visible: isVisible() }, ...[...peers].map(([id, p]) => ({ id, ...p }))];
  // Priority: a tab with the presenter panel open › a visible tab (hidden tabs get throttled) › any tab.
  const pool = all.some((x) => x.presenter) ? all.filter((x) => x.presenter) : all.some((x) => x.visible) ? all.filter((x) => x.visible) : all;
  pool.sort((a, b) => a.openedAt - b.openedAt || a.id.localeCompare(b.id));
  const owner = pool[0].id;
  const s = useEngine.getState();
  if (s.ownerTabId !== owner || s.tabs !== all.length) useEngine.setState({ ownerTabId: owner, isOwner: owner === TAB_ID, tabs: all.length });
}

function announce(type: 'hello' | 'heartbeat') {
  postSync({ type, tabId: TAB_ID, at: Date.now(), openedAt: TAB_OPENED_AT, presenter: useUI.getState().presenterOpen, visible: isVisible() });
}

let started = false;
export function startEngine() {
  if (started) return;
  started = true;

  onSyncMessage((msg) => {
    if (msg.type === 'hello' || msg.type === 'heartbeat') {
      peers.set(msg.tabId, { openedAt: msg.openedAt, presenter: msg.presenter, visible: msg.visible ?? true, seen: Date.now() });
      if (msg.type === 'hello') announce('heartbeat'); // let the newcomer know about us
      electOwner();
    } else if (msg.type === 'bye') {
      peers.delete(msg.tabId);
      electOwner();
    }
  });
  announce('hello');
  setTimeout(() => {
    electionReady = true;
    electOwner();
  }, 1200);
  document.addEventListener('visibilitychange', () => {
    announce('heartbeat');
    electOwner();
  });
  setInterval(() => {
    announce('heartbeat');
    electOwner();
  }, 2000);
  useUI.subscribe((s, prev) => {
    if (s.presenterOpen !== prev.presenterOpen) {
      announce('heartbeat');
      electOwner();
    }
  });
  window.addEventListener('pagehide', () => postSync({ type: 'bye', tabId: TAB_ID, at: Date.now() }));

  // The clock: only the owner tab advances time; everyone else receives the patches.
  let last = performance.now();
  let acc = 0;
  setInterval(() => {
    const now = performance.now();
    const dt = now - last;
    last = now;
    const sim = useDemo.getState().sim;
    if (!useEngine.getState().isOwner || !sim.playing) {
      acc = 0;
      return;
    }
    acc += (Math.min(dt, 1000) / 1000) * (sim.speed / 60); // sim minutes elapsed
    if (acc >= 1) {
      const n = Math.floor(acc);
      acc -= n;
      advanceTo(sim.minutes + n);
    }
  }, 200);
}
