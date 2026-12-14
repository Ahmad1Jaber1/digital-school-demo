import { motion } from 'framer-motion';
import { ArrowRight, Building2, Presentation, ShieldCheck, Smartphone, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { LangToggle } from '@/components/layout/LangToggle';
import { Button } from '@/components/ui/Button';
import { ROLE_HOME } from '@/features/navConfig';
import { FEATURED } from '@/data/seed';
import { useDemo } from '@/store/demoStore';
import { useSession } from '@/store/session';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';

type AdultRole = 'teacher' | 'principal' | 'parent';
const ICONS = { teacher: Presentation, principal: Building2, parent: Users };

export function AdultLogin({ role }: { role: AdultRole }) {
  const { t, l } = useLocale();
  const nav = useNavigate();
  const toast = useUI((s) => s.toast);
  const tenant = useDemo((s) => s.tenant);
  const teacher = useDemo((s) => s.teachers.find((x) => x.id === FEATURED.teacherId));
  const principal = useDemo((s) => s.principal);
  const guardian = useDemo((s) => s.guardians.find((g) => g.id === FEATURED.guardianId));
  const setTeacher = useSession((s) => s.setTeacher);
  const setGuardian = useSession((s) => s.setGuardian);
  const account = role === 'teacher' ? teacher : role === 'principal' ? principal : guardian;
  const [phone, setPhone] = useState(account?.phone ?? '0790000000');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [busy, setBusy] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const Icon = ICONS[role];

  // Auto-type a demo code so the presenter never has to.
  useEffect(() => {
    if (step !== 'otp') return;
    const code = ['4', '8', '2', '6'];
    const timers = code.map((d, i) => setTimeout(() => setOtp((o) => o.map((v, j) => (j === i ? d : v))), 350 + i * 180));
    return () => timers.forEach(clearTimeout);
  }, [step]);

  const enter = () => {
    setBusy(true);
    setTimeout(() => {
      if (role === 'teacher') setTeacher(FEATURED.teacherId);
      if (role === 'parent') setGuardian(FEATURED.guardianId);
      toast(t('login.welcome', { name: account ? l(account.name) : '' }));
      nav(ROLE_HOME[role]);
    }, 500);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="dot-grid relative hidden flex-col justify-between overflow-hidden bg-navy-900 p-10 text-white lg:flex">
        <div className="pointer-events-none absolute -bottom-32 -start-32 h-96 w-96 rounded-full bg-gold-500/15 blur-3xl" />
        <Logo tone="light" />
        <div className="relative">
          <span className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gold-500 text-navy-900 shadow-gold">
            <Icon size={40} />
          </span>
          <h1 className="text-5xl font-black leading-tight text-white">{t(`roles.${role}`)}</h1>
          <p className="mt-3 max-w-md text-lg text-white/60">{t(`roles.${role}Desc`)}</p>
        </div>
        <div className="flex items-center gap-3 text-sm text-white/60">
          <SchoolBadge size={36} />
          <span className="font-bold text-white">{l(tenant.name)}</span>
          <span>· {t('app.product')}</span>
        </div>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center justify-between px-5 py-4">
          <button type="button" onClick={() => nav('/')} className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-navy-800">
            <ArrowRight size={16} className="ltr:rotate-180" /> {t('common.back')}
          </button>
          <div className="flex items-center gap-3">
            <Logo size="sm" className="lg:hidden" />
            <LangToggle tone="light" />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-12">
          <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-700">
              <Icon size={14} /> {t('login.as', { role: t(`roles.${role}`) })}
            </span>
            <h2 className="text-3xl font-black text-navy-800">{t('login.title')}</h2>
            <p className="mt-1 text-sm text-ink-soft">
              {t('login.demoAccount')}: <span className="font-bold text-navy-800">{account ? l(account.name) : ''}</span>
            </p>

            {step === 'phone' ? (
              <form
                className="mt-8 space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep('otp');
                }}
              >
                <div>
                  <label className="label" htmlFor="phone">{t('login.phone')}</label>
                  <div className="relative">
                    <Smartphone size={18} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-mute" />
                    <input id="phone" dir="ltr" className="input ps-10 text-start font-en text-lg tracking-wider" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" />
                  </div>
                </div>
                <Button type="submit" size="lg" upper className="w-full">{t('login.sendCode')}</Button>
              </form>
            ) : (
              <form
                className="mt-8 space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  enter();
                }}
              >
                <div>
                  <label className="label">{t('login.otp')}</label>
                  <div className="flex justify-center gap-3" dir="ltr">
                    {otp.map((v, i) => (
                      <input
                        key={i}
                        ref={(el) => {
                          inputs.current[i] = el;
                        }}
                        value={v}
                        maxLength={1}
                        inputMode="numeric"
                        aria-label={`${t('login.otp')} ${i + 1}`}
                        onChange={(e) => {
                          const d = e.target.value.replace(/\D/g, '').slice(-1);
                          setOtp((o) => o.map((x, j) => (j === i ? d : x)));
                          if (d && i < 3) inputs.current[i + 1]?.focus();
                        }}
                        className="h-16 w-14 rounded-2xl border-2 border-line bg-white text-center font-en text-2xl font-black text-navy-800 outline-none transition focus:border-gold-500"
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-center text-xs text-ink-mute">{t('login.otpHint')}</p>
                </div>
                <Button type="submit" size="lg" upper className="w-full" disabled={busy}>{busy ? t('common.loading') : t('login.verify')}</Button>
              </form>
            )}
            <p className="mt-8 flex items-center justify-center gap-2 text-xs text-ink-mute">
              <ShieldCheck size={14} className="text-success" /> {t('app.demoNote')}
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
