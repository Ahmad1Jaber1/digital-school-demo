// Entity names mirror DEV_SPEC §6 so the demo maps cleanly onto the future backend.
// Every tenant-scoped entity carries `tenantId` (row-level security in production).

/** Bilingual text stored in data (UI chrome strings live in i18n JSON). */
export interface L10n {
  ar: string;
  en: string;
}

export type Role = 'student' | 'teacher' | 'principal' | 'parent';
export type ID = string;
/** ISO date `YYYY-MM-DD` */
export type ISODate = string;
/** Minutes since midnight of the demo day (sim clock). */
export type SimMinutes = number;

export interface Tenant {
  id: ID;
  name: L10n;
  city: L10n;
  logoDataUrl: string | null;
  primaryColor: string; // hex
  licensePlan: 'starter' | 'standard' | 'premium';
}

export interface AcademicYear { id: ID; tenantId: ID; label: string; start: ISODate; end: ISODate }
export interface Term { id: ID; academicYearId: ID; name: L10n; start: ISODate; end: ISODate }

export interface AvatarSpec {
  skin: string;
  hair: string;
  hairStyle: 0 | 1 | 2 | 3 | 4 | 5;
  shirt: string;
  bg: string;
  accessory: 'none' | 'glasses' | 'bow' | 'cap' | 'freckles';
  gender: 'f' | 'm';
}

export interface User {
  id: ID;
  tenantId: ID;
  role: Role;
  name: L10n;
  phone?: string;
}

export interface Student {
  id: ID;
  tenantId: ID;
  name: L10n;
  gender: 'f' | 'm';
  dob: ISODate;
  classId: ID;
  avatar: AvatarSpec;
  guardianIds: ID[];
  idCardNo: string;
  deviceId: ID;
  /** Restricted: never rendered in the demo, only flagged. */
  hasMedicalNotes: boolean;
  emergencyContact: string;
  picturePassword: string[];
}

export interface Teacher {
  id: ID;
  tenantId: ID;
  name: L10n;
  initials: L10n;
  subjectIds: ID[];
  classIds: ID[];
  phone: string;
  deviceId: ID;
  color: string;
  checkInTime: string | null; // "07:21"
  isHomeroom: boolean;
}

export interface Guardian {
  id: ID;
  tenantId: ID;
  name: L10n;
  phone: string;
  relation: 'mother' | 'father';
}

export interface GuardianStudent {
  guardianId: ID;
  studentId: ID;
  relation: 'mother' | 'father';
  consent: { location: boolean; photos: boolean; date: ISODate };
}

export interface Staff { id: ID; tenantId: ID; name: L10n; title: L10n }

export interface Grade { id: ID; tenantId: ID; name: L10n; order: number }

export interface SchoolClass {
  id: ID;
  tenantId: ID;
  gradeId: ID;
  code: string; // "KG2-A"
  name: L10n;
  homeroomTeacherId: ID;
  roomId: ID;
  color: string;
}

export interface ClassEnrollment { classId: ID; studentId: ID }

export interface Subject {
  id: ID;
  name: L10n;
  emoji: string;
  color: string;
}

export interface TimetableSlot {
  id: ID;
  classId: ID;
  period: number;
  start: string; // "08:00"
  end: string;
  subjectId: ID | 'break';
  teacherId: ID | null;
  roomId: ID;
}

// ---------- Content ----------
export interface BookPage {
  n: number;
  text: L10n;
  /** Words read aloud (Arabic) — used for highlight timing. */
  art: string; // emoji composition
  bg: string;
  kind?: 'letter' | 'count' | 'add' | 'story';
  letter?: string;
  count?: number;
  add?: [number, number];
}

export interface Book {
  id: ID;
  title: L10n;
  subjectId: ID;
  cover: { bg: string; emoji: string; accent: string };
  pages: BookPage[];
}

export interface BookVersion { id: ID; bookId: ID; version: number; publishedAt: ISODate }

export type LessonBlockKind = 'drag_letter' | 'match_pairs' | 'mcq_picture';
export interface LessonBlock { id: ID; kind: LessonBlockKind; title: L10n }
export interface Lesson { id: ID; title: L10n; subjectId: ID; bookId: ID; blocks: LessonBlock[] }
export interface ContentAsset { id: ID; kind: 'tts' | 'svg'; ref: string }

// ---------- Planning ----------
export type LessonPlanStatus = 'draft' | 'submitted' | 'approved' | 'returned';
export interface PlanComment { by: Role; name: L10n; text: string; at: string }
export interface LessonPlan {
  id: ID;
  tenantId: ID;
  teacherId: ID;
  classId: ID;
  date: ISODate;
  period: number;
  subjectId: ID;
  title: L10n;
  objectives: L10n[];
  bookRef: { bookId: ID; page: number } | null;
  resources: L10n[];
  assessment: L10n;
  status: LessonPlanStatus;
  aiDrafted: boolean;
  comments: PlanComment[];
  submittedAt?: string;
  decidedAt?: string;
}

