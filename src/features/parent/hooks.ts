import type { PresenceLocation } from '@/types';
import { zoneById } from '@/data/floorplan';
import { useDemo } from '@/store/demoStore';
import { useGuardian } from './ParentLayout';

/** The guardian's child (first linked student). */
export function useChild() {
  const guardian = useGuardian();
  return useDemo((s) => s.students.find((x) => x.guardianIds.includes(guardian.id)) ?? s.students[0]);
}

/**
 * Parents see a simplified status only — never a moving dot (spec §4.8).
 * Exactly one of these five values is ever shown.
 */
export type ParentStatus = 'on_way' | 'in_class' | 'playground' | 'canteen' | 'left';
export const STATUS_META: Record<ParentStatus, { emoji: string; cls: string }> = {
  on_way: { emoji: '🚌', cls: 'bg-white/10 text-white ring-white/25' },
  in_class: { emoji: '📚', cls: 'bg-gold-100 text-gold-700 ring-gold-500/30' },
  playground: { emoji: '⚽', cls: 'bg-success-soft text-[#1C7F55] ring-success/30' },
  canteen: { emoji: '🍎', cls: 'bg-[#FFEFF3] text-[#B8335E] ring-[#F3B5C5]' },
  left: { emoji: '🏠', cls: 'bg-teal-50 text-teal-700 ring-teal-600/30' },
};

export function parentStatus(p: PresenceLocation | undefined): ParentStatus {
  if (!p || p === 'not_arrived') return 'on_way';
  if (p === 'left') return 'left';
  const kind = zoneById(p)?.kind;
  if (kind === 'playground' || kind === 'garden') return 'playground';
  if (kind === 'canteen') return 'canteen';
  return 'in_class'; // classrooms, gate, corridor — "at school, with the class"
}
