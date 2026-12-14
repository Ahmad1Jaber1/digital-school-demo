import { motion } from 'framer-motion';
import { useState } from 'react';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { LogoMark } from '@/components/brand/Logo';
import { KidAvatar } from '@/components/ui/Avatar';
import { QrCode } from '@/components/ui/QrCode';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { parseISODate } from '@/lib/time';
import { useStudent } from './StudentLayout';

export function IdCard() {
  const { t, l, fmt } = useLocale();
  const student = useStudent();
  const tenant = useDemo((s) => s.tenant);
  const today = useDemo((s) => s.today);
  const cls = useDemo((s) => s.classes.find((c) => c.id === student.classId));
  const wallet = useDemo((s) => s.wallets.find((w) => w.studentId === student.id));
  const [flipped, setFlipped] = useState(false);
  const y = parseISODate(today).getFullYear();
  const year = parseISODate(today).getMonth() >= 8 ? `${y}/${y + 1}` : `${y - 1}/${y}`;

  return (
    <div className="flex flex-col items-center">
      <h1 className="mb-4 self-start text-3xl font-black text-navy-800">💳 {t('student.idCard')}</h1>
      <motion.button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative aspect-[1.586] w-full max-w-xl"
      >
        {/* front */}
        <div className="absolute inset-0 overflow-hidden rounded-[28px] bg-navy-900 p-5 text-start text-white shadow-lift" style={{ backfaceVisibility: 'hidden' }}>
          <span className="absolute -end-16 -top-16 h-56 w-56 rounded-full bg-gold-500/25" />
          <span className="absolute -bottom-20 start-24 h-48 w-48 rounded-full bg-teal-600/25" />
          <div className="relative flex items-center gap-2.5">
            <SchoolBadge size={38} />
            <div className="leading-tight">
              <div className="font-black">{l(tenant.name)}</div>
              <div className="text-xs font-bold text-gold-300">{t('student.studentCard')}</div>
            </div>
            <LogoMark size={30} className="ms-auto" />
          </div>
          <div className="relative mt-4 flex items-center gap-4">
            <KidAvatar spec={student.avatar} size={110} ring="#DA9A2B" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-3xl font-black">{l(student.name)}</div>
              <div className="mt-1 text-sm text-white/70">{t('student.class')}: <span className="font-bold text-white">{cls?.code}</span></div>
              <div className="text-sm text-white/70">{t('student.cardNo')}: <span className="font-en font-bold text-white">{student.idCardNo}</span></div>
              <div className="text-sm text-white/70">{t('student.validYear')}: <span className="font-en font-bold text-white">{year}</span></div>
            </div>
            <div className="rounded-2xl bg-white p-1.5"><QrCode value={`ALN:${student.idCardNo}:${student.id}`} size={96} /></div>
          </div>
          <div className="relative mt-4 flex items-center justify-between rounded-2xl bg-white/10 px-4 py-2.5">
            <span className="font-bold text-white/80">🍎 {t('student.wallet')}</span>
            <span className="font-en text-2xl font-black text-gold-300">{wallet ? fmt.money(wallet.balance) : '—'}</span>
          </div>
        </div>
        {/* back */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[28px] bg-gold-500 p-5 text-navy-900 shadow-lift" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
          <QrCode value={`ALN:${student.idCardNo}:${student.id}`} size={170} />
          <span className="font-en text-lg font-black">{student.idCardNo}</span>
        </div>
      </motion.button>
      <p className="mt-4 font-bold text-ink-mute">👆 {t('student.tapFlip')}</p>
    </div>
  );
}
