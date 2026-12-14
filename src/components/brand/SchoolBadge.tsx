import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';

/** The prospect school's logo (uploaded via branding switcher) or a monogram fallback. */
export function SchoolBadge({ size = 36, className = '' }: { size?: number; className?: string }) {
  const tenant = useDemo((s) => s.tenant);
  const { l } = useLocale();
  if (tenant.logoDataUrl) {
    return <img src={tenant.logoDataUrl} alt={l(tenant.name)} className={`rounded-xl bg-white object-contain p-0.5 ${className}`} style={{ width: size, height: size }} />;
  }
  const initial = tenant.name.ar.replace(/^(روضة|مدرسة|أكاديمية)\s+/, '').replace(/^ال/, '').charAt(0) || 'ن';
  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-gold-500 font-ar font-black text-navy-900 shadow-gold ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.5 }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
