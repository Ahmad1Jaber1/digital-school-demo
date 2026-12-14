import { useMemo } from 'react';
import type { ID, LessonPlan, TimetableSlot } from '@/types';
import { useDemo } from '@/store/demoStore';
import { todayStatus, isHere, type TodayStatus, ABSENT_AFTER } from '@/lib/attendance';
import { toMinutes } from '@/lib/time';

/** Validated categorical palette for class series in charts (see DECISIONS #36). */
export const CLASS_CHART_COLOR: Record<ID, string> = { 'c-kg1a': '#9B6DFF', 'c-kg2a': '#DA9A2B', 'c-kg2b': '#0F8FB0' };
export const CLASS_ORDER: ID[] = ['c-kg1a', 'c-kg2a', 'c-kg2b'];

export interface SchoolRow { id: ID; classId: ID; status: TodayStatus; arrival: string | null }

/** Live attendance status for every student in the school. */
export function useSchoolAttendance() {
  const students = useDemo((s) => s.students);
  const attendanceEvents = useDemo((s) => s.attendanceEvents);
  const attendanceOverrides = useDemo((s) => s.attendanceOverrides);
  const presence = useDemo((s) => s.presence);
  const minutes = useDemo((s) => s.sim.minutes);
  return useMemo(() => {
    const rows: SchoolRow[] = students.map((s) => ({ id: s.id, classId: s.classId, ...todayStatus({ attendanceEvents, attendanceOverrides, presence, sim: { minutes } }, s.id) }));
    const byClass = (classId: ID) => {
      const r = rows.filter((x) => x.classId === classId);
      return { total: r.length, here: r.filter((x) => isHere(x.status)).length, late: r.filter((x) => x.status === 'late').length, absent: r.filter((x) => x.status === 'absent').length };
    };
    const here = rows.filter((x) => isHere(x.status)).length;
    return {
      rows,
      byClass,
      here,
      total: rows.length,
      late: rows.filter((x) => x.status === 'late').length,
      absent: rows.filter((x) => x.status === 'absent').length,
      pending: rows.filter((x) => x.status === 'pending').length,
      settled: minutes >= ABSENT_AFTER,
    };
  }, [students, attendanceEvents, attendanceOverrides, presence, minutes]);
}

/** Today's teaching slots that have no lesson plan at all. */
export function missingPlans(timetable: TimetableSlot[], plans: LessonPlan[], today: string) {
  return timetable.filter(
    (sl) => sl.subjectId !== 'break' && sl.teacherId && !plans.some((p) => p.classId === sl.classId && p.date === today && p.period === sl.period),
  );
}

/** Current timetable slot of a class at a sim minute (null outside the school day). */
export function slotAt(timetable: TimetableSlot[], classId: ID, minutes: number) {
  return timetable.find((sl) => sl.classId === classId && toMinutes(sl.start) <= minutes && minutes < toMinutes(sl.end)) ?? null;
}

/** Fixed past-weeks compliance baselines (seeded history), blended with today's live status. */
const BASELINE: Record<ID, number> = { 't-rana': 0.98, 't-hiba': 0.94, 't-dina': 0.92, 't-samar': 0.88, 't-lina': 0.9, 't-mahmoud': 0.8, 't-nadine': 0.95, 't-waad': 0.72 };

export function teacherCompliance(teacherId: ID, timetable: TimetableSlot[], plans: LessonPlan[], today: string) {
  const slots = timetable.filter((sl) => sl.teacherId === teacherId && sl.subjectId !== 'break');
  const done = slots.filter((sl) => plans.some((p) => p.classId === sl.classId && p.date === today && p.period === sl.period && (p.status === 'submitted' || p.status === 'approved'))).length;
  const pastExpected = slots.length * 4;
  const pastDone = Math.round(pastExpected * (BASELINE[teacherId] ?? 0.85));
  const expected = pastExpected + slots.length;
  return expected ? Math.round((100 * (pastDone + done)) / expected) : 100;
}

export const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
