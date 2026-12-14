import { AnimatePresence, motion } from 'framer-motion';
import { CreditCard, Lock, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { SimBadge } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { useChild } from './hooks';
import { PageTitle } from './ParentPages';
import { PhoneSheet } from './PhoneSheet';

const CATEGORIES = [
  { id: 'sweets', emoji: '🍬' },
  { id: 'soda', emoji: '🥤' },
  { id: 'chips', emoji: '🍟' },
  { id: 'chocolate', emoji: '🍫' },
  { id: 'juice', emoji: '🧃' },
];
const AMOUNTS = [2, 5, 10, 20];

export function ParentWallet() {
  const { t, l, fmt } = useLocale();
  const child = useChild();
  const wallet = useDemo((s) => s.wallets.find((w) => w.studentId === child.id));
  const txs = useDemo((s) => s.walletTx);
  const today = useDemo((s) => s.today);
  const setLimit = useDemo((s) => s.setDailyLimit);
  const toggle = useDemo((s) => s.toggleBlockedItem);
  const [topup, setTopup] = useState(false);
  if (!wallet) return null;
  const mine = txs.filter((x) => x.walletId === wallet.id);
  const spentToday = Math.max(0, -mine.filter((x) => x.kind === 'purchase' && x.at.slice(0, 10) === today).reduce((n, x) => n + x.amount, 0));
  const first = l(child.name).split(' ')[0];

  return (
    <div>
      <PageTitle title={t('nav.wallet')} sub={t('parent.walletSub', { name: first })} />
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-800 to-slate-700 p-5 text-white shadow-lift">
        <div className="absolute -end-10 -top-10 h-36 w-36 rounded-full bg-gold-500/20" />
        <div className="flex items-center justify-between text-xs text-white/70">
          <span>{t('parent.walletBalance')}</span>
          <SimBadge dark />
        </div>
        <div className="mt-1 text-3xl font-black" data-testid="wallet-balance">{fmt.money(wallet.balance)}</div>
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-[11px] text-white/70">
            <span>{t('parent.spentToday')}</span>
            <span>{fmt.money(spentToday)} / {fmt.money(wallet.dailyLimit)}</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/15"><div className="h-1.5 rounded-full bg-gold-500" style={{ width: `${Math.min(100, (100 * spentToday) / wallet.dailyLimit)}%` }} /></div>
        </div>
        <Button className="mt-4 w-full" icon={<Plus size={16} />} onClick={() => setTopup(true)}>{t('parent.topup')}</Button>
      </div>

      <section className="mt-4 rounded-2xl bg-white p-4 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-navy-800">{t('parent.dailyLimit')}</h2>
          <span className="font-black text-gold-700">{fmt.money(wallet.dailyLimit)}</span>
        </div>
        <input
          type="range" min={0.5} max={5} step={0.25} value={wallet.dailyLimit}
          onChange={(e) => setLimit(wallet.id, Number(e.target.value))}
          className="mt-3 w-full accent-[rgb(var(--brand-primary))]"
          aria-label={t('parent.dailyLimit')}
        />
        <div className="flex justify-between text-[11px] text-ink-mute"><span>{fmt.money(0.5)}</span><span>{fmt.money(5)}</span></div>
      </section>

      <section className="mt-3 rounded-2xl bg-white p-4 shadow-card">
        <h2 className="font-extrabold text-navy-800">{t('parent.blockedItems')}</h2>
        <p className="mb-2 text-[11px] text-ink-mute">{t('parent.blockedSub')}</p>
        <ul className="divide-y divide-line/70">
          {CATEGORIES.map((c) => {
            const blocked = wallet.blockedItems.includes(c.id);
            return (
              <li key={c.id} className="flex items-center gap-3 py-2">
                <span className="text-xl">{c.emoji}</span>
                <span className="flex-1 text-sm font-bold text-navy-800">{t(`parent.cat_${c.id}`)}</span>
                <button
                  type="button" role="switch" aria-checked={blocked} aria-label={t(`parent.cat_${c.id}`)}
                  onClick={() => toggle(wallet.id, c.id)}
                  className={`relative h-7 w-12 rounded-full transition ${blocked ? 'bg-danger' : 'bg-line'}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${blocked ? 'start-6' : 'start-1'}`} />
                </button>
                <span className={`w-12 text-[11px] font-bold ${blocked ? 'text-danger' : 'text-ink-mute'}`}>{blocked ? t('parent.blocked') : t('parent.allowed')}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-3 rounded-2xl bg-white p-4 shadow-card">
        <h2 className="mb-1 font-extrabold text-navy-800">{t('parent.ledger')}</h2>
        <ul className="divide-y divide-line/70">
          {mine.map((x) => (
            <li key={x.id} className="flex items-center gap-3 py-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-bg text-lg">{x.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-navy-800">{l(x.item)}</span>
                <span className="text-[11px] text-ink-mute">{fmt.weekday(x.at)} {fmt.date(x.at)} · <span dir="ltr">{fmt.time(x.at)}</span></span>
              </span>
              <span className={`text-sm font-black ${x.amount > 0 ? 'text-success' : 'text-navy-800'}`} dir="ltr">{x.amount > 0 ? '+' : '−'}{Math.abs(x.amount).toFixed(3)}</span>
            </li>
          ))}
        </ul>
      </section>

      <TopUpModal open={topup} onClose={() => setTopup(false)} walletId={wallet.id} />
    </div>
  );
}

function TopUpModal({ open, onClose, walletId }: { open: boolean; onClose: () => void; walletId: string }) {
  const { t, fmt } = useLocale();
  const topUp = useDemo((s) => s.topUp);
  const balance = useDemo((s) => s.wallets.find((w) => w.id === walletId)?.balance ?? 0);
  const [step, setStep] = useState<'amount' | 'pay' | 'processing' | 'done'>('amount');
  const [amount, setAmount] = useState(5);

  useEffect(() => {
    if (open) setStep('amount');
  }, [open]);
  useEffect(() => {
    if (step !== 'processing') return;
    const id = setTimeout(() => {
      topUp(walletId, amount);
      setStep('done');
    }, 1600);
    return () => clearTimeout(id);
  }, [step, amount, walletId, topUp]);

  return (
    <PhoneSheet open={open} onClose={onClose} dismissable={step !== 'processing'} title={t('parent.topup')}>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
          {step === 'amount' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {AMOUNTS.map((a) => (
                  <button key={a} type="button" onClick={() => setAmount(a)} className={`rounded-2xl border-2 py-4 text-lg font-black transition ${amount === a ? 'border-gold-500 bg-gold-100 text-gold-700' : 'border-line text-navy-800'}`}>
                    {fmt.money(a)}
                  </button>
                ))}
              </div>
              <Button className="w-full" size="lg" onClick={() => setStep('pay')}>{t('common.next')}</Button>
            </div>
          )}
          {step === 'pay' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-navy-800 to-teal-700 p-4 text-white">
                <div className="flex items-center justify-between text-xs text-white/70"><span>{t('parent.demoCard')}</span><CreditCard size={18} /></div>
                <div className="mt-6 font-mono text-lg tracking-widest" dir="ltr">•••• •••• •••• 4242</div>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-bg px-4 py-3">
                <span className="text-sm text-ink-soft">{t('parent.amount')}</span>
                <span className="text-lg font-black text-navy-800">{fmt.money(amount)}</span>
              </div>
              <p className="flex items-center gap-1.5 text-[11px] text-ink-mute"><Lock size={12} /> {t('parent.demoPayment')}</p>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setStep('amount')}>{t('common.back')}</Button>
                <Button className="flex-1" onClick={() => setStep('processing')}>{t('parent.pay', { amount: fmt.money(amount) })}</Button>
              </div>
            </div>
          )}
          {step === 'processing' && (
            <div className="flex flex-col items-center gap-3 py-8">
              <span className="h-12 w-12 animate-spin rounded-full border-4 border-gold-100 border-t-gold-500" />
              <p className="font-bold text-navy-800">{t('parent.processing')}</p>
            </div>
          )}
          {step === 'done' && (
            <div className="flex flex-col items-center gap-2 py-4 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }} className="flex h-16 w-16 items-center justify-center rounded-full bg-success text-3xl text-white">✓</motion.div>
              <p className="text-lg font-black text-navy-800">{t('parent.topupDone')}</p>
              <p className="text-sm text-ink-soft">{t('parent.newBalance', { balance: fmt.money(balance) })}</p>
              <span className="mt-1 rounded-full bg-warning-soft px-3 py-1 text-xs font-bold text-[#9A6A00]">{t('parent.demoNoPayment')}</span>
              <Button className="mt-3 w-full" onClick={onClose}>{t('common.done')}</Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </PhoneSheet>
  );
}
