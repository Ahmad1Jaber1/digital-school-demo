import type { ReactNode } from 'react';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { useLocale } from '@/lib/useLocale';
import { DeviceStage } from './DeviceStage';

/** Parent app container: phone frame on desktop, full-screen on a real phone. */
export function PhoneShell({ children, side }: { children: ReactNode; side?: ReactNode }) {
  const framed = useMediaQuery('(min-width: 640px) and (min-height: 600px)');
  const { t } = useLocale();
  if (!framed) return <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-bg">{children}</div>;
  return (
    <DeviceStage label={`${t('roles.parent')} · Mobile`} side={side}>
      <div
        className="relative shrink-0 rounded-[52px] bg-navy-950 p-[11px] shadow-[0_30px_80px_rgba(0,0,0,.5),inset_0_0_0_2px_rgba(255,255,255,.07)]"
        style={{ height: 'min(calc(100vh - 100px), 860px)', aspectRatio: '9 / 19.2' }}
      >
        <span className="absolute left-1/2 top-[20px] z-30 h-[26px] w-[96px] -translate-x-1/2 rounded-full bg-black" />
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[42px] bg-bg">{children}</div>
      </div>
    </DeviceStage>
  );
}
