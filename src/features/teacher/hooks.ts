import { useMemo } from 'react';
import { FEATURED } from '@/data/seed';
import { useDemo } from '@/store/demoStore';
import { todayStatus, type TodayStatus } from '@/lib/attendance';
import { useTeacher } from './TeacherLayout';

/** The class the teacher is looking at (homeroom first, else first class taught). */
export function useTeacherClass() {
  const teacher = useTeacher();
  const classId = teacher.classIds.includes(FEATURED.classId) ? FEATURED.classId : teacher.classIds[0];
  return useDemo((s) => s.classes.find((c) => c.id === classId) ?? s.classes[0]);
}

export interface RosterRow { id: string; status: TodayStatus; arrival: string | null; overridden: boolean }

/** Live attendance for every student in a class. */
export function useClassAttendance(classId: string) {
  const students = useDemo((s) => s.students);
  const attendanceEvents = useDemo((s) => s.attendanceEvents);
  const attendanceOverrides = useDemo((s) => s.attendanceOverrides);
  const presence = useDemo((s) => s.presence);
  const minutes = useDemo((s) => s.sim.minutes);
  return useMemo(() => {
    const list = students.filter((s) => s.classId === classId);
    const rows: RosterRow[] = list.map((s) => ({ id: s.id, ...todayStatus({ attendanceEvents, attendanceOverrides, presence, sim: { minutes } }, s.id) }));
    const count = (st: TodayStatus) => rows.filter((r) => r.status === st).length;
    return { students: list, rows, present: count('present') + count('late'), late: count('late'), absent: count('absent'), pending: count('pending'), total: list.length };
  }, [students, attendanceEvents, attendanceOverrides, presence, minutes, classId]);
}
