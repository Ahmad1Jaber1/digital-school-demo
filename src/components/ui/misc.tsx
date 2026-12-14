import type { ReactNode } from 'react';
import { Radio } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function Card({ className = '', children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`card ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, icon }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5">
      <div className="flex min-w-0 items-center gap-3">
        {icon && <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-gold-700">{icon}</span>}
        <div className="min-w-0">
          <h3 className="truncate text-base font-extrabold text-navy-800">{title}</h3>
          {subtitle && <p className="truncate text-xs text-ink-mute">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'gold' | 'neutral' | 'navy';
const TONES: Record<Tone, string> = {
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-[#9A6A00]',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-teal-50 text-teal-700',
  gold: 'bg-gold-100 text-gold-700',
  neutral: 'bg-navy-800/5 text-ink-soft',
  navy: 'bg-navy-800 text-white',
};
export function Chip({ tone = 'neutral', className = '', children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return <span className={`chip ${TONES[tone]} ${className}`}>{children}</span>;
}

/** Visible "Simulated" label required on every simulated element. */
export function SimBadge({ className = '', dark = false }: { className?: string; dark?: boolean }) {
  const { t } = useTranslation();
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${
        dark ? 'border-gold-500/40 bg-gold-500/10 text-gold-300' : 'border-teal-600/30 bg-teal-50 text-teal-700'
      } ${className}`}
    >
      <Radio size={11} />
      {t('app.simulated')}
    </span>
  );
}

export function EmptyState({ emoji = '📭', title, hint, action }: { emoji?: string; title: ReactNode; hint?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      <div className="text-4xl">{emoji}</div>
      <p className="font-bold text-navy-800">{title}</p>
      {hint && <p className="max-w-sm text-sm text-ink-mute">{hint}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

export function Stars({ value, max = 5, size = 16 }: { value: number; max?: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value}/${max}`} dir="ltr">
      {Array.from({ length: max }, (_, i) => (
        <span key={i} style={{ fontSize: size, filter: i < value ? undefined : 'grayscale(1) opacity(.3)' }}>
          ⭐
        </span>
      ))}
    </span>
  );
}

export function SectionTitle({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-black text-navy-800 md:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}
