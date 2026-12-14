import type { L10n } from '@/types';

/** One coordinate system shared by the live-campus map, the geofence and the location simulator. */
export const MAP_W = 1000;
export const MAP_H = 640;

export type ZoneKind = 'classroom' | 'playground' | 'canteen' | 'teachers' | 'corridor' | 'gate' | 'garden';
export interface Zone {
  id: string;
  kind: ZoneKind;
  name: L10n;
  x: number;
  y: number;
  w: number;
  h: number;
  emoji: string;
  capacity?: number;
}

export const ZONES: Zone[] = [
  { id: 'room-1', kind: 'classroom', name: { ar: 'صف KG1-A', en: 'KG1-A Room' }, x: 70, y: 70, w: 180, h: 150, emoji: '🧸', capacity: 25 },
  { id: 'room-2', kind: 'classroom', name: { ar: 'صف KG2-A', en: 'KG2-A Room' }, x: 260, y: 70, w: 180, h: 150, emoji: '📚', capacity: 25 },
  { id: 'room-3', kind: 'classroom', name: { ar: 'صف KG2-B', en: 'KG2-B Room' }, x: 450, y: 70, w: 180, h: 150, emoji: '✏️', capacity: 25 },
  { id: 'teachers', kind: 'teachers', name: { ar: 'غرفة المعلمين', en: 'Teachers Room' }, x: 640, y: 70, w: 130, h: 150, emoji: '☕' },
  { id: 'canteen', kind: 'canteen', name: { ar: 'المقصف', en: 'Canteen' }, x: 780, y: 70, w: 150, h: 150, emoji: '🍎', capacity: 60 },
  { id: 'corridor', kind: 'corridor', name: { ar: 'الممر', en: 'Corridor' }, x: 70, y: 230, w: 860, h: 50, emoji: '🚶' },
  { id: 'room-4', kind: 'classroom', name: { ar: 'غرفة الفن', en: 'Art Room' }, x: 70, y: 290, w: 180, h: 140, emoji: '🎨', capacity: 25 },
  { id: 'room-5', kind: 'classroom', name: { ar: 'مختبر الاكتشاف', en: 'Discovery Lab' }, x: 260, y: 290, w: 180, h: 140, emoji: '🔬', capacity: 25 },
  { id: 'room-6', kind: 'classroom', name: { ar: 'المكتبة والموسيقى', en: 'Library & Music' }, x: 450, y: 290, w: 180, h: 140, emoji: '🎵', capacity: 25 },
  { id: 'playground', kind: 'playground', name: { ar: 'الساحة', en: 'Playground' }, x: 640, y: 290, w: 290, h: 260, emoji: '⚽', capacity: 120 },
  { id: 'garden', kind: 'garden', name: { ar: 'الحديقة', en: 'Garden' }, x: 70, y: 440, w: 360, h: 110, emoji: '🌳' },
  { id: 'gate', kind: 'gate', name: { ar: 'البوابة الرئيسية', en: 'Main Gate' }, x: 450, y: 520, w: 180, h: 70, emoji: '🚪' },
];

export const zoneById = (id: string) => ZONES.find((z) => z.id === id);

/** Campus geofence polygon (same coordinates as the floor plan). */
export const CAMPUS_POLYGON: [number, number][] = [
  [40, 40], [960, 40], [960, 580], [650, 580], [650, 610], [430, 610], [430, 580], [40, 580],
];

/** Default presenter pin: inside the gate. */
export const DEFAULT_PIN: [number, number] = [540, 555];