// ---------- Learning ----------
export type AssignmentItemKind = 'mcq' | 'count' | 'draw';
export interface AssignmentItem {
  id: ID;
  kind: AssignmentItemKind;
  prompt: L10n;
  art?: string;
  options?: string[];
  answer?: string;
}

export interface Assignment {
  id: ID;
  tenantId: ID;
  classId: ID;
  teacherId: ID;
  subjectId: ID;
  title: L10n;
  dueDate: ISODate;
  createdAt: ISODate;
  items: AssignmentItem[];
}

export type SubmissionStatus = 'submitted' | 'graded';
export interface Submission {
  id: ID;
  assignmentId: ID;
  studentId: ID;
  answers: Record<ID, string>;
  drawing?: string; // data URL
  submittedAt: string; // ISO
  status: SubmissionStatus;
  autoScore?: { correct: number; total: number };
}

export interface Rubric { id: ID; name: L10n; levels: L10n[] }

export interface GradeEntry {
  id: ID;
  studentId: ID;
  subjectId: ID;
  assignmentId: ID | null;
  stars: 1 | 2 | 3 | 4 | 5;
  feedback: L10n | null;
  date: ISODate;
  publishedAt: string;
}

export interface BehaviorNote {
  id: ID;
  studentId: ID;
  teacherId: ID;
  kind: 'positive' | 'attention';
  text: L10n;
  at: string;
}

// ---------- Attendance & presence ----------
export type GeofenceResult = 'inside' | 'outside';
export interface AttendanceEvent {
  id: ID;
  userId: ID;
  type: 'check_in' | 'check_out';
  method: 'tablet' | 'manual' | 'auto';
  geofenceResult: GeofenceResult;
  deviceId: ID | null;
  timestamp: string; // ISO
}

export type DayStatus = 'present' | 'absent' | 'late';
/** Daily summary row (derived table in production). */
export interface AttendanceDay { studentId: ID; date: ISODate; status: DayStatus; arrival: string | null }

export interface Geofence { tenantId: ID; polygon: [number, number][]; zones: { id: ID; roomId: ID }[] }
export interface Beacon { id: ID; roomId: ID; label: string }

/** Where a student is right now — only ever a campus zone or nothing. */
export type PresenceLocation = 'not_arrived' | 'left' | ID; // ID = roomId
export interface PresenceEvent { id: ID; studentId: ID; roomId: ID | null; kind: 'enter' | 'leave'; at: SimMinutes }

export interface Device {
  id: ID;
  serial: string;
  assignedTo: ID | null;
  mdmStatus: 'online' | 'charging' | 'offline';
  battery: number;
  lastSeen: string;
}

// ---------- Wallet ----------
export interface Wallet {
  id: ID;
  studentId: ID;
  balance: number; // JOD, 3 decimals
  dailyLimit: number;
  blockedItems: string[];
}
export interface WalletTransaction {
  id: ID;
  walletId: ID;
  kind: 'purchase' | 'topup';
  item: L10n;
  emoji: string;
  amount: number; // signed
  at: string; // ISO
}

// ---------- Communication ----------
export interface MessageThread {
  id: ID;
  teacherId: ID;
  guardianId: ID;
  studentId: ID;
}
export interface Message {
  id: ID;
  threadId: ID;
  from: 'teacher' | 'parent';
  text: string;
  at: string; // ISO
}

export type AnnouncementScope = { kind: 'school' } | { kind: 'grade'; gradeId: ID } | { kind: 'class'; classId: ID };
export interface Announcement {
  id: ID;
  tenantId: ID;
  title: L10n;
  body: L10n;
  scope: AnnouncementScope;
  at: string;
  author: L10n;
}

export type NotificationKind = 'arrival' | 'departure' | 'mark' | 'note' | 'announcement' | 'homework' | 'plan' | 'rejected' | 'topup';
export interface AppNotification {
  id: ID;
  role: Role;
  /** Recipient user id (guardian / teacher / student); null = all users of role. */
  recipientId: ID | null;
  kind: NotificationKind;
  title: L10n;
  body: L10n;
  at: string; // ISO
  read: boolean;
  link?: string;
}

export interface License { tenantId: ID; plan: Tenant['licensePlan']; seats: number; validUntil: ISODate; yearlyFeeJod: number }

export interface AuditLog {
  id: ID;
  at: string; // ISO
  actor: L10n;
  role: Role | 'system';
  action: 'view_profile' | 'check_in_rejected' | 'export_report' | 'attendance_override' | 'approve_plan' | 'return_plan' | 'branding_change' | 'announcement' | 'view_medical' | 'login';
  target: L10n;
}
