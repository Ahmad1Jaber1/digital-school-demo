import type { AssignmentItem, L10n, Lesson } from '@/types';

/** The one interactive lesson, with three exercise types (DEMO_SPEC §2). */
export const LESSON: Lesson = {
  id: 'lesson-letters-1',
  title: { ar: 'درس الحروف: ب ت س', en: 'Letters lesson: ب ت س' },
  subjectId: 'arabic',
  bookId: 'book-letters',
  blocks: [
    { id: 'b1', kind: 'drag_letter', title: { ar: 'اسحب الحرف إلى صورته', en: 'Drag the letter to its picture' } },
    { id: 'b2', kind: 'match_pairs', title: { ar: 'طابق العدد مع المجموعة', en: 'Match the number to the group' } },
    { id: 'b3', kind: 'mcq_picture', title: { ar: 'اختر الصورة الصحيحة', en: 'Choose the right picture' } },
  ],
};

export interface DragTarget { id: string; letter: string; emoji: string; word: L10n }
export const DRAG_TARGETS: DragTarget[] = [
  { id: 'duck', letter: 'ب', emoji: '🦆', word: { ar: 'بطّة', en: 'duck' } },
  { id: 'apple', letter: 'ت', emoji: '🍎', word: { ar: 'تفّاحة', en: 'apple' } },
  { id: 'fish', letter: 'س', emoji: '🐟', word: { ar: 'سمكة', en: 'fish' } },
];

export interface MatchPair { id: string; n: number; emoji: string }
export const MATCH_PAIRS: MatchPair[] = [
  { id: 'm1', n: 1, emoji: '🍎' },
  { id: 'm2', n: 2, emoji: '⭐' },
  { id: 'm3', n: 3, emoji: '🐟' },
  { id: 'm4', n: 4, emoji: '🎈' },
];

export interface McqQuestion { id: string; prompt: L10n; speak: string; options: { emoji: string; correct: boolean }[] }
export const MCQ: McqQuestion[] = [
  { id: 'q1', prompt: { ar: 'أين القطّة؟', en: 'Where is the cat?' }, speak: 'أين القطّة؟', options: [{ emoji: '🐶', correct: false }, { emoji: '🐱', correct: true }, { emoji: '🐰', correct: false }] },
  { id: 'q2', prompt: { ar: 'أيّ صورة تبدأ بحرف ت؟', en: 'Which picture starts with ت?' }, speak: 'أيّ صورة تبدأ بحرف التاء؟', options: [{ emoji: '🍌', correct: false }, { emoji: '🚗', correct: false }, { emoji: '🍎', correct: true }] },
  { id: 'q3', prompt: { ar: 'أين الشمس؟', en: 'Where is the sun?' }, speak: 'أين الشمس؟', options: [{ emoji: '☀️', correct: true }, { emoji: '🌙', correct: false }, { emoji: '⭐', correct: false }] },
];

export interface BadgeDef { id: string; emoji: string; name: L10n; color: string }
export const BADGES: BadgeDef[] = [
  { id: 'reader', emoji: '📚', name: { ar: 'قارئ نشيط', en: 'Busy reader' }, color: '#4CC9F0' },
  { id: 'math', emoji: '🔢', name: { ar: 'بطل الأرقام', en: 'Number hero' }, color: '#8BD346' },
  { id: 'early', emoji: '⏰', name: { ar: 'المبكّر', en: 'Early bird' }, color: '#FFC93C' },
  { id: 'helper', emoji: '🤝', name: { ar: 'المساعد', en: 'Helper' }, color: '#FF8A5B' },
  { id: 'artist', emoji: '🎨', name: { ar: 'الفنان', en: 'Artist' }, color: '#FF7EB6' },
  { id: 'explorer', emoji: '🔭', name: { ar: 'المستكشف', en: 'Explorer' }, color: '#9B6DFF' },
  { id: 'lesson', emoji: '🧩', name: { ar: 'أنهى درساً', en: 'Lesson finished' }, color: '#1E8FA5' },
  { id: 'star50', emoji: '🌟', name: { ar: '50 نجمة', en: '50 stars' }, color: '#DA9A2B' },
];

/** Question bank the teacher's assignment builder picks from. */
export const ITEM_BANK: (AssignmentItem & { subjectId: string })[] = [
  { id: 'bank-1', subjectId: 'arabic', kind: 'mcq', prompt: { ar: 'أيّ صورة تبدأ بحرف ب؟', en: 'Which picture starts with ب?' }, options: ['🦆', '🐟', '🍎'], answer: '🦆' },
  { id: 'bank-2', subjectId: 'arabic', kind: 'mcq', prompt: { ar: 'أيّ صورة تبدأ بحرف ت؟', en: 'Which picture starts with ت?' }, options: ['🚗', '🍎', '🐱'], answer: '🍎' },
  { id: 'bank-3', subjectId: 'arabic', kind: 'mcq', prompt: { ar: 'أيّ صورة تبدأ بحرف ج؟', en: 'Which picture starts with ج?' }, options: ['🐫', '🦊', '🐰'], answer: '🐫' },
  { id: 'bank-4', subjectId: 'arabic', kind: 'draw', prompt: { ar: 'ارسم حرف ب', en: 'Draw the letter ب' } },
  { id: 'bank-5', subjectId: 'math', kind: 'count', prompt: { ar: 'كم بالوناً؟', en: 'How many balloons?' }, art: '🎈🎈🎈', options: ['2', '3', '4'], answer: '3' },
  { id: 'bank-6', subjectId: 'math', kind: 'count', prompt: { ar: '2 + 3 = ؟', en: '2 + 3 = ?' }, art: '🍎🍎 + 🍎🍎🍎', options: ['4', '5', '6'], answer: '5' },
  { id: 'bank-7', subjectId: 'math', kind: 'count', prompt: { ar: 'كم سمكة؟', en: 'How many fish?' }, art: '🐟🐟🐟🐟', options: ['4', '3', '5'], answer: '4' },
  { id: 'bank-8', subjectId: 'science', kind: 'mcq', prompt: { ar: 'من يطير؟', en: 'Which one flies?' }, options: ['🐦', '🐟', '🐢'], answer: '🐦' },
];
