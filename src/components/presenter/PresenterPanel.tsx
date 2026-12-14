import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import {
  AlertTriangle, BookOpenCheck, ChevronDown, Clock, Coffee, DoorOpen, FileCheck2, GripHorizontal, MapPin, Pause, Play,
  RotateCcw, ShieldX, SkipBack, SkipForward, Star, UserCheck, Volume2, X, Zap,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '@/store/demoStore';
import { useSession } from '@/store/session';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import { Button } from '@/components/ui/Button';
import { useVoiceInfo } from '@/lib/tts';
import { hm } from '@/lib/time';
import { pointInPolygon } from '@/lib/geo';
import { CAMPUS_POLYGON, DEFAULT_PIN, MAP_H, MAP_W, ZONES } from '@/data/floorplan';
import { FEATURED } from '@/data/seed';
import { JUMPS, jumpTo, setPlaying, setSpeed, triggers, useEngine } from '@/simulation/engine';
import { goToStep, STORY } from '@/simulation/story';

const OUTSIDE_MARK: [number, number] = [500, 715]; // where the pin is drawn when "outside" (never stored)

function Section({ title, icon, children, defaultOpen = true }: { title: string; icon: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-xl bg-white/5">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold text-white/80">
        {icon}
        <span className="flex-1 text-start">{title}</span>
        <ChevronDown size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="space-y-2 px-2.5 pb-2.5">{children}</div>}
    </section>
  );
}

