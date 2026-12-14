import type { AttendanceEvent, DayStatus, ID, PresenceLocation } from '@/types';
import { toMinutes } from './time';

export type TodayStatus = DayStatus | 'pending';
export const CLASS_START = toMinutes('08:00');
export const ABSENT_AFTER = toMinutes('08:30');

interface Inputs {
  attendanceEvents: AttendanceEvent[];
  attendanceOverrides: Record<ID, DayStatus>;
  presence: Record<ID, PresenceLocation>;
  sim: { minutes: number };
}

const minutesOf = (iso: string) => {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
};

/** Today's attendance status for one student, derived from check-in events + teacher overrides. */
export function todayStatus(s: Inputs, studentId: ID): { status: TodayStatus; arrival: string | null; overridden: boolean } {
  const ev = s.attendanceEvents.find((e) => e.userId === studentId && e.type === 'check_in' && e.geofenceResult === 'inside');
  const override = s.attendanceOverrides[studentId];
  if (override) return { status: override, arrival: ev?.timestamp ?? null, overridden: true };
  if (ev) return { status: minutesOf(ev.timestamp) > CLASS_START ? 'late' : 'present', arrival: ev.timestamp, overridden: false };
  return { status: s.sim.minutes >= ABSENT_AFTER ? 'absent' : 'pending', arrival: null, overridden: false };
}

export function isHere(status: TodayStatus) {
  return status === 'present' || status === 'late';
}
