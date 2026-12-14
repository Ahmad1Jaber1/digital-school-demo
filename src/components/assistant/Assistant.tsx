import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LogoMark } from '@/components/brand/Logo';
import { useLocale } from '@/lib/useLocale';
import { useUI } from '@/store/ui';

interface Msg { id: number; from: 'bot' | 'me'; key: string }
const QUESTIONS = ['1', '2', '3', '4', '5'];

/** "Jadri" — scripted assistant mirroring the AL-JADRIYA website chat widget. */
export function Assistant() {
  const { t } = useLocale();
  const open = useUI((s) => s.assistantOpen);
  const setOpen = useUI((s) => s.setAssistantOpen);
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, from: 'bot', key: 'assistant.greeting' }]);
  const [typing, setTyping] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, typing]);
  useEffect(() => {
    const tm = timer;
    return () => clearTimeout(tm.current);
  }, []);

  const ask = (q: string) => {
    if (typing) return;
    setMsgs((m) => [...m, { id: m.length, from: 'me', key: `assistant.q${q}` }]);
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: m.length, from: 'bot', key: `assistant.a${q}` }]);
    }, 900);
  };

  return (
    <div className="no-print fixed bottom-5 end-5 z-[55]">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="absolute bottom-[72px] end-0 flex h-[min(520px,calc(100vh-120px))] w-[min(360px,calc(100vw-40px))] flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-lift"
          >
            <div className="flex items-center gap-3 bg-slate-700 px-4 py-3 text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900"><LogoMark size={28} /></span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-extrabold">{t('assistant.name')}</div>
                <div className="flex items-center gap-1.5 text-[11px] text-white/60"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Online</div>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-white/10" aria-label={t('common.close')}><X size={18} /></button>
            </div>
            <div ref={scroller} className="scrollbar-thin flex-1 space-y-2.5 overflow-y-auto bg-bg px-4 py-4">
              {msgs.map((m) => (
                <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.from === 'me' ? 'rounded-ee-md bg-gold-500 font-semibold text-navy-900' : 'rounded-es-md bg-white text-navy-800 shadow-card'}`}>
                    {t(m.key)}
                  </div>
                </motion.div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="flex gap-1 rounded-2xl rounded-es-md bg-white px-4 py-3 shadow-card">
                    {[0, 1, 2].map((i) => (
                      <motion.span key={i} className="h-2 w-2 rounded-full bg-ink-mute" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="border-t border-line bg-white p-3">
              <p className="mb-2 text-[11px] font-semibold text-ink-mute">{t('assistant.placeholder')}</p>
              <div className="flex flex-wrap gap-1.5">
                {QUESTIONS.map((q) => (
                  <button key={q} type="button" disabled={typing} onClick={() => ask(q)} className="rounded-full border border-gold-500/40 bg-gold-50 px-3 py-1.5 text-xs font-bold text-gold-700 transition hover:bg-gold-100 disabled:opacity-50">
                    {t(`assistant.q${q}`)}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen(!open)}
        aria-label={t('assistant.open')}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-navy-900 shadow-lift ring-2 ring-gold-500"
      >
        {!open && <span className="absolute inset-0 animate-pulse-ring rounded-full ring-2 ring-gold-500" />}
        {open ? <X className="text-gold-300" /> : <LogoMark size={34} />}
      </motion.button>
    </div>
  );
}
