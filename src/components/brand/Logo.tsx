import { useId, useRef, useState } from 'react';
import { useUI } from '@/store/ui';

/** Gold interlaced-knot mark (8-point knot made of two interwoven rounded squares). */
export function LogoMark({ size = 40, className = '' }: { size?: number; className?: string }) {
  // Unique gradient id per instance: a shared id breaks when the first copy sits in a hidden (display:none) element.
  const gid = `lg-gold-${useId().replace(/:/g, '')}`;
  const gold = `url(#${gid})`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F2C063" />
          <stop offset="1" stopColor="#C4831C" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={gold} strokeWidth="3.6" strokeLinejoin="round">
        <rect x="11" y="11" width="26" height="26" rx="4" />
        <rect x="11" y="11" width="26" height="26" rx="4" transform="rotate(45 24 24)" />
      </g>
      {/* interlace "over" segments to suggest a woven knot */}
      <g stroke={gold} strokeWidth="3.6" strokeLinecap="round" fill="none">
        <path d="M11.5 20 L11.5 15" />
        <path d="M36.5 28 L36.5 33" />
      </g>
      <circle cx="24" cy="24" r="6.2" fill="none" stroke="#1E8FA5" strokeWidth="2.4" />
      <circle cx="24" cy="24" r="2.4" fill={gold} />
    </svg>
  );
}

function useFiveTap() {
  const toggle = useUI((s) => s.togglePresenter);
  const taps = useRef<number[]>([]);
  return () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 1600), now];
    if (taps.current.length >= 5) {
      taps.current = [];
      toggle();
    }
  };
}

interface LogoProps {
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  markOnly?: boolean;
  className?: string;
  /** 5 taps on the logo opens the hidden presenter panel. */
  secretTap?: boolean;
}

/**
 * AL-JADRIYA Robotics logo. Uses /brand/logo.png when present, otherwise the SVG mark + wordmark.
 */
export function Logo({ tone = 'dark', size = 'md', markOnly = false, className = '', secretTap = true }: LogoProps) {
  const onTap = useFiveTap();
  const [png, setPng] = useState<'probe' | 'yes' | 'no'>('probe');
  const markSize = size === 'sm' ? 30 : size === 'lg' ? 56 : 40;
  const word = tone === 'light' ? 'text-white' : 'text-navy-800';

  return (
    <div
      dir="ltr"
      className={`inline-flex select-none items-center gap-2.5 ${className}`}
      onClick={secretTap ? onTap : undefined}
      role="img"
      aria-label="AL-JADRIYA Robotics"
    >
      {png !== 'no' && (
        <img
          src="./brand/logo.png"
          alt=""
          className={png === 'yes' ? '' : 'hidden'}
          style={{ height: markSize * (markOnly ? 1 : 1.2) }}
          onLoad={() => setPng('yes')}
          onError={() => setPng('no')}
        />
      )}
      {png !== 'yes' && (
        <span className="inline-flex items-center gap-2.5">
          <LogoMark size={markSize} />
          {!markOnly && (
            <span className="flex flex-col leading-none">
              <span className={`font-en font-black tracking-tight ${word} ${size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-lg'}`}>
                AL-JADRIYA
              </span>
              <span className={`font-en font-bold tracking-[0.32em] text-teal-600 ${size === 'lg' ? 'mt-1 text-xs' : 'mt-0.5 text-[9px]'}`}>
                ROBOTICS
              </span>
            </span>
          )}
        </span>
      )}
    </div>
  );
}
