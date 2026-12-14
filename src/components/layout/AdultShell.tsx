import { AnimatePresence, motion } from 'framer-motion';
import { ChevronsLeft, ChevronsRight, Menu, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import type { NavItem } from '@/features/navConfig';
import type { Role } from '@/types';
import { LangToggle } from './LangToggle';
import { NotificationsBell } from './NotificationsBell';
import { RoleSwitcher } from './RoleSwitcher';
import { AnnouncementBanner } from './AnnouncementBanner';
import { RouteGate } from './RouteGate';

interface AdultShellProps {
  role: Exclude<Role, 'student' | 'parent'>;
  nav: NavItem[];
  userName: string;
  userAvatar: ReactNode;
  recipientId: string | null;
  showBanner?: boolean;
  bannerClassIds?: string[];
}

function SidebarNav({ nav, collapsed, onNavigate }: { nav: NavItem[]; collapsed: boolean; onNavigate?: () => void }) {
  const { t } = useLocale();
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
      {nav.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          title={collapsed ? t(item.key) : undefined}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
              isActive ? 'bg-gold-500 text-navy-900 shadow-gold' : 'text-white/70 hover:bg-white/5 hover:text-white'
            } ${collapsed ? 'justify-center' : ''}`
          }
        >
          <item.icon size={19} className="shrink-0" />
          {!collapsed && <span className="truncate">{t(item.key)}</span>}
        </NavLink>
      ))}
    </nav>
  );
}

function PoweredBy({ collapsed }: { collapsed: boolean }) {
  const { t } = useLocale();
  return (
    <div className={`border-t border-white/10 px-4 py-4 ${collapsed ? 'flex justify-center' : ''}`}>
      {collapsed ? (
        <Logo markOnly size="sm" tone="light" />
      ) : (
        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-semibold text-white/40">{t('app.poweredBy')}</span>
          <Logo size="sm" tone="light" />
        </div>
      )}
    </div>
  );
}

/** Teacher / Principal desktop layout: collapsible sidebar (right side in RTL) + app bar. */
export function AdultShell({ role, nav, userName, userAvatar, recipientId, showBanner = false, bannerClassIds }: AdultShellProps) {
  const { t, l, isRTL } = useLocale();
  const tenant = useDemo((s) => s.tenant);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-bg">
      {/* desktop sidebar */}
      <aside className={`no-print sticky top-0 hidden h-screen shrink-0 flex-col bg-navy-900 transition-[width] duration-300 lg:flex ${collapsed ? 'w-[76px]' : 'w-64'}`}>
        <div className={`flex h-16 items-center border-b border-white/10 px-4 ${collapsed ? 'justify-center' : 'gap-3'}`}>
          <SchoolBadge size={36} />
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold text-white">{l(tenant.name)}</div>
              <div className="truncate text-[11px] font-semibold text-gold-300">{t('app.product')}</div>
            </div>
          )}
        </div>
        <SidebarNav nav={nav} collapsed={collapsed} />
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="mx-3 mb-2 flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold text-white/50 transition hover:bg-white/5 hover:text-white"
          aria-label={collapsed ? t('common.expand') : t('common.collapse')}
        >
          {collapsed ? <ChevronsRight size={16} className="flip-rtl" /> : <ChevronsLeft size={16} className="flip-rtl" />}
          {!collapsed && t('common.collapse')}
        </button>
        <PoweredBy collapsed={collapsed} />
      </aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-[65] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-navy-950/60" onClick={() => setMobileOpen(false)} />
            <motion.aside
              className="absolute inset-y-0 start-0 flex w-72 flex-col bg-navy-900"
              initial={{ x: isRTL ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? '100%' : '-100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
            >
              <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
                <div className="flex items-center gap-3">
                  <SchoolBadge size={34} />
                  <span className="text-sm font-extrabold text-white">{l(tenant.name)}</span>
                </div>
                <button type="button" onClick={() => setMobileOpen(false)} className="rounded-full p-2 text-white/70 hover:bg-white/10" aria-label={t('common.close')}>
                  <X size={20} />
                </button>
              </div>
              <SidebarNav nav={nav} collapsed={false} onNavigate={() => setMobileOpen(false)} />
              <PoweredBy collapsed={false} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-40 flex h-16 items-center gap-3 bg-slate-700 px-3 text-white shadow-[0_2px_12px_rgba(0,0,0,.15)] sm:px-5">
          <button type="button" onClick={() => setMobileOpen(true)} className="rounded-full p-2 hover:bg-white/10 lg:hidden" aria-label={t('common.menu')}>
            <Menu size={22} />
          </button>
          <Logo tone="light" size="sm" className="hidden sm:inline-flex" />
          <Logo tone="light" size="sm" markOnly className="sm:hidden" />
          <span className="mx-1 hidden h-7 w-px bg-white/15 md:block" />
          <div className="hidden min-w-0 md:block">
            <div className="truncate text-sm font-extrabold">{l(tenant.name)}</div>
            <div className="truncate text-[11px] text-white/60">{t(`roles.${role}`)}</div>
          </div>
          <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
            <RoleSwitcher />
            <LangToggle compact />
            <NotificationsBell role={role} recipientId={recipientId} />
            <div className="ms-1 flex items-center gap-2">
              {userAvatar}
              <span className="hidden max-w-[10rem] truncate text-sm font-bold xl:block">{userName}</span>
            </div>
          </div>
        </header>
        {showBanner && <AnnouncementBanner audience={role} classIds={bannerClassIds} />}
        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <RouteGate />
        </main>
      </div>
    </div>
  );
}
