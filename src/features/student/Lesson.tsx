import { DndContext, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { motion, useAnimationControls } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DRAG_TARGETS, LESSON, MATCH_PAIRS, MCQ } from '@/data/lesson';
import { createRng } from '@/lib/prng';
import { speakShort } from '@/lib/tts';
import { useLocale } from '@/lib/useLocale';
import { learningService } from '@/services';
import { useUI } from '@/store/ui';
import { KidButton } from './kit';
import { useStudent } from './StudentLayout';

type OnResult = (correct: boolean) => void;

// ---------------------------------------------------------------- 1. drag letter → picture
function LetterChip({ id, letter, placed }: { id: string; letter: string; placed: boolean }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id, disabled: placed });
  return (
    <button
      type="button"
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{ transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined, zIndex: isDragging ? 30 : undefined }}
      className={`flex h-24 w-24 touch-none items-center justify-center rounded-3xl text-6xl font-black shadow-kid transition-[opacity,box-shadow] ${placed ? 'opacity-25' : 'cursor-grab bg-kid-coral text-white active:cursor-grabbing'} ${isDragging ? 'scale-110 shadow-lift' : ''}`}
    >
      {letter}
    </button>
  );
}

function PictureTarget({ id, emoji, word, filled, wrongTick }: { id: string; emoji: string; word: string; filled: string | null; wrongTick: number }) {
  const { isOver, setNodeRef } = useDroppable({ id });
  const controls = useAnimationControls();
  useEffect(() => {
    if (wrongTick) void controls.start({ x: [0, -12, 12, -8, 8, 0], transition: { duration: 0.45 } });
  }, [wrongTick, controls]);
  return (
    <motion.div
      ref={setNodeRef}
      animate={controls}
      className={`flex flex-col items-center gap-2 rounded-[28px] border-4 border-dashed p-4 transition ${filled ? 'border-success bg-success-soft' : isOver ? 'border-gold-500 bg-gold-100' : 'border-line bg-white'}`}
    >
      <span className="text-7xl">{emoji}</span>
      <span className="text-lg font-black text-ink-soft">{word}</span>
      <span className={`flex h-16 w-16 items-center justify-center rounded-2xl text-4xl font-black ${filled ? 'bg-success text-white' : 'bg-bg text-ink-mute'}`}>{filled ?? '؟'}</span>
    </motion.div>
  );
}

