import { MessageCircle, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { RouteGate } from '@/components/layout/RouteGate';
import { PhoneShell } from '@/components/layout/PhoneShell';
import { NotificationsBell } from '@/components/layout/NotificationsBell';
import { RoleSwitcher } from '@/components/layout/RoleSwitcher';
import { LangToggle } from '@/components/layout/LangToggle';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { NAV } from '@/features/navConfig';
import { useDemo } from '@/store/demoStore';
import { useSession } from '@/store/session';
import { useLocale } from '@/lib/useLocale';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { PushBanner } from './PushBanner';

export function useGuardian() {
  const id = useSession((s) => s.guardianId);
  return useDemo((s) => s.guardians.find((g) => g.id === id) ?? s.guardians[0]);
}

export function ParentLayout() {
  const { t, l } = useLocale();
  const guardian = useGuardian();
  const tenant = useDemo((s) => s.tenant);
  const framed = useMediaQuery('(min-width: 640px) and (min-height: 600px)');
  const tabs = NAV.parent.slice(0, 5);

  return (
    <PhoneShell>
      <PushBanner recipientId={guardian.id} framed={framed} />
      <header className={`flex shrink-0 items-center gap-2.5 bg-slate-700 px-4 pb-3 text-white ${framed ? 'pt-12' : 'pt-3'}`}>
        <SchoolBadge size={34} />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-sm font-extrabold">{l(tenant.name)}</div>
          <div className="truncate text-[11px] text-white/60">{l(guardian.name)}</div>
        </div>
        <NavLink to="/parent/messages" className="rounded-full p-2 hover:bg-white/10" aria-label={t('nav.messages')}><MessageCircle size={19} /></NavLink>
        <NotificationsBell role="parent" recipientId={guardian.id} />
        <NavLink to="/parent/settings" className="rounded-full p-2 hover:bg-white/10" aria-label={t('nav.settings')}><Settings size={19} /></NavLink>
        {!framed && (
          <div className="flex items-center gap-1">
            <span className="hidden min-[420px]:inline-flex"><LangToggle compact /></span>
            <RoleSwitcher />
          </div>
        )}
      </header>
      <main className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <RouteGate compact />
      </main>
      <nav className="grid shrink-0 grid-cols-5 border-t border-line bg-white pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5">
        {tabs.map((n) => (
          <NavLink key={n.to} to={n.to} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-1 text-[10.5px] font-bold transition ${isActive ? 'text-gold-600' : 'text-ink-mute'}`}>
            {({ isActive }) => (
              <>
                <span className={`flex h-7 w-12 items-center justify-center rounded-full transition ${isActive ? 'bg-gold-100' : ''}`}><n.icon size={19} /></span>
                {t(n.key)}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </PhoneShell>
  );
}
