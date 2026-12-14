import type {
  Announcement, AppNotification, Assignment, AssignmentItem, AttendanceDay, AttendanceEvent, AuditLog, BehaviorNote,
  Device, Grade, GradeEntry, Guardian, GuardianStudent, ID, ISODate, L10n, LessonPlan, License, Message, MessageThread,
  PresenceLocation, SchoolClass, Student, Subject, Submission, Teacher, Tenant, TimetableSlot, User, Wallet,
  WalletTransaction, DayStatus,
} from '@/types';
import { createRng } from '@/lib/prng';
import { addDays, isoAt, isSchoolDay, nextSchoolDay, parseISODate, previousSchoolDays, toISODate, todayISO, toMinutes } from '@/lib/time';
import { makeAvatar } from './avatars';
import { DEFAULT_PIN } from './floorplan';

// ---------------------------------------------------------------------------
// Featured ids used by the demo story
// ---------------------------------------------------------------------------
export const TENANT_ID = 'tn-alnoor';
export const FEATURED = {
  studentId: 'st-kg2a-01', // سارة أحمد / Sara Ahmad
  guardianId: 'gd-kg2a-01',
  teacherId: 't-rana',
  principalId: 'u-principal',
  classId: 'c-kg2a',
  absentTodayId: 'st-kg2a-08',
  lateTodayId: 'st-kg2a-13',
} as const;

export const DEFAULT_TENANT: Tenant = {
  id: TENANT_ID,
  name: { ar: 'روضة النور', en: 'Al-Noor Kindergarten' },
  city: { ar: 'عمّان', en: 'Amman' },
  logoDataUrl: null,
  primaryColor: '#DA9A2B',
  licensePlan: 'standard',
};

// ---------------------------------------------------------------------------
// Name pools (generic, common names — no real children)
// ---------------------------------------------------------------------------
const GIRLS: [string, string][] = [
  ['ليان', 'Layan'], ['جود', 'Joud'], ['مريم', 'Maryam'], ['لين', 'Leen'], ['تالا', 'Tala'], ['ريم', 'Reem'],
  ['حلا', 'Hala'], ['يارا', 'Yara'], ['نور', 'Noor'], ['جنى', 'Jana'], ['ملك', 'Malak'], ['رهف', 'Rahaf'],
  ['دانة', 'Dana'], ['سلمى', 'Salma'], ['لمى', 'Lama'], ['هيا', 'Haya'], ['ميرا', 'Mira'], ['زينة', 'Zeina'],
  ['شهد', 'Shahd'], ['غنى', 'Ghina'], ['آية', 'Aya'], ['لارا', 'Lara'], ['رنيم', 'Raneem'], ['تولين', 'Toleen'],
  ['ماسة', 'Masa'], ['بانا', 'Bana'], ['ركين', 'Rakeen'], ['سيلا', 'Sila'], ['جوري', 'Jouri'], ['نايا', 'Naya'],
  ['ديما', 'Dima'], ['ليا', 'Lia'],
];
const BOYS: [string, string][] = [
  ['عمر', 'Omar'], ['يوسف', 'Yousef'], ['آدم', 'Adam'], ['كريم', 'Kareem'], ['زيد', 'Zaid'], ['علي', 'Ali'],
  ['حمزة', 'Hamza'], ['مالك', 'Malek'], ['سليم', 'Saleem'], ['فارس', 'Fares'], ['تيم', 'Taim'], ['ليث', 'Laith'],
  ['ياسين', 'Yaseen'], ['إياد', 'Eyad'], ['هاشم', 'Hashem'], ['عبدالله', 'Abdullah'], ['سامي', 'Sami'], ['جاد', 'Jad'],
  ['نزار', 'Nizar'], ['باسل', 'Basel'], ['خالد', 'Khaled'], ['محمد', 'Mohammad'], ['أنس', 'Anas'], ['قيس', 'Qais'],
  ['وسيم', 'Waseem'], ['راكان', 'Rakan'], ['زين', 'Zain'], ['مازن', 'Mazen'], ['سند', 'Sanad'], ['أوس', 'Aws'],
  ['معاذ', 'Muath'], ['بشر', 'Bishr'],
];
const FAMILIES: [string, string][] = [
  ['الخطيب', 'Al-Khatib'], ['النجار', 'Al-Najjar'], ['حداد', 'Haddad'], ['العلي', 'Al-Ali'], ['الزعبي', 'Al-Zoubi'],
  ['المصري', 'Al-Masri'], ['عبيدات', 'Obeidat'], ['الشريف', 'Al-Sharif'], ['القاسم', 'Al-Qasem'], ['منصور', 'Mansour'],
  ['صالح', 'Saleh'], ['الحسن', 'Al-Hassan'], ['عودة', 'Odeh'], ['الرفاعي', 'Al-Rifai'], ['البطاينة', 'Al-Batayneh'],
  ['خليل', 'Khalil'], ['سعيد', 'Saeed'], ['الطويل', 'Al-Taweel'], ['حمدان', 'Hamdan'], ['ناصر', 'Nasser'],
  ['الكردي', 'Al-Kurdi'], ['داود', 'Dawood'], ['العمري', 'Al-Omari'], ['الحوراني', 'Al-Hourani'], ['الجمل', 'Al-Jamal'],
  ['يعقوب', 'Yacoub'], ['الشامي', 'Al-Shami'], ['عيسى', 'Issa'],
];
const FATHERS: [string, string][] = [
  ['خالد', 'Khaled'], ['محمد', 'Mohammad'], ['أحمد', 'Ahmad'], ['سامر', 'Samer'], ['فادي', 'Fadi'], ['رائد', 'Raed'],
  ['وليد', 'Waleed'], ['باسم', 'Basem'], ['عماد', 'Imad'], ['طارق', 'Tareq'], ['حسام', 'Husam'], ['نبيل', 'Nabil'],
  ['زياد', 'Ziad'], ['مهند', 'Muhannad'], ['إبراهيم', 'Ibrahim'], ['يزن', 'Yazan'],
];