function DragLetterExercise({ onResult, onDone }: { onResult: OnResult; onDone: () => void }) {
  const { t, l } = useLocale();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(TouchSensor, { activationConstraint: { delay: 50, tolerance: 6 } }));
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [wrong, setWrong] = useState<Record<string, number>>({});
  const letters = useMemo(() => createRng(7).shuffle(DRAG_TARGETS), []);

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over) return;
    const letterOf = DRAG_TARGETS.find((d) => `L-${d.id}` === e.active.id)!.letter;
    const target = DRAG_TARGETS.find((d) => d.id === e.over!.id)!;
    if (placed[target.id]) return;
    if (target.letter === letterOf) {
      const next = { ...placed, [target.id]: letterOf };
      setPlaced(next);
      onResult(true);
      if (Object.keys(next).length === DRAG_TARGETS.length) setTimeout(onDone, 1200);
    } else {
      setWrong((w) => ({ ...w, [target.id]: (w[target.id] ?? 0) + 1 }));
      onResult(false);
    }
  };

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <p className="mb-4 text-center text-xl font-black text-ink-soft">{t('student.dragHint')}</p>
      <div className="mb-6 flex justify-center gap-4" dir="rtl">
        {letters.map((d) => (
          <LetterChip key={d.id} id={`L-${d.id}`} letter={d.letter} placed={Object.values(placed).includes(d.letter)} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-4">
        {DRAG_TARGETS.map((d) => (
          <PictureTarget key={d.id} id={d.id} emoji={d.emoji} word={l(d.word)} filled={placed[d.id] ?? null} wrongTick={wrong[d.id] ?? 0} />
        ))}
      </div>
    </DndContext>
  );
}

// ---------------------------------------------------------------- 2. match pairs
function MatchExercise({ onResult, onDone }: { onResult: OnResult; onDone: () => void }) {
  const { t } = useLocale();
  const groups = useMemo(() => createRng(11).shuffle(MATCH_PAIRS), []);
  const [sel, setSel] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [shake, setShake] = useState<{ id: string; n: number } | null>(null);
  const COLORS = ['#FF7EB6', '#4CC9F0', '#8BD346', '#9B6DFF'];

  const pickGroup = (id: string) => {
    if (!sel || matched.includes(id)) return;
    if (sel === id) {
      const next = [...matched, id];
      setMatched(next);
      setSel(null);
      onResult(true);
      if (next.length === MATCH_PAIRS.length) setTimeout(onDone, 1200);
    } else {
      setShake({ id, n: (shake?.n ?? 0) + 1 });
      onResult(false);
    }
  };

  return (
    <div>
      <p className="mb-4 text-center text-xl font-black text-ink-soft">{t('student.matchHint')}</p>
      <div className="grid grid-cols-2 gap-6">
        <div className="flex flex-col gap-3">
          {MATCH_PAIRS.map((p) => {
            const done = matched.includes(p.id);
            const color = COLORS[MATCH_PAIRS.indexOf(p)];
            return (
              <motion.button
                key={p.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                disabled={done}
                onClick={() => setSel(p.id)}
                className={`flex h-20 items-center justify-center rounded-3xl font-en text-5xl font-black shadow-kid transition ${sel === p.id ? 'ring-8 ring-gold-500/50' : ''}`}
                style={{ background: done ? color : sel === p.id ? '#FFC93C' : '#fff', color: done ? '#fff' : '#1B2A44' }}
              >
                {p.n} {done && '✓'}
              </motion.button>
            );
          })}
        </div>
        <div className="flex flex-col gap-3">
          {groups.map((g) => {
            const done = matched.includes(g.id);
            const color = COLORS[MATCH_PAIRS.findIndex((p) => p.id === g.id)];
            return (
              <motion.button
                key={g.id + (shake?.id === g.id ? shake.n : '')}
                type="button"
                whileTap={{ scale: 0.95 }}
                animate={shake?.id === g.id ? { x: [0, -12, 12, -8, 8, 0] } : {}}
                transition={{ duration: 0.45 }}
                disabled={done}
                onClick={() => pickGroup(g.id)}
                className="flex h-20 items-center justify-center gap-1 rounded-3xl border-4 bg-white text-4xl shadow-kid"
                style={{ borderColor: done ? color : 'transparent', background: done ? `${color}22` : '#fff' }}
                dir="ltr"
              >
                {Array.from({ length: g.n }, (_, i) => <span key={i}>{g.emoji}</span>)}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- 3. multiple choice with pictures
function McqExercise({ onResult, onDone }: { onResult: OnResult; onDone: () => void }) {
  const { t, l } = useLocale();
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const q = MCQ[qi];

  const choose = (i: number) => {
    if (picked !== null) return;
    if (q.options[i].correct) {
      setPicked(i);
      onResult(true);
      setTimeout(() => {
        if (qi === MCQ.length - 1) onDone();
        else {
          setQi(qi + 1);
          setPicked(null);
        }
      }, 1100);
    } else {
      setShakeTick((n) => n + 1);
      onResult(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <p className="mb-1 text-center text-lg font-black text-ink-soft">{t('student.mcqHint')}</p>
      <div className="mb-6 flex items-center gap-3">
        <h3 className="text-4xl font-black text-navy-800">{l(q.prompt)}</h3>
        <button type="button" onClick={() => speakShort(q.speak)} className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-600 text-white shadow-kid" aria-label={t('student.listen')}>
          <Volume2 size={26} />
        </button>
      </div>
      <motion.div key={shakeTick} animate={shakeTick ? { x: [0, -12, 12, -8, 8, 0] } : {}} transition={{ duration: 0.45 }} className="grid w-full max-w-2xl grid-cols-3 gap-5">
        {q.options.map((o, i) => (
          <motion.button
            key={q.id + i}
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={() => choose(i)}
            className={`flex aspect-square items-center justify-center rounded-[32px] border-4 bg-white text-8xl shadow-kid transition ${picked === i ? 'border-success bg-success-soft' : 'border-transparent'}`}
          >
            {o.emoji}
          </motion.button>
        ))}
      </motion.div>
      <div className="mt-5 flex gap-2">
        {MCQ.map((m, i) => <span key={m.id} className={`h-3 w-8 rounded-full ${i < qi || (i === qi && picked !== null) ? 'bg-success' : i === qi ? 'bg-gold-500' : 'bg-line'}`} />)}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- lesson shell
export function LessonPage() {
  const { t, l } = useLocale();
  const student = useStudent();
  const celebrate = useUI((s) => s.celebrate);
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [earned, setEarned] = useState(0);
  const [round, setRound] = useState(0);
  const total = LESSON.blocks.length;

  const onResult: OnResult = (correct) => {
    if (correct) {
      setEarned((n) => n + 1);
      void learningService.awardStars(student.id, 1);
      celebrate(t('student.correct'));
    }
  };
  const next = () => {
    if (step === total - 1) {
      setStep(total);
      void learningService.awardBadge(student.id, 'lesson');
    } else setStep(step + 1);
  };
  const block = LESSON.blocks[step];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black text-navy-800 md:text-3xl">🧩 {l(LESSON.title)}</h1>
        <div className="flex items-center gap-2">
          {LESSON.blocks.map((b, i) => (
            <span key={b.id} className={`flex h-10 w-10 items-center justify-center rounded-full font-en text-lg font-black ${i < step ? 'bg-success text-white' : i === step ? 'bg-gold-500 text-navy-900' : 'bg-white text-ink-mute'} shadow-kid`}>
              {i < step ? '✓' : i + 1}
            </span>
          ))}
          <span className="ms-2 rounded-full bg-kid-sun px-4 py-2 font-black text-navy-900 shadow-kid">⭐ +{earned}</span>
        </div>
      </div>

      {step < total ? (
        <motion.div key={`${round}-${step}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} className="rounded-[32px] bg-white/70 p-5 shadow-kid md:p-7">
          <div className="mb-2 text-center text-sm font-black uppercase tracking-wide text-gold-600">{t('student.exercise', { n: step + 1, total })} · {l(block.title)}</div>
          {block.kind === 'drag_letter' && <DragLetterExercise onResult={onResult} onDone={next} />}
          {block.kind === 'match_pairs' && <MatchExercise onResult={onResult} onDone={next} />}
          {block.kind === 'mcq_picture' && <McqExercise onResult={onResult} onDone={next} />}
        </motion.div>
      ) : (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-4 rounded-[32px] bg-white p-10 text-center shadow-kid">
          <motion.div animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="text-8xl">🏆</motion.div>
          <h2 className="text-4xl font-black text-navy-800">{t('student.lessonDone')}</h2>
          <p className="text-xl font-bold text-ink-soft">{t('student.lessonDoneSub', { n: earned })}</p>
          <div className="flex gap-3">
            <KidButton color="#1E8FA5" onClick={() => { setStep(0); setEarned(0); setRound((r) => r + 1); }}>{t('student.restart')}</KidButton>
            <KidButton color="#DA9A2B" onClick={() => nav('/student/rewards')}>⭐ {t('student.stars')}</KidButton>
          </div>
        </motion.div>
      )}
    </div>
  );
}
