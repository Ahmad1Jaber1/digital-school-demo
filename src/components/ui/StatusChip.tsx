import { useTranslation } from 'react-i18next';
import type { LessonPlanStatus } from '@/types';
import type { TodayStatus } from '@/lib/attendance';
import { Chip } from './misc';

const ATT: Record<TodayStatus, 'success' | 'warning' | 'danger' | 'neutral'> = { present: 'success', late: 'warning', absent: 'danger', pending: 'neutral' };
const PLAN: Record<LessonPlanStatus | 'missing', 'neutral' | 'info' | 'success' | 'danger' | 'warning'> = { draft: 'neutral', submitted: 'info', approved: 'success', returned: 'warning', missing: 'danger' };

export function AttendanceChip({ status, className = '' }: { status: TodayStatus; className?: string }) {
  const { t } = useTranslation();
  return <Chip tone={ATT[status]} className={className}>{t(`status.${status}`)}</Chip>;
}

export function PlanStatusChip({ status }: { status: LessonPlanStatus | 'missing' }) {
  const { t } = useTranslation();
  return <Chip tone={PLAN[status]}>{t(`status.${status}`)}</Chip>;
}
