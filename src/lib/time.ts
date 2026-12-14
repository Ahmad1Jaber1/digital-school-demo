import type { ISODate, SimMinutes } from '@/types';

export const pad = (n: number) => String(n).padStart(2, '0');

/** Local-date ISO string (YYYY-MM-DD), not UTC. */
export function toISODate(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function todayISO(): ISODate {
  return toISODate(new Date());
}
export function parseISODate(s: ISODate): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(s: ISODate, n: number): ISODate {
  const d = parseISODate(s);
  d.setDate(d.getDate() + n);
  return toISODate(d);
}
/** Jordan/Iraq school week: Sunday–Thursday. */
export function isSchoolDay(s: ISODate): boolean {
  const day = parseISODate(s).getDay();
  return day !== 5 && day !== 6;
}
/** Previous `count` school days before `from` (exclusive), oldest first. */
export function previousSchoolDays(from: ISODate, count: number): ISODate[] {
  const out: ISODate[] = [];
  let cur = from;
  while (out.length < count) {
    cur = addDays(cur, -1);
    if (isSchoolDay(cur)) out.unshift(cur);
  }
  return out;
}
export function nextSchoolDay(from: ISODate, n = 1): ISODate {
  let cur = from;
  let k = 0;
  while (k < n) {
    cur = addDays(cur, 1);
    if (isSchoolDay(cur)) k++;
  }
  return cur;
}

export function hm(min: SimMinutes): string {
  const m = Math.max(0, Math.floor(min));
  return `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
}
export function toMinutes(hhmm: string): SimMinutes {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}
/** ISO timestamp for a sim-minute on a given date. */
export function isoAt(date: ISODate, min: SimMinutes): string {
  const d = parseISODate(date);
  d.setHours(0, 0, 0, 0);
  d.setMinutes(Math.floor(min));
  return d.toISOString();
}
