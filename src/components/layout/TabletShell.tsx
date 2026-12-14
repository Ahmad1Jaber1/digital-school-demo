import type { ReactNode } from 'react';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { useLocale } from '@/lib/useLocale';
import { DeviceStage } from './DeviceStage';

/**
 * Child app container. On large screens (projector) it renders inside a tablet
 * frame; on real tablets/phones it is full-screen.
 */
export function TabletShell({ children }: { children: ReactNode }) {
  const framed = useMediaQuery('(min-width: 1200px) and (min-height: 680px)');
  const { t } = useLocale();
  if (!framed) return <div className="kid-font relative flex h-[100dvh] flex-col overflow-hidden bg-[#FFF9EE]">{children}</div>;
  return (
    <DeviceStage label={`${t('roles.student')} · Tablet`}>
      <div
        className="relative rounded-[42px] bg-navy-950 p-[14px] shadow-[0_30px_80px_rgba(0,0,0,.5),inset_0_0_0_2px_rgba(255,255,255,.06)]"
        style={{ height: 'min(calc(100vh - 110px), 820px)', aspectRatio: '4 / 3' }}
      >
        <span className="absolute left-1/2 top-[5px] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white/15" />
        <div className="kid-font relative flex h-full w-full flex-col overflow-hidden rounded-[30px] bg-[#FFF9EE]">{children}</div>
      </div>
    </DeviceStage>
  );
}
