import type { ReactNode } from 'react';
import { Logo } from '@/components/brand/Logo';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { LangToggle } from './LangToggle';
import { RoleSwitcher } from './RoleSwitcher';

/** Navy presentation backdrop around a device frame (desktop / projector only). */
export function DeviceStage({ label, children, side }: { label: string; children: ReactNode; side?: ReactNode }) {
  const { t, l } = useLocale();
  const tenant = useDemo((s) => s.tenant);
  return (
    <div className="dot-grid relative flex h-screen flex-col overflow-hidden bg-navy-900">
      <div className="pointer-events-none absolute -top-40 start-1/3 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 end-10 h-96 w-96 rounded-full bg-teal-600/10 blur-3xl" />
      <header className="no-print relative z-10 flex h-14 shrink-0 items-center gap-3 px-5 text-white">
        <Logo tone="light" size="sm" />
        <span className="mx-1 h-6 w-px bg-white/15" />
        <SchoolBadge size={28} />
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-extrabold">{l(tenant.name)}</div>
          <div className="truncate text-[11px] text-gold-300">{label}</div>
        </div>
        <div className="ms-auto flex items-center gap-2">
          <RoleSwitcher />
          <LangToggle compact />
        </div>
      </header>
      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center gap-10 px-6 pb-6">
        {children}
        {side}
      </div>
      <div className="relative z-10 pb-2 text-center text-[11px] font-semibold text-white/30">{t('app.poweredBy')}</div>
    </div>
  );
}
