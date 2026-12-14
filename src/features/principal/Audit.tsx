import { Download, Search, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AuditLog } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, Chip, EmptyState, SectionTitle } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import { downloadCsv } from '@/lib/download';

const ACTIONS: AuditLog['action'][] = ['check_in_rejected', 'view_profile', 'view_medical', 'attendance_override', 'approve_plan', 'return_plan', 'export_report', 'announcement', 'branding_change', 'login'];
const TONE: Partial<Record<AuditLog['action'], 'danger' | 'warning' | 'info' | 'success' | 'neutral' | 'gold'>> = {
  check_in_rejected: 'danger',
  view_medical: 'danger',
  attendance_override: 'warning',
  view_profile: 'info',
  approve_plan: 'success',
  return_plan: 'warning',
  export_report: 'neutral',
  announcement: 'gold',
  branding_change: 'gold',
};

export function AuditLogPage() {
  const { t, l, fmt } = useLocale();
  const log = useDemo((s) => s.auditLog);
  const toast = useUI((s) => s.toast);
  const [action, setAction] = useState<'all' | AuditLog['action']>('all');
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return [...log]
      .sort((a, b) => b.at.localeCompare(a.at))
      .filter((r) => action === 'all' || r.action === action)
      .filter((r) => !needle || [r.actor.ar, r.actor.en, r.target.ar, r.target.en].some((x) => x.toLowerCase().includes(needle)));
  }, [log, action, q]);

  const exportCsv = () => {
    downloadCsv('audit-log.csv', [[t('principal.when'), t('principal.who'), t('principal.role'), t('principal.action'), t('principal.target')], ...rows.map((r) => [r.at.replace('T', ' ').slice(0, 16), l(r.actor), t(`principal.role_${r.role}`), t(`principal.act_${r.action}`), l(r.target)])]);
    toast(t('teacher.exported'));
  };

  return (
    <div>
      <SectionTitle title={t('principal.auditTitle')} subtitle={t('principal.auditSub')} action={<Button variant="outline" icon={<Download size={16} />} onClick={exportCsv}>{t('principal.exportExcel')}</Button>} />
      <Card className="mb-4 flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input className="input ps-9" placeholder={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input w-56" value={action} onChange={(e) => setAction(e.target.value as typeof action)}>
          <option value="all">{t('principal.allActions')}</option>
          {ACTIONS.map((a) => <option key={a} value={a}>{t(`principal.act_${a}`)}</option>)}
        </select>
      </Card>
      <Card className="overflow-x-auto">
        {rows.length === 0 ? (
          <EmptyState emoji="🔍" title={t('principal.noResults')} />
        ) : (
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-line text-xs font-bold text-ink-mute">
                <th className="p-3 text-start">{t('principal.when')}</th>
                <th className="p-3 text-start">{t('principal.who')}</th>
                <th className="p-3 text-start">{t('principal.action')}</th>
                <th className="p-3 text-start">{t('principal.target')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-line/60 last:border-0 hover:bg-bg/60">
                  <td className="whitespace-nowrap p-3 text-ink-soft">{fmt.date(r.at)} · <span dir="ltr">{fmt.time(r.at)}</span></td>
                  <td className="p-3">
                    <span className="font-bold text-navy-800">{l(r.actor)}</span>
                    <span className="block text-xs text-ink-mute">{t(`principal.role_${r.role}`)}</span>
                  </td>
                  <td className="p-3">
                    <Chip tone={TONE[r.action] ?? 'neutral'}>{r.action === 'check_in_rejected' && <ShieldAlert size={12} />}{t(`principal.act_${r.action}`)}</Chip>
                  </td>
                  <td className="p-3 text-ink-soft">{l(r.target)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