// ---------------------------------------------------------------------------
export const SUBJECTS: Subject[] = [
  { id: 'arabic', name: { ar: 'لغتي العربية', en: 'Arabic' }, emoji: '📖', color: '#FF7EB6' },
  { id: 'math', name: { ar: 'الرياضيات', en: 'Math' }, emoji: '🔢', color: '#4CC9F0' },
  { id: 'english', name: { ar: 'الإنجليزية', en: 'English' }, emoji: '🔤', color: '#9B6DFF' },
  { id: 'science', name: { ar: 'العلوم', en: 'Science' }, emoji: '🔬', color: '#8BD346' },
  { id: 'art', name: { ar: 'الفن', en: 'Art' }, emoji: '🎨', color: '#FF8A5B' },
  { id: 'sport', name: { ar: 'الرياضة', en: 'Sport' }, emoji: '⚽', color: '#22A06B' },
  { id: 'music', name: { ar: 'الموسيقى والقصة', en: 'Music & Story' }, emoji: '🎵', color: '#FFC93C' },
];
export const GRADED_SUBJECTS = ['arabic', 'math', 'english', 'science', 'art'] as const;

const TEACHERS_BASE: Omit<Teacher, 'tenantId' | 'deviceId'>[] = [
  { id: 't-rana', name: { ar: 'أ. رنا الخطيب', en: 'Ms. Rana Al-Khatib' }, initials: { ar: 'ر خ', en: 'RK' }, subjectIds: ['arabic', 'music'], classIds: ['c-kg2a'], phone: '0791234501', color: '#DA9A2B', checkInTime: '07:14', isHomeroom: true },
  { id: 't-hiba', name: { ar: 'أ. هبة منصور', en: 'Ms. Hiba Mansour' }, initials: { ar: 'ه م', en: 'HM' }, subjectIds: ['arabic'], classIds: ['c-kg2b'], phone: '0791234502', color: '#1E8FA5', checkInTime: '07:18', isHomeroom: true },
  { id: 't-dina', name: { ar: 'أ. دينا حداد', en: 'Ms. Dina Haddad' }, initials: { ar: 'د ح', en: 'DH' }, subjectIds: ['arabic', 'math'], classIds: ['c-kg1a'], phone: '0791234503', color: '#9B6DFF', checkInTime: '07:20', isHomeroom: true },
  { id: 't-samar', name: { ar: 'أ. سمر عودة', en: 'Ms. Samar Odeh' }, initials: { ar: 'س ع', en: 'SO' }, subjectIds: ['math'], classIds: ['c-kg2a', 'c-kg2b'], phone: '0791234504', color: '#4CC9F0', checkInTime: '07:25', isHomeroom: false },
  { id: 't-lina', name: { ar: 'أ. لينا الكردي', en: 'Ms. Lina Al-Kurdi' }, initials: { ar: 'ل ك', en: 'LK' }, subjectIds: ['english'], classIds: ['c-kg1a', 'c-kg2a', 'c-kg2b'], phone: '0791234505', color: '#FF7EB6', checkInTime: '07:31', isHomeroom: false },
  { id: 't-mahmoud', name: { ar: 'أ. محمود سعيد', en: 'Mr. Mahmoud Saeed' }, initials: { ar: 'م س', en: 'MS' }, subjectIds: ['sport'], classIds: ['c-kg1a', 'c-kg2a', 'c-kg2b'], phone: '0791234506', color: '#22A06B', checkInTime: '07:40', isHomeroom: false },
  { id: 't-nadine', name: { ar: 'أ. نادين صالح', en: 'Ms. Nadine Saleh' }, initials: { ar: 'ن ص', en: 'NS' }, subjectIds: ['science'], classIds: ['c-kg1a', 'c-kg2a', 'c-kg2b'], phone: '0791234507', color: '#8BD346', checkInTime: '07:22', isHomeroom: false },
  { id: 't-waad', name: { ar: 'أ. وعد ناصر', en: 'Ms. Waad Nasser' }, initials: { ar: 'و ن', en: 'WN' }, subjectIds: ['art', 'music'], classIds: ['c-kg1a', 'c-kg2a', 'c-kg2b'], phone: '0791234508', color: '#FF8A5B', checkInTime: null, isHomeroom: false },
];

export const PRINCIPAL: User = {
  id: FEATURED.principalId,
  tenantId: TENANT_ID,
  role: 'principal',
  name: { ar: 'أ. منى العمري', en: 'Ms. Muna Al-Omari' },
  phone: '0790000001',
};

const GRADES: Grade[] = [
  { id: 'g-kg1', tenantId: TENANT_ID, name: { ar: 'الروضة الأولى KG1', en: 'KG1' }, order: 1 },
  { id: 'g-kg2', tenantId: TENANT_ID, name: { ar: 'الروضة الثانية KG2', en: 'KG2' }, order: 2 },
];
const CLASSES: SchoolClass[] = [
  { id: 'c-kg1a', tenantId: TENANT_ID, gradeId: 'g-kg1', code: 'KG1-A', name: { ar: 'KG1-A — صف الفراشات', en: 'KG1-A — Butterflies' }, homeroomTeacherId: 't-dina', roomId: 'room-1', color: '#9B6DFF' },
  { id: 'c-kg2a', tenantId: TENANT_ID, gradeId: 'g-kg2', code: 'KG2-A', name: { ar: 'KG2-A — صف النجوم', en: 'KG2-A — Stars' }, homeroomTeacherId: 't-rana', roomId: 'room-2', color: '#DA9A2B' },
  { id: 'c-kg2b', tenantId: TENANT_ID, gradeId: 'g-kg2', code: 'KG2-B', name: { ar: 'KG2-B — صف الأقمار', en: 'KG2-B — Moons' }, homeroomTeacherId: 't-hiba', roomId: 'room-3', color: '#1E8FA5' },
];

