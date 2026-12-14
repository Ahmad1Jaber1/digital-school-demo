import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { FEATURED } from '@/data/seed';

/**
 * Per-tab session (sessionStorage): which user each role is signed in as.
 * Not synced across tabs, so the presenter can show Parent in one window and
 * Child in another. Deep links work without logging in (featured users).
 */
interface SessionState {
  studentId: string;
  teacherId: string;
  guardianId: string;
  setStudent: (id: string) => void;
  setTeacher: (id: string) => void;
  setGuardian: (id: string) => void;
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      studentId: FEATURED.studentId,
      teacherId: FEATURED.teacherId,
      guardianId: FEATURED.guardianId,
      setStudent: (studentId) => set({ studentId }),
      setTeacher: (teacherId) => set({ teacherId }),
      setGuardian: (guardianId) => set({ guardianId }),
    }),
    { name: 'ds-session', storage: createJSONStorage(() => sessionStorage) },
  ),
);
