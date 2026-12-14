/**
 * Thin async service layer over the client-side store.
 * Components call these functions; swapping in a real backend later means
 * replacing these bodies with API calls (REST / realtime) — the UI stays the same.
 */
import { useDemo, type CheckInResult } from '@/store/demoStore';

const latency = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const store = () => useDemo.getState();

export const attendanceService = {
  /** Validates the device location against the school geofence, then records the event. */
  async checkIn(studentId: string): Promise<CheckInResult> {
    await latency(1300); // "locating…" — GPS + beacon confirmation in production
    return store().checkIn(studentId);
  },
};

export const learningService = {
  async submitAssignment(studentId: string, assignmentId: string, answers: Record<string, string>, drawing?: string) {
    await latency(600);
    store().submitAssignment(studentId, assignmentId, answers, drawing);
  },
  async awardStars(studentId: string, n = 1) {
    store().addStars(studentId, n);
  },
  async awardBadge(studentId: string, badgeId: string) {
    return store().awardBadge(studentId, badgeId);
  },
};
