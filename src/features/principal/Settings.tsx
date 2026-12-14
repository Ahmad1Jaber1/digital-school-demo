import { Check, ImageUp, MapPinned, Palette, RotateCcw, School, ShieldCheck, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, Chip, SectionTitle } from '@/components/ui/misc';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { LogoMark } from '@/components/brand/Logo';
import { CAMPUS_POLYGON, MAP_H, MAP_W, ZONES } from '@/data/floorplan';
import { DEFAULT_TENANT } from '@/data/seed';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import { DEFAULT_BRAND, onBrandText } from '@/lib/brand';
import { tBoth } from '@/lib/i18nBoth';

const PRESETS = ['#DA9A2B', '#1E8FA5', '#22A06B', '#7A5AF8', '#D64545', '#E85D9A', '#1B2A44', '#F08A24'];

/** Downscale an uploaded logo to ≤256px so it fits comfortably in localStorage. */
function readLogo(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('image'));
      img.onload = () => {
        const scale = Math.min(1, 256 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/png'));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function PrincipalSettings() {
  const { t, l, fmt } = useLocale();
  const tenant = useDemo((s) => s.tenant);
  const license = useDemo((s) => s.license);
  const setTenant = useDemo((s) => s.setTenant);
  const addAudit = useDemo((s) => s.addAudit);
  const principal = useDemo((s) => s.principal);
  const toast = useUI((s) => s.toast);
  const fileRef = useRef<HTMLInputElement>(null);

  const logBranding = () => addAudit({ actor: principal.name, role: 'principal', action: 'branding_change', target: tenant.name });

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      toast(t('principal.logoInvalid'), 'warning');
      return;
    }
    try {
      setTenant({ logoDataUrl: await readLogo(f) });
      toast(t('principal.logoUpdated'));
    } catch {
      toast(t('principal.logoInvalid'), 'warning');
    }
  };

  const resetBrand = () => {
    setTenant({ name: DEFAULT_TENANT.name, city: DEFAULT_TENANT.city, logoDataUrl: null, primaryColor: DEFAULT_BRAND });
    addAudit({ actor: principal.name, role: 'principal', action: 'branding_change', target: tBoth('principal.brandResetTarget') });
    toast(t('principal.brandReset'));
  };

  const fg = onBrandText(tenant.primaryColor);

  return (
    <div>
      <SectionTitle title={t('principal.settingsTitle')} subtitle={t('principal.settingsSub')} />
      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <Card>
            <CardHeader title={t('principal.schoolProfile')} icon={<School size={18} />} />
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <label className="block">
                <span className="label">{t('principal.nameAr')}</span>
                <input className="input" dir="rtl" value={tenant.name.ar} onChange={(e) => setTenant({ name: { ...tenant.name, ar: e.target.value } })} />
              </label>
              <label className="block">
                <span className="label">{t('principal.nameEn')}</span>
                <input className="input" dir="ltr" value={tenant.name.en} onChange={(e) => setTenant({ name: { ...tenant.name, en: e.target.value } })} />
              </label>
              <label className="block">
                <span className="label">{t('principal.cityAr')}</span>
                <input className="input" dir="rtl" value={tenant.city.ar} onChange={(e) => setTenant({ city: { ...tenant.city, ar: e.target.value } })} />
              </label>
              <label className="block">
                <span className="label">{t('principal.cityEn')}</span>
                <input className="input" dir="ltr" value={tenant.city.en} onChange={(e) => setTenant({ city: { ...tenant.city, en: e.target.value } })} />
              </label>
            </div>
          </Card>

          <Card>
            <CardHeader title={t('principal.branding')} subtitle={t('principal.brandingSub')} icon={<Palette size={18} />} />
            <div className="space-y-5 p-5">
              <div>
                <span className="label">{t('principal.logo')}</span>
                <div className="flex flex-wrap items-center gap-3">
                  <SchoolBadge size={64} />
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
                  <Button variant="outline" icon={<ImageUp size={16} />} onClick={() => fileRef.current?.click()}>{t('principal.uploadLogo')}</Button>
                  {tenant.logoDataUrl && <Button variant="ghost" icon={<Trash2 size={16} />} onClick={() => setTenant({ logoDataUrl: null })}>{t('principal.removeLogo')}</Button>}
                </div>
              </div>
              <div>
                <span className="label">{t('principal.primaryColor')}</span>
                <div className="flex flex-wrap items-center gap-2">
                  {PRESETS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setTenant({ primaryColor: c })}
                      className="flex h-10 w-10 items-center justify-center rounded-full ring-2 ring-offset-2 transition hover:scale-105"
                      style={{ background: c, ['--tw-ring-color' as string]: tenant.primaryColor.toLowerCase() === c.toLowerCase() ? '#1B2A44' : 'transparent' }}
                      aria-label={c}
                    >
                      {tenant.primaryColor.toLowerCase() === c.toLowerCase() && <Check size={18} color={onBrandText(c)} />}
                    </button>
                  ))}
                  <label className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-line px-3 text-sm font-bold text-navy-800">
                    <input type="color" value={tenant.primaryColor} onChange={(e) => setTenant({ primaryColor: e.target.value })} className="h-6 w-6 cursor-pointer rounded-full border-0 bg-transparent p-0" />
                    <span dir="ltr">{tenant.primaryColor.toUpperCase()}</span>
                  </label>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-line pt-4">
                <Button icon={<Check size={16} />} onClick={() => { logBranding(); toast(t('principal.brandSaved')); }}>{t('common.save')}</Button>
                <Button variant="outline" icon={<RotateCcw size={16} />} onClick={resetBrand}>{t('principal.resetBrand')}</Button>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title={t('principal.geofenceTitle')} subtitle={t('principal.geofenceSub')} icon={<MapPinned size={18} />} />
            <div className="grid gap-5 p-5 md:grid-cols-[1fr_260px]">
              <svg viewBox={`0 0 ${MAP_W} ${MAP_H + 60}`} className="h-auto w-full rounded-xl bg-bg" direction="ltr" role="img" aria-label={t('principal.geofenceTitle')}>
                <rect x={0} y={0} width={MAP_W} height={MAP_H + 60} fill="#EEF2F7" />
                {ZONES.map((z) => <rect key={z.id} x={z.x} y={z.y} width={z.w} height={z.h} rx={10} fill="#FFFFFF" stroke="#D7DEE8" />)}
                <polygon points={CAMPUS_POLYGON.map((p) => p.join(',')).join(' ')} fill="rgb(var(--brand-primary) / 0.14)" stroke="rgb(var(--brand-primary))" strokeWidth={4} strokeLinejoin="round" />
                {CAMPUS_POLYGON.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} fill="#FFFFFF" stroke="#1B2A44" strokeWidth={3} />)}
              </svg>
              <ul className="space-y-3 text-sm text-ink-soft">
                <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-success" />{t('principal.geoRule1')}</li>
                <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-success" />{t('principal.geoRule2')}</li>
                <li className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-success" />{t('principal.geoRule3')}</li>
                <li><Chip tone="neutral">{t('principal.geoPoints', { n: CAMPUS_POLYGON.length })}</Chip></li>
              </ul>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="overflow-hidden">
            <CardHeader title={t('principal.livePreview')} subtitle={t('principal.livePreviewSub')} />
            <div className="m-5 overflow-hidden rounded-2xl border border-line">
              <div className="flex items-center gap-2 bg-navy-900 px-4 py-3 text-white">
                <SchoolBadge size={30} />
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold">{l(tenant.name)}</div>
                  <div className="truncate text-[11px] text-white/60">{l(tenant.city)}</div>
                </div>
              </div>
              <div className="space-y-3 bg-bg p-4">
                <div className="rounded-xl bg-white p-3 shadow-sm">
                  <div className="h-2 w-2/3 rounded-full bg-navy-800/15" />
                  <div className="mt-2 h-2 w-1/2 rounded-full bg-navy-800/10" />
                  <div className="mt-3 h-2 rounded-full bg-bg"><div className="h-2 w-3/4 rounded-full" style={{ background: tenant.primaryColor }} /></div>
                </div>
                <div className="flex gap-2">
                  <span className="btn h-9 px-4 text-xs" style={{ background: tenant.primaryColor, color: fg }}>{t('principal.sampleButton')}</span>
                  <span className="chip" style={{ background: `${tenant.primaryColor}22`, color: '#1B2A44' }}>⭐ 37</span>
                </div>
              </div>
              <div className="flex items-center justify-center gap-1.5 border-t border-line bg-white py-2 text-[11px] font-bold text-ink-mute">
                <LogoMark size={14} /> {t('app.poweredBy')}
              </div>
            </div>
          </Card>
          <Card>
            <CardHeader title={t('principal.license')} />
            <dl className="grid grid-cols-2 gap-3 p-5 text-sm">
              <dt className="text-ink-mute">{t('principal.plan')}</dt><dd className="font-bold capitalize text-navy-800">{t(`principal.plan_${license.plan}`)}</dd>
              <dt className="text-ink-mute">{t('principal.seats')}</dt><dd className="font-bold text-navy-800">{license.seats}</dd>
              <dt className="text-ink-mute">{t('principal.validUntil')}</dt><dd className="font-bold text-navy-800">{fmt.date(license.validUntil, { day: 'numeric', month: 'long', year: 'numeric' })}</dd>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
