import type { Book } from '@/types';

/**
 * Two sample books (DEMO_SPEC §3). Arabic text is what is read aloud (Web Speech `ar-SA`);
 * English is shown as a small translation line in EN mode.
 */
export const BOOKS: Book[] = [
  {
    id: 'book-letters',
    title: { ar: 'حروفي الجميلة', en: 'My Beautiful Letters' },
    subjectId: 'arabic',
    cover: { bg: 'linear-gradient(135deg,#FF7EB6,#FFC93C)', emoji: '🔤', accent: '#FF4F8B' },
    pages: [
      { n: 1, kind: 'letter', letter: 'أ', art: '🐰', bg: '#FFE5EC', text: { ar: 'أ أرنب. الأرنبُ يقفزُ في الحديقة.', en: 'A for Arnab (rabbit). The rabbit jumps in the garden.' } },
      { n: 2, kind: 'letter', letter: 'ب', art: '🦆', bg: '#E0F4FF', text: { ar: 'ب بطّة. البطّةُ تسبحُ في الماء.', en: 'B for Batta (duck). The duck swims in the water.' } },
      { n: 3, kind: 'letter', letter: 'ت', art: '🍎', bg: '#FFE8DC', text: { ar: 'ت تفّاحة. التفّاحةُ حمراءُ ولذيذة.', en: 'T for Tuffaha (apple). The apple is red and tasty.' } },
      { n: 4, kind: 'letter', letter: 'ث', art: '🦊', bg: '#FFF4CC', text: { ar: 'ث ثعلب. الثعلبُ ذكيٌّ وسريع.', en: "Th for Tha'lab (fox). The fox is clever and fast." } },
      { n: 5, kind: 'letter', letter: 'ج', art: '🐫', bg: '#F3E9DA', text: { ar: 'ج جمل. الجملُ يمشي في الصحراء.', en: 'J for Jamal (camel). The camel walks in the desert.' } },
      { n: 6, kind: 'letter', letter: 'ح', art: '🐴', bg: '#EAF7D9', text: { ar: 'ح حصان. الحصانُ يركضُ في المزرعة.', en: 'H for Hisan (horse). The horse runs on the farm.' } },
      { n: 7, kind: 'letter', letter: 'خ', art: '🐑', bg: '#EFE6FF', text: { ar: 'خ خروف. الخروفُ أبيضُ وناعم.', en: 'Kh for Kharoof (sheep). The sheep is white and soft.' } },
      { n: 8, kind: 'story', art: '🌟📚😊', bg: '#FBF0DC', text: { ar: 'أنا أحبُّ حروفي. أقرأُ كلَّ يوم!', en: 'I love my letters. I read every day!' } },
    ],
  },
  {
    id: 'book-numbers',
    title: { ar: 'أرقامي', en: 'My Numbers' },
    subjectId: 'math',
    cover: { bg: 'linear-gradient(135deg,#4CC9F0,#8BD346)', emoji: '🔢', accent: '#1E8FA5' },
    pages: [
      { n: 1, kind: 'count', count: 1, art: '☀️', bg: '#FFF4CC', text: { ar: 'واحد. شمسٌ واحدة.', en: 'One. One sun.' } },
      { n: 2, kind: 'count', count: 2, art: '🐱', bg: '#FFE5EC', text: { ar: 'اثنان. قطّتان.', en: 'Two. Two cats.' } },
      { n: 3, kind: 'count', count: 3, art: '🎈', bg: '#E0F4FF', text: { ar: 'ثلاثة. ثلاثةُ بالونات.', en: 'Three. Three balloons.' } },
      { n: 4, kind: 'count', count: 4, art: '🐟', bg: '#DDF3F6', text: { ar: 'أربعة. أربعُ سمكات.', en: 'Four. Four fish.' } },
      { n: 5, kind: 'count', count: 5, art: '⭐', bg: '#EFE6FF', text: { ar: 'خمسة. خمسُ نجوم.', en: 'Five. Five stars.' } },
      { n: 6, kind: 'add', add: [2, 3], art: '🍎', bg: '#EAF7D9', text: { ar: 'اثنان وثلاثة يساوي خمسة.', en: 'Two plus three equals five.' } },
    ],
  },
];

export const bookById = (id: string) => BOOKS.find((b) => b.id === id);