/** Mini site map with a draggable pin. Outside the polygon only "outside" is stored, never the coordinates. */
function LocationPicker() {
  const { t } = useLocale();
  const pin = useDemo((s) => s.sim.pin);
  const setPin = useDemo((s) => s.setPin);
  const svgRef = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<[number, number] | null>(null);
  const toMap = (e: React.PointerEvent): [number, number] => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return [Math.max(0, Math.min(MAP_W, p.x)), Math.max(0, Math.min(760, p.y))];
  };
  const shown = drag ?? pin ?? OUTSIDE_MARK;
  const inside = !!pin;
  const shownInside = pointInPolygon(shown, CAMPUS_POLYGON);
  return (
    <>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${MAP_W} 760`}
        className="w-full cursor-crosshair touch-none rounded-lg bg-[#0d1424]"
        direction="ltr"
        onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); setDrag(toMap(e)); }}
        onPointerMove={(e) => drag && setDrag(toMap(e))}
        onPointerUp={(e) => { setPin(toMap(e)); setDrag(null); }}
      >
        <rect x={0} y={MAP_H} width={MAP_W} height={760 - MAP_H} fill="#2a1d12" />
        <text x={200} y={MAP_H + 75} fontSize="34" fill="#E8A317" textAnchor="middle" fontWeight="800">{t('presenter.outsideZone')}</text>
        <polygon points={CAMPUS_POLYGON.map((p) => p.join(',')).join(' ')} fill="rgba(34,160,107,.18)" stroke="#22A06B" strokeWidth={6} />
        {ZONES.map((z) => <rect key={z.id} x={z.x} y={z.y} width={z.w} height={z.h} rx={10} fill="rgba(255,255,255,.08)" />)}
        <g transform={`translate(${shown[0]} ${shown[1]})`} style={{ pointerEvents: 'none' }}>
          <circle r={34} fill={shownInside ? 'rgba(34,160,107,.25)' : 'rgba(232,163,23,.25)'} />
          <path d="M0 0 C -22 -30 -22 -62 0 -66 C 22 -62 22 -30 0 0 Z" transform="scale(1.2)" fill={shownInside ? '#22A06B' : '#E8A317'} stroke="#fff" strokeWidth={4} />
        </g>
      </svg>
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className={`flex items-center gap-1.5 ${inside ? 'text-success' : 'text-warning'}`}>
          <span className={`h-2 w-2 rounded-full ${inside ? 'bg-success' : 'bg-warning'}`} />
          {inside ? t('presenter.isInside') : t('presenter.isOutside')}
        </span>
        <span className="text-white/40">{t('presenter.dragPin')}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setPin(DEFAULT_PIN)} className={`rounded-lg px-2 py-2 text-xs font-bold transition ${inside ? 'bg-success text-white' : 'bg-white/10 hover:bg-white/15'}`}>{t('presenter.inside')}</button>
        <button type="button" onClick={() => setPin(null)} className={`rounded-lg px-2 py-2 text-xs font-bold transition ${!inside ? 'bg-warning text-navy-900' : 'bg-white/10 hover:bg-white/15'}`}>{t('presenter.outside')}</button>
      </div>
    </>
  );
}

/** Hidden presenter panel (Ctrl+Shift+D or 5 taps on the logo). Never shown to the client unless opened. */
export function PresenterPanel() {
  const { t } = useLocale();
  const nav = useNavigate();
  const open = useUI((s) => s.presenterOpen);
  const setOpen = useUI((s) => s.setPresenterOpen);
  const toggle = useUI((s) => s.togglePresenter);
  const toast = useUI((s) => s.toast);
  const resetDemo = useDemo((s) => s.resetDemo);
  const sim = useDemo((s) => s.sim);
  const engine = useEngine();
  const drag = useDragControls();
  const voice = useVoiceInfo();
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle]);

  const doReset = () => {
    try {
      localStorage.removeItem('ds-demo-data');
      sessionStorage.removeItem('ds-session');
    } catch {
      /* ignore */
    }
    resetDemo();
    useSession.setState({ studentId: FEATURED.studentId, teacherId: FEATURED.teacherId, guardianId: FEATURED.guardianId });
    setConfirm(false);
    toast(t('presenter.resetDone'));
  };

  const fire = (fn: () => void, label: string) => {
    fn();
    toast(t('presenter.fired', { what: label }), 'info');
  };

  const step = sim.storyStep;
  const TRIGGERS: { key: string; icon: ReactNode; fn: () => void }[] = [
    { key: 'trgSara', icon: <UserCheck size={14} />, fn: triggers.saraArrives },
    { key: 'trgRejected', icon: <ShieldX size={14} />, fn: triggers.checkInRejected },
    { key: 'trgBreak', icon: <Coffee size={14} />, fn: triggers.startBreak },
    { key: 'trgDismissal', icon: <DoorOpen size={14} />, fn: triggers.dismissal },
    { key: 'trgHomework', icon: <FileCheck2 size={14} />, fn: triggers.submitHomework },
    { key: 'trgMark', icon: <Star size={14} />, fn: triggers.publishMark },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          drag
          dragListener={false}
          dragControls={drag}
          dragMomentum={false}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="no-print fixed end-4 top-20 z-[80] flex max-h-[calc(100vh-6rem)] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy-900/95 text-white shadow-lift backdrop-blur"
          data-testid="presenter-panel"
        >
          <div onPointerDown={(e) => drag.start(e)} className="flex shrink-0 cursor-grab items-center gap-2 border-b border-white/10 px-3 py-2.5 active:cursor-grabbing">
            <GripHorizontal size={16} className="text-white/40" />
            <span className="flex-1 text-sm font-extrabold">{t('presenter.title')}</span>
            <span className="rounded-full bg-gold-500/15 px-2 py-0.5 text-[10px] font-bold text-gold-300">{t('presenter.onlyPresenter')}</span>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1 hover:bg-white/10" aria-label={t('common.close')}>
              <X size={16} />
            </button>
          </div>

          <div className="scrollbar-thin min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
            {/* Story mode */}
            <section className="rounded-xl bg-gradient-to-br from-gold-500/20 to-gold-500/5 p-3 ring-1 ring-gold-500/30">
              <div className="flex items-center justify-between text-xs font-bold text-gold-300">
                <span className="flex items-center gap-1.5"><BookOpenCheck size={14} /> {t('presenter.story')}</span>
                {step > 0 && <span>{step}/{STORY.length}</span>}
              </div>
              {step > 0 ? (
                <div className="mt-1.5">
                  <p className="text-sm font-extrabold">{t(`presenter.s${step}Title`)}</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-white/75" data-testid="story-caption">💬 {t(`presenter.s${step}Talk`)}</p>
                </div>
              ) : (
                <p className="mt-1.5 text-[12px] text-white/70">{t('presenter.storyIntro')}</p>
              )}
              <div className="mt-2.5 flex gap-2">
                {step > 1 && (
                  <button type="button" onClick={() => goToStep(step - 1, nav)} className="rounded-lg bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/15" aria-label={t('common.back')}>
                    <SkipBack size={14} className="flip-rtl" />
                  </button>
                )}
                {step < STORY.length ? (
                  <button type="button" onClick={() => goToStep(step + 1, nav)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gold-500 px-3 py-2 text-xs font-black text-navy-900 hover:bg-gold-400">
                    {step === 0 ? t('presenter.storyStart') : t('presenter.nextStep')} <SkipForward size={14} className="flip-rtl" />
                  </button>
                ) : (
                  <button type="button" onClick={() => goToStep(1, nav)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/15">
                    <RotateCcw size={14} /> {t('presenter.storyRestart')}
                  </button>
                )}
              </div>
            </section>

            {/* Clock */}
            <Section title={t('presenter.clock')} icon={<Clock size={14} />}>
              <div className="flex items-center gap-3">
                <span className="font-mono text-3xl font-black tabular-nums" dir="ltr" data-testid="sim-clock">{hm(sim.minutes)}</span>
                <button
                  type="button"
                  onClick={() => setPlaying(!sim.playing)}
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${sim.playing ? 'bg-white/15' : 'bg-gold-500 text-navy-900'}`}
                  aria-label={sim.playing ? t('presenter.pause') : t('presenter.play')}
                >
                  {sim.playing ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <div className="flex flex-1 justify-end gap-1">
                  {([1, 10, 60] as const).map((sp) => (
                    <button key={sp} type="button" onClick={() => setSpeed(sp)} className={`rounded-md px-2 py-1 text-[11px] font-black ${sim.speed === sp ? 'bg-teal-600 text-white' : 'bg-white/10 text-white/70'}`}>{sp}×</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {JUMPS.map((j) => (
                  <button key={j.key} type="button" onClick={() => jumpTo(j.time)} className="rounded-lg bg-white/10 px-1 py-1.5 text-center text-[10.5px] font-bold leading-tight hover:bg-white/15">
                    {t(`presenter.jump_${j.key}`)}
                    <span className="block font-mono text-white/50" dir="ltr">{j.time}</span>
                  </button>
                ))}
              </div>
              <p className="text-[10.5px] text-white/40">
                {engine.isOwner ? t('presenter.ownerThis') : t('presenter.ownerOther')} · {t('presenter.tabs', { n: engine.tabs })}
              </p>
            </Section>

            {/* Location simulator */}
            <Section title={t('presenter.location')} icon={<MapPin size={14} />}>
              <LocationPicker />
            </Section>

            {/* Triggers */}
            <Section title={t('presenter.triggers')} icon={<Zap size={14} />}>
              <div className="grid grid-cols-2 gap-1.5">
                {TRIGGERS.map((tr) => (
                  <button key={tr.key} type="button" onClick={() => fire(tr.fn, t(`presenter.${tr.key}`))} className="flex items-center gap-1.5 rounded-lg bg-white/10 px-2 py-2 text-start text-[11px] font-bold hover:bg-white/15">
                    {tr.icon}
                    <span className="flex-1">{t(`presenter.${tr.key}`)}</span>
                  </button>
                ))}
              </div>
            </Section>

            {voice.checked && !voice.hasArabic && (
              <div className="flex gap-2 rounded-xl bg-warning/15 p-2.5 text-[11px] leading-relaxed text-warning">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <span>{t('presenter.noArabicVoice')}</span>
              </div>
            )}
            {voice.hasArabic && (
              <div className="flex items-center gap-2 text-[11px] text-white/50"><Volume2 size={13} className="text-success" /> {t('presenter.voiceOk', { name: voice.voiceName })}</div>
            )}

            {confirm ? (
              <div className="rounded-xl bg-danger/15 p-3">
                <p className="mb-2 text-sm font-bold">{t('presenter.resetConfirm')}</p>
                <div className="flex gap-2">
                  <Button variant="danger" size="sm" onClick={doReset}>{t('presenter.reset')}</Button>
                  <Button variant="ghost" size="sm" className="text-white/70 hover:bg-white/10 hover:text-white" onClick={() => setConfirm(false)}>{t('common.cancel')}</Button>
                </div>
              </div>
            ) : (
              <Button variant="outlineDark" size="sm" className="w-full" icon={<RotateCcw size={15} />} onClick={() => setConfirm(true)}>
                {t('presenter.reset')}
              </Button>
            )}
            <p className="text-center text-[10.5px] text-white/35">{t('presenter.hint')}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
