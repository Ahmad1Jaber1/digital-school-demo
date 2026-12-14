import { useId } from 'react';
import type { AvatarSpec } from '@/types';

/** Cartoon child avatar drawn as local SVG (never real photos). */
export function KidAvatar({ spec, size = 48, className = '', ring }: { spec: AvatarSpec; size?: number; className?: string; ring?: string }) {
  const { skin, hair, hairStyle, shirt, bg, accessory } = spec;
  const cid = `av${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`shrink-0 rounded-full ${className}`}
      style={ring ? { boxShadow: `0 0 0 3px ${ring}` } : undefined}
      aria-hidden="true"
    >
      <clipPath id={cid}><circle cx="50" cy="50" r="50" /></clipPath>
      <g clipPath={`url(#${cid})`}>
        <rect width="100" height="100" fill={bg} />
        {/* long hair behind */}
        {(hairStyle === 2 || hairStyle === 5) && <path d="M22 48 Q20 86 34 92 L66 92 Q80 86 78 48 Q76 20 50 20 Q24 20 22 48Z" fill={hair} />}
        {/* body */}
        <path d="M18 100 Q20 76 50 74 Q80 76 82 100Z" fill={shirt} />
        <path d="M42 74 Q50 82 58 74" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" />
        {/* neck & face */}
        <rect x="43" y="62" width="14" height="14" rx="6" fill={skin} />
        <circle cx="50" cy="47" r="23" fill={skin} />
        <circle cx="27.5" cy="49" r="4.5" fill={skin} />
        <circle cx="72.5" cy="49" r="4.5" fill={skin} />
        {/* hair on top */}
        {hairStyle === 0 && <path d="M27 44 Q27 22 50 22 Q73 22 73 44 Q66 32 50 33 Q36 32 27 44Z" fill={hair} />}
        {hairStyle === 1 && <path d="M26 44 Q24 20 50 20 Q76 20 74 44 L68 34 L62 40 L56 31 L48 39 L42 31 L36 40 L31 34Z" fill={hair} />}
        {hairStyle === 2 && <path d="M26 48 Q26 22 50 22 Q74 22 74 48 Q70 30 50 31 Q32 31 26 48Z" fill={hair} />}
        {hairStyle === 3 && (
          <>
            <path d="M27 45 Q27 22 50 22 Q73 22 73 45 Q64 30 50 31 Q36 30 27 45Z" fill={hair} />
            <circle cx="22" cy="40" r="8" fill={hair} />
            <circle cx="78" cy="40" r="8" fill={hair} />
          </>
        )}
        {hairStyle === 4 && (
          <>
            <circle cx="50" cy="19" r="9" fill={hair} />
            <path d="M27 46 Q27 23 50 23 Q73 23 73 46 Q66 31 50 32 Q34 31 27 46Z" fill={hair} />
          </>
        )}
        {hairStyle === 5 && <path d="M25 50 Q22 22 50 21 Q78 22 75 50 Q72 33 60 33 Q55 38 50 33 Q45 38 40 33 Q28 33 25 50Z" fill={hair} />}
        {/* face */}
        <circle cx="41" cy="48" r="3" fill="#2B1B12" />
        <circle cx="59" cy="48" r="3" fill="#2B1B12" />
        <circle cx="42" cy="47" r="1" fill="#fff" />
        <circle cx="60" cy="47" r="1" fill="#fff" />
        <circle cx="35" cy="56" r="3.6" fill="#FF8FA3" opacity=".45" />
        <circle cx="65" cy="56" r="3.6" fill="#FF8FA3" opacity=".45" />
        <path d="M43 57 Q50 64 57 57" fill="none" stroke="#7A3B2E" strokeWidth="2.6" strokeLinecap="round" />
        {accessory === 'glasses' && (
          <g fill="none" stroke="#1B2A44" strokeWidth="2">
            <circle cx="41" cy="48" r="6.5" />
            <circle cx="59" cy="48" r="6.5" />
            <path d="M47.5 48 H52.5" />
          </g>
        )}
        {accessory === 'bow' && (
          <g transform="translate(66 26) rotate(20)">
            <path d="M0 0 L-10 -7 L-10 7Z M0 0 L10 -7 L10 7Z" fill="#FF4F8B" />
            <circle r="3" fill="#FF2E74" />
          </g>
        )}
        {accessory === 'cap' && <path d="M26 38 Q28 18 50 18 Q72 18 74 38 Z M70 36 Q84 36 86 40 L72 40Z" fill="#1E8FA5" />}
        {accessory === 'freckles' && (
          <g fill="#B5651D" opacity=".55">
            <circle cx="36" cy="54" r="1" /><circle cx="39" cy="56" r="1" /><circle cx="61" cy="56" r="1" /><circle cx="64" cy="54" r="1" />
          </g>
        )}
      </g>
    </svg>
  );
}

/** Adult avatar: initials in a coloured circle. */
export function InitialsAvatar({ text, color = '#1E8FA5', size = 36, className = '' }: { text: string; color?: string; size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-extrabold text-white ${className}`}
      style={{ width: size, height: size, background: color, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {text}
    </span>
  );
}