/** Daily timetable (same every school day for the demo). */
function buildTimetable(): TimetableSlot[] {
  const base: [string, string, ID | 'break', string | null][] = [
    ['08:00', '08:40', 'arabic', 'home'],
    ['08:45', '09:25', 'math', null],
    ['09:30', '10:00', 'english', 't-lina'],
    ['10:00', '10:30', 'break', null],
    ['10:30', '11:10', 'science', 't-nadine'],
    ['11:15', '11:55', 'art', 't-waad'],
    ['12:00', '12:40', 'sport', 't-mahmoud'],
    ['12:45', '13:10', 'music', 'home'],
  ];
  const out: TimetableSlot[] = [];
  for (const c of CLASSES) {
    // Small per-class rotation so not every class is in the same special room at once.
    base.forEach(([start, end, subj, tch], i) => {
      let subjectId = subj;
      let teacherId: string | null = tch === 'home' ? c.homeroomTeacherId : tch;
      if (subj === 'math') teacherId = c.id === 'c-kg1a' ? 't-dina' : 't-samar';
      if (c.id === 'c-kg2b' && subj === 'science') subjectId = 'art';
      if (c.id === 'c-kg2b' && subj === 'art') subjectId = 'science';
      if (c.id === 'c-kg1a' && subj === 'sport') subjectId = 'music';
      if (c.id === 'c-kg1a' && subj === 'music') subjectId = 'sport';
      if (subjectId === 'art') teacherId = 't-waad';
      if (subjectId === 'science') teacherId = 't-nadine';
      if (subjectId === 'sport') teacherId = 't-mahmoud';
      if (subjectId === 'music') teacherId = c.id === 'c-kg1a' ? 't-waad' : c.homeroomTeacherId;
      // Room plan avoids clashes: KG1-A does art/science in its own room; KG2-B has music in its own room.
      const roomId =
        subjectId === 'break' || subjectId === 'sport' ? 'playground'
        : c.id === 'c-kg1a' && (subjectId === 'art' || subjectId === 'science') ? c.roomId
        : c.id === 'c-kg2b' && subjectId === 'music' ? c.roomId
        : subjectId === 'art' ? 'room-4'
        : subjectId === 'science' ? 'room-5'
        : subjectId === 'music' ? 'room-6'
        : c.roomId;
      out.push({ id: `tt-${c.id}-${i + 1}`, classId: c.id, period: i + 1, start, end, subjectId, teacherId: subjectId === 'break' ? null : teacherId, roomId });
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Assignments content
// ---------------------------------------------------------------------------
const item = (id: string, kind: AssignmentItem['kind'], prompt: L10n, extra: Partial<AssignmentItem> = {}): AssignmentItem => ({ id, kind, prompt, ...extra });

interface AssignmentTemplate { key: string; subjectId: ID; title: L10n; items: AssignmentItem[] }
const PAST_ASSIGNMENTS: AssignmentTemplate[] = [
  { key: 'a1', subjectId: 'arabic', title: { ar: 'حرف الباء ب', en: 'The letter Baa (ب)' }, items: [
    item('i1', 'mcq', { ar: 'أيّ صورة تبدأ بحرف ب؟', en: 'Which picture starts with ب?' }, { options: ['🦆', '🐱', '🌞'], answer: '🦆' }),
    item('i2', 'mcq', { ar: 'أين الباب؟', en: 'Where is the door (باب)?' }, { options: ['🚪', '🌳', '🚗'], answer: '🚪' }),
  ] },
  { key: 'a2', subjectId: 'math', title: { ar: 'العدّ حتى 5', en: 'Counting to 5' }, items: [
    item('i1', 'count', { ar: 'كم تفاحة؟', en: 'How many apples?' }, { art: '🍎🍎🍎', options: ['2', '3', '4'], answer: '3' }),
    item('i2', 'count', { ar: 'كم نجمة؟', en: 'How many stars?' }, { art: '⭐⭐⭐⭐⭐', options: ['5', '4', '6'], answer: '5' }),
  ] },
  { key: 'a3', subjectId: 'english', title: { ar: 'الألوان بالإنجليزية', en: 'Colours in English' }, items: [
    item('i1', 'mcq', { ar: 'أين اللون الأحمر Red؟', en: 'Which one is Red?' }, { options: ['🟥', '🟦', '🟩'], answer: '🟥' }),
    item('i2', 'mcq', { ar: 'أين اللون الأصفر Yellow؟', en: 'Which one is Yellow?' }, { options: ['🟪', '🟨', '🟦'], answer: '🟨' }),
  ] },
  { key: 'a4', subjectId: 'science', title: { ar: 'الحيوانات وصغارها', en: 'Animals and their babies' }, items: [
    item('i1', 'mcq', { ar: 'من صغير الدجاجة؟', en: "Who is the hen's baby?" }, { options: ['🐥', '🐶', '🐟'], answer: '🐥' }),
    item('i2', 'mcq', { ar: 'أين يعيش السمك؟', en: 'Where do fish live?' }, { options: ['🌊', '🌵', '🏔️'], answer: '🌊' }),
  ] },
  { key: 'a5', subjectId: 'arabic', title: { ar: 'حرف التاء ت', en: 'The letter Taa (ت)' }, items: [
    item('i1', 'mcq', { ar: 'أيّ صورة تبدأ بحرف ت؟', en: 'Which picture starts with ت?' }, { options: ['🍎', '🍓', '🐢'], answer: '🍎' }),
    item('i2', 'draw', { ar: 'ارسم حرف ت', en: 'Draw the letter ت' }),
  ] },
  { key: 'a6', subjectId: 'math', title: { ar: 'الجمع البسيط', en: 'Simple addition' }, items: [
    item('i1', 'count', { ar: '1 + 2 = ؟', en: '1 + 2 = ?' }, { art: '🎈 + 🎈🎈', options: ['3', '2', '4'], answer: '3' }),
    item('i2', 'count', { ar: '2 + 2 = ؟', en: '2 + 2 = ?' }, { art: '🍌🍌 + 🍌🍌', options: ['3', '4', '5'], answer: '4' }),
  ] },
];
const CURRENT_ASSIGNMENTS: AssignmentTemplate[] = [
  { key: 'a7', subjectId: 'arabic', title: { ar: 'حرف السين س', en: 'The letter Seen (س)' }, items: [
    item('i1', 'mcq', { ar: 'أيّ صورة تبدأ بحرف س؟', en: 'Which picture starts with س?' }, { options: ['🐟', '🐱', '🍌'], answer: '🐟' }),
    item('i2', 'mcq', { ar: 'أين السيارة؟', en: 'Where is the car (سيارة)?' }, { options: ['🚲', '🚗', '✈️'], answer: '🚗' }),
    item('i3', 'draw', { ar: 'ارسم حرف س', en: 'Draw the letter س' }),
  ] },
  { key: 'a8', subjectId: 'math', title: { ar: 'عدّ وأجب', en: 'Count and answer' }, items: [
    item('i1', 'count', { ar: 'كم بطة؟', en: 'How many ducks?' }, { art: '🦆🦆🦆🦆', options: ['3', '4', '5'], answer: '4' }),
    item('i2', 'count', { ar: '3 + 1 = ؟', en: '3 + 1 = ?' }, { art: '🍓🍓🍓 + 🍓', options: ['4', '5', '3'], answer: '4' }),
  ] },
];

const FEEDBACK: L10n[] = [
  { ar: 'أحسنتِ! عمل رائع ومرتّب 🌟', en: 'Well done! Neat and wonderful work 🌟' },
  { ar: 'ممتاز، استمر/ي هكذا 👏', en: 'Excellent, keep it up 👏' },
  { ar: 'جيد جداً، نتدرب قليلاً على كتابة الحرف ✏️', en: 'Very good — a little more practice writing the letter ✏️' },
  { ar: 'محاولة جميلة! نراجع العدّ معاً غداً 🙂', en: 'Nice try! We will review counting together tomorrow 🙂' },
];

// ---------------------------------------------------------------------------
// Full seed shape
// ---------------------------------------------------------------------------
export interface SimState {
  minutes: number;
  playing: boolean;
  speed: 1 | 10 | 60;
  /** Presenter's simulated device location — only ever stored while INSIDE the campus; null = outside. */
  pin: [number, number] | null;
  /** Index of next scenario event to apply. */
  cursor: number;
  /** Tab id that drives the clock. */
  ownerTabId: string | null;
  storyStep: number;
}

export interface DemoData {
  version: number;
  today: ISODate;
  tenant: Tenant;
  license: License;
  grades: Grade[];
  classes: SchoolClass[];
  subjects: Subject[];
  students: Student[];
  teachers: Teacher[];
  principal: User;
  guardians: Guardian[];
  guardianStudents: GuardianStudent[];
  timetable: TimetableSlot[];
  lessonPlans: LessonPlan[];
  assignments: Assignment[];
  submissions: Submission[];
  gradeEntries: GradeEntry[];
  behaviorNotes: BehaviorNote[];
  attendanceHistory: AttendanceDay[];
  attendanceEvents: AttendanceEvent[];
  attendanceOverrides: Record<ID, DayStatus>;
  presence: Record<ID, PresenceLocation>;
  devices: Device[];
  wallets: Wallet[];
  walletTx: WalletTransaction[];
  threads: MessageThread[];
  messages: Message[];
  announcements: Announcement[];
  notifications: AppNotification[];
  auditLog: AuditLog[];
  stars: Record<ID, number>;
  streaks: Record<ID, number>;
  badges: Record<ID, string[]>;
  sim: SimState;
}

export const SEED_VERSION = 4;
export const DAY_START = toMinutes('07:30');
export const DAY_END = toMinutes('13:30');

export function buildSeed(today: ISODate = todayISO()): DemoData {
  const rng = createRng(20261213);
  const tenant = { ...DEFAULT_TENANT };

  // ----- teachers -----
  const teachers: Teacher[] = TEACHERS_BASE.map((t, i) => ({ ...t, tenantId: TENANT_ID, deviceId: `dev-t-${i + 1}` }));

  // ----- students & guardians -----
  const students: Student[] = [];
  const guardians: Guardian[] = [];
  const guardianStudents: GuardianStudent[] = [];
  const girls = rng.shuffle(GIRLS);
  const boys = rng.shuffle(BOYS);
  const fams = rng.shuffle(FAMILIES);
  let gi = 0;
  let bi = 0;
  let fi = 0;
  const pictures = ['🍎', '🚗', '⭐', '🐱', '🌈', '🎈', '🌙', '🐟', '🌻'];
  const classPlan: [ID, string, number][] = [['c-kg2a', 'kg2a', 25], ['c-kg2b', 'kg2b', 20], ['c-kg1a', 'kg1a', 20]];
  let cardNo = 1001;
  for (const [classId, code, count] of classPlan) {
    for (let i = 1; i <= count; i++) {
      const id = `st-${code}-${String(i).padStart(2, '0')}`;
      const isSara = id === FEATURED.studentId;
      const gender: 'f' | 'm' = isSara ? 'f' : rng.chance(0.5) ? 'f' : 'm';
      const first = isSara ? (['سارة', 'Sara'] as [string, string]) : gender === 'f' ? girls[gi++ % girls.length] : boys[bi++ % boys.length];
      const fam = isSara ? (['أحمد', 'Ahmad'] as [string, string]) : fams[fi++ % fams.length];
      const age = classId === 'c-kg1a' ? 4 : 5;
      const dob = toISODate(new Date(parseISODate(today).getFullYear() - age, rng.int(0, 11), rng.int(1, 28)));
      const gId = `gd-${code}-${String(i).padStart(2, '0')}`;
      const avatar = makeAvatar(rng, gender);
      if (isSara) Object.assign(avatar, { skin: '#F1C27D', hair: '#4A2F1B', hairStyle: 4, shirt: '#FF7EB6', bg: '#FFE5EC', accessory: 'bow' });
      students.push({
        id, tenantId: TENANT_ID, name: { ar: `${first[0]} ${fam[0]}`, en: `${first[1]} ${fam[1]}` }, gender, dob, classId, avatar,
        guardianIds: [gId], idCardNo: `ALN-${cardNo++}`, deviceId: `dev-${id}`, hasMedicalNotes: isSara || rng.chance(0.15),
        emergencyContact: `07${rng.int(7, 9)}${rng.int(1000000, 9999999)}`,
        picturePassword: isSara ? ['🍎', '🚗', '⭐'] : rng.shuffle(pictures).slice(0, 3),
      });
      const father = rng.pick(FATHERS);
      const g: Guardian = isSara
        ? { id: gId, tenantId: TENANT_ID, name: { ar: 'ليلى حسن', en: 'Layla Hassan' }, phone: '0795550101', relation: 'mother' }
        : { id: gId, tenantId: TENANT_ID, name: { ar: `${father[0]} ${fam[0]}`, en: `${father[1]} ${fam[1]}` }, phone: `079${rng.int(1000000, 9999999)}`, relation: 'father' };
      guardians.push(g);
      guardianStudents.push({ guardianId: gId, studentId: id, relation: g.relation, consent: { location: true, photos: false, date: addDays(today, -rng.int(60, 100)) } });
    }
  }

  // ----- attendance history (2 school weeks) -----
  const history = previousSchoolDays(today, 10);
  const attendanceHistory: AttendanceDay[] = [];
  const reliability: Record<ID, number> = {};
  for (const s of students) reliability[s.id] = s.id === FEATURED.studentId ? 0.99 : 0.82 + rng.next() * 0.17;
  for (const date of history) {
    for (const s of students) {
      const r = rng.next();
      let status: DayStatus = 'present';
      if (s.id === FEATURED.studentId) status = date === history[3] ? 'late' : 'present';
      else if (r > reliability[s.id] + 0.04) status = 'absent';
      else if (r > reliability[s.id] - 0.03) status = 'late';
      const arrival = status === 'absent' ? null : status === 'late' ? `08:${String(rng.int(5, 25)).padStart(2, '0')}` : `07:${String(rng.int(36, 58)).padStart(2, '0')}`;
      attendanceHistory.push({ studentId: s.id, date, status, arrival });
    }
  }

  // ----- abilities, assignments, submissions, marks -----
  const ability: Record<ID, number> = {};
  for (const s of students) ability[s.id] = s.id === FEATURED.studentId ? 0.82 : 0.3 + rng.next() * 0.65;
  const kg2a = students.filter((s) => s.classId === FEATURED.classId);
  const assignments: Assignment[] = [];
  const submissions: Submission[] = [];
  const gradeEntries: GradeEntry[] = [];
  const teacherFor = (subjectId: ID) => (subjectId === 'math' ? 't-samar' : subjectId === 'english' ? 't-lina' : subjectId === 'science' ? 't-nadine' : subjectId === 'art' ? 't-waad' : 't-rana');
  const starsFor = (a: number, frac: number): GradeEntry['stars'] => {
    const v = Math.round(1 + (a * 0.6 + frac * 0.4) * 4 + (rng.next() - 0.5) * 0.8);
    return Math.min(5, Math.max(1, v)) as GradeEntry['stars'];
  };

  PAST_ASSIGNMENTS.forEach((tpl, idx) => {
    const created = history[Math.min(history.length - 1, 1 + idx * 1.5) | 0];
    const due = history[Math.min(history.length - 1, (2 + idx * 1.5) | 0)];
    const aId = `as-${tpl.key}`;
    assignments.push({ id: aId, tenantId: TENANT_ID, classId: FEATURED.classId, teacherId: teacherFor(tpl.subjectId), subjectId: tpl.subjectId, title: tpl.title, dueDate: due, createdAt: created, items: tpl.items });
    for (const s of kg2a) {
      if (s.id !== FEATURED.studentId && rng.chance(0.08)) continue; // a few never submitted
      const answers: Record<ID, string> = {};
      let correct = 0;
      let total = 0;
      for (const it of tpl.items) {
        if (it.kind === 'draw') { answers[it.id] = 'drawing'; continue; }
        total++;
        const ok = rng.next() < ability[s.id];
        answers[it.id] = ok ? it.answer! : it.options!.find((o) => o !== it.answer)!;
        if (ok) correct++;
      }
      const subAt = isoAt(addDays(due, -1), toMinutes('17:00') + rng.int(0, 180));
      submissions.push({ id: `sb-${tpl.key}-${s.id}`, assignmentId: aId, studentId: s.id, answers, submittedAt: subAt, status: 'graded', autoScore: total ? { correct, total } : undefined });
      const stars = starsFor(ability[s.id], total ? correct / total : ability[s.id]);
      gradeEntries.push({
        id: `ge-${tpl.key}-${s.id}`, studentId: s.id, subjectId: tpl.subjectId, assignmentId: aId, stars,
        feedback: stars >= 5 ? FEEDBACK[0] : stars === 4 ? FEEDBACK[1] : stars === 3 ? FEEDBACK[2] : FEEDBACK[3],
        date: due, publishedAt: isoAt(due, toMinutes('14:30')),
      });
    }
  });
  // participation marks for subjects without assignments (gives every subject data)
  for (const s of students) {
    for (const subj of GRADED_SUBJECTS) {
      const n = s.classId === FEATURED.classId ? (subj === 'art' ? 2 : 1) : 3;
      for (let k = 0; k < n; k++) {
        const date = history[rng.int(0, history.length - 1)];
        gradeEntries.push({ id: `ge-p-${subj}-${k}-${s.id}`, studentId: s.id, subjectId: subj, assignmentId: null, stars: starsFor(ability[s.id], ability[s.id]), feedback: null, date, publishedAt: isoAt(date, toMinutes('14:00')) });
      }
    }
  }
  CURRENT_ASSIGNMENTS.forEach((tpl, idx) => {
    const aId = `as-${tpl.key}`;
    assignments.push({ id: aId, tenantId: TENANT_ID, classId: FEATURED.classId, teacherId: teacherFor(tpl.subjectId), subjectId: tpl.subjectId, title: tpl.title, dueDate: nextSchoolDay(today, idx + 1), createdAt: history[history.length - 1], items: tpl.items });
    const submitters = kg2a.filter((s) => s.id !== FEATURED.studentId && s.id !== FEATURED.absentTodayId).slice(idx === 0 ? 1 : 6, idx === 0 ? 7 : 9);
    for (const s of submitters) {
      const answers: Record<ID, string> = {};
      let correct = 0;
      let total = 0;
      for (const it of tpl.items) {
        if (it.kind === 'draw') { answers[it.id] = 'drawing'; continue; }
        total++;
        const ok = rng.next() < ability[s.id];
        answers[it.id] = ok ? it.answer! : it.options!.find((o) => o !== it.answer)!;
        if (ok) correct++;
      }
      submissions.push({ id: `sb-${tpl.key}-${s.id}`, assignmentId: aId, studentId: s.id, answers, submittedAt: isoAt(history[history.length - 1], toMinutes('16:00') + rng.int(0, 240)), status: 'submitted', autoScore: { correct, total } });
    }
  });

  // ----- lesson plans -----
  const weekStart = (() => { let d = today; while (parseISODate(d).getDay() !== 0) d = addDays(d, -1); return d; })();
  const week = [0, 1, 2, 3, 4].map((n) => addDays(weekStart, n)).filter(isSchoolDay);
  const lessonPlans: LessonPlan[] = [];
  const arabicTopics: { title: L10n; page: number }[] = [
    { title: { ar: 'حرف الألف أ — أرنب', en: 'Letter Alif (أ) — Rabbit' }, page: 1 },
    { title: { ar: 'حرف الباء ب — بطة', en: 'Letter Baa (ب) — Duck' }, page: 2 },
    { title: { ar: 'حرف التاء ت — تفاحة', en: 'Letter Taa (ت) — Apple' }, page: 3 },
    { title: { ar: 'حرف الثاء ث — ثعلب', en: 'Letter Thaa (ث) — Fox' }, page: 4 },
    { title: { ar: 'حرف الجيم ج — جمل', en: 'Letter Jeem (ج) — Camel' }, page: 5 },
  ];
  week.forEach((date, i) => {
    const topic = arabicTopics[i % arabicTopics.length];
    const status: LessonPlan['status'] = date < today ? 'approved' : date === today ? 'approved' : i === week.indexOf(today) + 1 ? 'draft' : 'draft';
    if (date > today && i > week.indexOf(today) + 1) return; // later days not planned yet
    lessonPlans.push({
      id: `lp-rana-${date}`, tenantId: TENANT_ID, teacherId: 't-rana', classId: FEATURED.classId, date, period: 1, subjectId: 'arabic', title: topic.title,
      objectives: [
        { ar: 'يتعرّف الطفل على شكل الحرف ونطقه', en: 'Recognise the shape and sound of the letter' },
        { ar: 'يذكر ثلاث كلمات تبدأ بالحرف', en: 'Name three words starting with the letter' },
        { ar: 'يكتب الحرف بالإصبع على الشاشة', en: 'Trace the letter with a finger on the tablet' },
      ],
      bookRef: { bookId: 'book-letters', page: topic.page },
      resources: [{ ar: 'كتاب «حروفي الجميلة» على الجهاز اللوحي', en: '"My Beautiful Letters" book on the tablet' }, { ar: 'بطاقات صور', en: 'Picture cards' }],
      assessment: { ar: 'تمرين السحب والإفلات + ملاحظة المعلمة', en: 'Drag-and-drop exercise + teacher observation' },
      status, aiDrafted: false, comments: status === 'approved' ? [{ by: 'principal', name: PRINCIPAL.name, text: 'ممتاز، معتمد ✔', at: isoAt(addDays(date, -1), toMinutes('13:40')) }] : [],
      submittedAt: status === 'approved' ? isoAt(addDays(date, -2), toMinutes('15:00')) : undefined,
      decidedAt: status === 'approved' ? isoAt(addDays(date, -1), toMinutes('13:40')) : undefined,
    });
  });
  const otherPlans: [ID, ID, ID, L10n, LessonPlan['status'], number][] = [
    ['t-samar', 'c-kg2a', 'math', { ar: 'العدد 6 — عدّ وتلوين', en: 'Number 6 — count and colour' }, 'submitted', 2],
    ['t-lina', 'c-kg2a', 'english', { ar: 'Fruits — أسماء الفواكه', en: 'Fruits vocabulary' }, 'submitted', 3],
    ['t-hiba', 'c-kg2b', 'arabic', { ar: 'حرف التاء ت — تفاحة', en: 'Letter Taa (ت) — Apple' }, 'submitted', 1],
    ['t-nadine', 'c-kg2a', 'science', { ar: 'النباتات: كيف تنمو البذرة؟', en: 'Plants: how does a seed grow?' }, 'approved', 5],
    ['t-dina', 'c-kg1a', 'arabic', { ar: 'الألوان والأشكال', en: 'Colours and shapes' }, 'approved', 1],
    ['t-waad', 'c-kg2a', 'art', { ar: 'رسم عائلتي', en: 'Drawing my family' }, 'returned', 6],
    ['t-samar', 'c-kg2b', 'math', { ar: 'المقارنة: أكبر وأصغر', en: 'Comparing: bigger and smaller' }, 'submitted', 2],
  ];
  otherPlans.forEach(([teacherId, classId, subjectId, title, status, period], i) => {
    lessonPlans.push({
      id: `lp-${teacherId}-${i}`, tenantId: TENANT_ID, teacherId, classId, date: today, period, subjectId, title,
      objectives: [{ ar: 'هدف تعلّم رئيسي للحصة', en: 'Main learning objective for the period' }, { ar: 'نشاط تفاعلي على الجهاز اللوحي', en: 'Interactive tablet activity' }],
      bookRef: subjectId === 'math' ? { bookId: 'book-numbers', page: 2 } : null,
      resources: [{ ar: 'بطاقات ووسائل حسية', en: 'Cards and hands-on materials' }],
      assessment: { ar: 'ملاحظة مباشرة + نجوم', en: 'Direct observation + stars' },
      status, aiDrafted: i === 1, submittedAt: isoAt(addDays(today, -1), toMinutes('14:00') + i * 17),
      comments: status === 'returned' ? [{ by: 'principal', name: PRINCIPAL.name, text: 'يرجى إضافة طريقة التقييم وربطها بالكتاب', at: isoAt(addDays(today, -1), toMinutes('15:10')) }] : [],
      decidedAt: status === 'approved' || status === 'returned' ? isoAt(addDays(today, -1), toMinutes('15:10')) : undefined,
    });
  });

  // ----- devices -----
  const devices: Device[] = [];
  for (const s of students) {
    const r = rng.next();
    devices.push({ id: s.deviceId, serial: `DS-TAB-${s.idCardNo.slice(4)}`, assignedTo: s.id, mdmStatus: r < 0.86 ? 'online' : r < 0.95 ? 'charging' : 'offline', battery: rng.int(35, 100), lastSeen: isoAt(today, toMinutes('07:20')) });
  }
  teachers.forEach((t, i) => devices.push({ id: t.deviceId, serial: `DS-TCH-${100 + i}`, assignedTo: t.id, mdmStatus: 'online', battery: rng.int(60, 100), lastSeen: isoAt(today, toMinutes('07:20')) }));
  const saraDev = devices.find((d) => d.assignedTo === FEATURED.studentId)!;
  saraDev.mdmStatus = 'online';
  saraDev.battery = 92;

  // ----- wallets -----
  const wallets: Wallet[] = students.map((s) => ({
    id: `w-${s.id}`, studentId: s.id, balance: s.id === FEATURED.studentId ? 5.25 : Math.round(rng.int(800, 9000)) / 1000, dailyLimit: 1.5, blockedItems: s.id === FEATURED.studentId ? ['sweets', 'soda'] : [],
  }));
  const txItems: [L10n, string, number][] = [
    [{ ar: 'عصير برتقال', en: 'Orange juice' }, '🧃', 0.35], [{ ar: 'ساندويش جبنة', en: 'Cheese sandwich' }, '🥪', 0.5],
    [{ ar: 'تفاحة', en: 'Apple' }, '🍎', 0.2], [{ ar: 'حليب بالشوكولاتة', en: 'Chocolate milk' }, '🥛', 0.3],
    [{ ar: 'كعكة صغيرة', en: 'Muffin' }, '🧁', 0.4], [{ ar: 'موزة', en: 'Banana' }, '🍌', 0.15], [{ ar: 'ماء', en: 'Water' }, '💧', 0.1],
  ];
  const walletTx: WalletTransaction[] = [];
  const saraWallet = `w-${FEATURED.studentId}`;
  walletTx.push({ id: 'tx-top-1', walletId: saraWallet, kind: 'topup', item: { ar: 'شحن من ولي الأمر', en: 'Parent top-up' }, emoji: '💳', amount: 5, at: isoAt(history[1], toMinutes('19:20')) });
  for (let k = 0; k < 9; k++) {
    const [name, emoji, price] = txItems[k % txItems.length];
    const date = history[history.length - 1 - Math.floor(k / 2)];
    walletTx.push({ id: `tx-${k}`, walletId: saraWallet, kind: 'purchase', item: name, emoji, amount: -price, at: isoAt(date, toMinutes('10:05') + k * 3) });
  }
  walletTx.sort((a, b) => b.at.localeCompare(a.at));

  // ----- messages -----
  const threads: MessageThread[] = [];
  const messages: Message[] = [];
  const featuredThreadStudents = [FEATURED.studentId, 'st-kg2a-02', 'st-kg2a-05', FEATURED.absentTodayId];
  featuredThreadStudents.forEach((sid, i) => {
    const st = students.find((s) => s.id === sid)!;
    threads.push({ id: `th-${i + 1}`, teacherId: 't-rana', guardianId: st.guardianIds[0], studentId: sid });
  });
  const yd = history[history.length - 1];
  messages.push(
    { id: 'm-1', threadId: 'th-1', from: 'teacher', text: 'مساء الخير، سارة شاركت اليوم بنشاط في قراءة القصة 🌟', at: isoAt(yd, toMinutes('13:50')) },
    { id: 'm-2', threadId: 'th-1', from: 'parent', text: 'شكراً أستاذة رنا! هي تحب القصص كثيراً 😊', at: isoAt(yd, toMinutes('18:12')) },
    { id: 'm-3', threadId: 'th-1', from: 'teacher', text: 'تذكير: غداً نشاط الفواكه، يرجى إرسال فاكهة صغيرة 🍎', at: isoAt(yd, toMinutes('18:30')) },
    { id: 'm-4', threadId: 'th-2', from: 'parent', text: 'هل يمكن أن ترسلي لي واجب حرف السين مرة أخرى؟', at: isoAt(yd, toMinutes('17:05')) },
    { id: 'm-5', threadId: 'th-3', from: 'teacher', text: 'تحسّن رائع في العدّ هذا الأسبوع 👏', at: isoAt(history[history.length - 2], toMinutes('13:30')) },
    { id: 'm-6', threadId: 'th-4', from: 'parent', text: 'صباح الخير، ابني مريض اليوم ولن يحضر. شكراً لكم.', at: isoAt(today, toMinutes('07:05')) },
  );

  // ----- announcements & notifications -----
  const announcements: Announcement[] = [
    { id: 'an-1', tenantId: TENANT_ID, title: { ar: 'يوم الصحة — أحضروا فاكهة 🍎', en: 'Health Day — bring a fruit 🍎' }, body: { ar: 'يوم الخميس نحتفل بيوم الصحة. يرجى إرسال فاكهة صغيرة مع طفلكم.', en: 'On Thursday we celebrate Health Day. Please send a small fruit with your child.' }, scope: { kind: 'grade', gradeId: 'g-kg2' }, at: isoAt(yd, toMinutes('12:00')), author: PRINCIPAL.name },
    { id: 'an-2', tenantId: TENANT_ID, title: { ar: 'رحلة إلى حديقة الحيوان 🦒', en: 'Trip to the zoo 🦒' }, body: { ar: 'رحلة مدرسية الأسبوع القادم. الموافقة إلكترونية من التطبيق — بدون ورق!', en: 'School trip next week. Consent is digital in the app — no paper!' }, scope: { kind: 'school' }, at: isoAt(history[history.length - 3], toMinutes('11:00')), author: PRINCIPAL.name },
  ];
  const notifications: AppNotification[] = [
    { id: 'n-1', role: 'parent', recipientId: FEATURED.guardianId, kind: 'mark', title: { ar: 'علامة جديدة', en: 'New mark' }, body: { ar: 'سارة حصلت على ⭐⭐⭐⭐⭐ في «الجمع البسيط»', en: 'Sara got ⭐⭐⭐⭐⭐ in "Simple addition"' }, at: isoAt(yd, toMinutes('14:30')), read: true, link: '/parent/marks' },
    { id: 'n-2', role: 'parent', recipientId: null, kind: 'announcement', title: announcements[0].title, body: announcements[0].body, at: announcements[0].at, read: false, link: '/parent/home' },
    { id: 'n-3', role: 'teacher', recipientId: 't-rana', kind: 'homework', title: { ar: 'تسليمات جديدة', en: 'New submissions' }, body: { ar: '6 واجبات بانتظار التصحيح', en: '6 submissions waiting for grading' }, at: isoAt(yd, toMinutes('20:00')), read: false, link: '/teacher/grading' },
    { id: 'n-4', role: 'principal', recipientId: null, kind: 'plan', title: { ar: 'خطط دروس بانتظار الاعتماد', en: 'Lesson plans awaiting approval' }, body: { ar: '4 خطط جديدة مرسلة للاعتماد', en: '4 new plans submitted for approval' }, at: isoAt(yd, toMinutes('15:00')), read: false, link: '/principal/approvals' },
  ];

  // ----- behaviour notes -----
  const behaviorNotes: BehaviorNote[] = [];
  const posNotes: L10n[] = [{ ar: 'ساعد صديقه في ترتيب الصف', en: 'Helped a friend tidy the classroom' }, { ar: 'شارك بحماس في القصة', en: 'Joined the story time with enthusiasm' }, { ar: 'أنهى التمرين بتركيز', en: 'Finished the exercise with focus' }];
  const attNotes: L10n[] = [{ ar: 'يحتاج تذكيراً بانتظار الدور', en: 'Needs reminders to wait for their turn' }, { ar: 'تعب قليلاً بعد الاستراحة', en: 'A little tired after break' }];
  kg2a.slice(0, 12).forEach((s, i) => {
    const pos = i % 4 !== 3;
    behaviorNotes.push({ id: `bn-${i}`, studentId: s.id, teacherId: 't-rana', kind: pos ? 'positive' : 'attention', text: pos ? posNotes[i % posNotes.length] : attNotes[i % attNotes.length], at: isoAt(history[history.length - 1 - (i % 4)], toMinutes('11:00') + i * 7) });
  });

  // ----- audit log -----
  const auditLog: AuditLog[] = [
    { id: 'al-1', at: isoAt(yd, toMinutes('13:40')), actor: PRINCIPAL.name, role: 'principal', action: 'approve_plan', target: { ar: 'خطة درس — حرف التاء', en: 'Lesson plan — letter Taa' } },
    { id: 'al-2', at: isoAt(yd, toMinutes('12:00')), actor: PRINCIPAL.name, role: 'principal', action: 'announcement', target: { ar: 'يوم الصحة — KG2', en: 'Health Day — KG2' } },
    { id: 'al-3', at: isoAt(yd, toMinutes('10:12')), actor: { ar: 'أ. رنا الخطيب', en: 'Ms. Rana Al-Khatib' }, role: 'teacher', action: 'view_profile', target: { ar: 'ملف الطالب — يوسف', en: 'Student profile — Yousef' } },
    { id: 'al-4', at: isoAt(yd, toMinutes('07:49')), actor: { ar: 'نظام الحضور', en: 'Attendance system' }, role: 'system', action: 'check_in_rejected', target: { ar: 'جهاز DS-TAB-1019 — خارج النطاق', en: 'Device DS-TAB-1019 — outside geofence' } },
    { id: 'al-5', at: isoAt(history[history.length - 2], toMinutes('14:20')), actor: PRINCIPAL.name, role: 'principal', action: 'export_report', target: { ar: 'تقرير الحضور الأسبوعي', en: 'Weekly attendance report' } },
    { id: 'al-6', at: isoAt(history[history.length - 2], toMinutes('09:02')), actor: { ar: 'أ. رنا الخطيب', en: 'Ms. Rana Al-Khatib' }, role: 'teacher', action: 'attendance_override', target: { ar: 'حضور يدوي — زيد', en: 'Manual attendance — Zaid' } },
    { id: 'al-7', at: isoAt(history[history.length - 3], toMinutes('11:30')), actor: PRINCIPAL.name, role: 'principal', action: 'view_medical', target: { ar: 'ملاحظات طبية (مقيدة) — طالب KG1-A', en: 'Medical notes (restricted) — KG1-A student' } },
  ];

  // ----- rewards -----
  const stars: Record<ID, number> = {};
  const streaks: Record<ID, number> = {};
  const badges: Record<ID, string[]> = {};
  for (const s of students) {
    stars[s.id] = s.id === FEATURED.studentId ? 37 : rng.int(12, 40);
    streaks[s.id] = s.id === FEATURED.studentId ? 6 : rng.int(0, 8);
    badges[s.id] = s.id === FEATURED.studentId ? ['reader', 'math', 'early', 'helper'] : rng.shuffle(['reader', 'math', 'early', 'helper', 'artist', 'explorer']).slice(0, rng.int(1, 4));
  }

  const presence: Record<ID, PresenceLocation> = {};
  for (const s of students) presence[s.id] = 'not_arrived';

  return {
    version: SEED_VERSION,
    today,
    tenant,
    license: { tenantId: TENANT_ID, plan: 'standard', seats: 150, validUntil: addDays(today, 240), yearlyFeeJod: 4500 },
    grades: GRADES,
    classes: CLASSES,
    subjects: SUBJECTS,
    students,
    teachers,
    principal: PRINCIPAL,
    guardians,
    guardianStudents,
    timetable: buildTimetable(),
    lessonPlans,
    assignments,
    submissions,
    gradeEntries,
    behaviorNotes,
    attendanceHistory,
    attendanceEvents: [],
    attendanceOverrides: {},
    presence,
    devices,
    wallets,
    walletTx,
    threads,
    messages,
    announcements,
    notifications,
    auditLog,
    stars,
    streaks,
    badges,
    sim: { minutes: DAY_START, playing: false, speed: 10, pin: DEFAULT_PIN, cursor: 0, ownerTabId: null, storyStep: 0 },
  };
}
