import { Eraser } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const COLORS = ['#1B2A44', '#FF4F8B', '#1E8FA5', '#22A06B', '#DA9A2B'];

/** Simple finger/stylus drawing canvas. Emits a small PNG data URL after each stroke. */
export function DrawPad({ onChange, clearLabel, initial }: { onChange: (dataUrl: string | undefined) => void; clearLabel: string; initial?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<[number, number] | null>(null);
  const [color, setColor] = useState(COLORS[0]);
  const [empty, setEmpty] = useState(!initial);

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 480, 300);
    if (initial) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, 480, 300);
      img.src = initial;
    }
  }, [initial]);

  const pos = (e: React.PointerEvent): [number, number] => {
    const r = ref.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 480, ((e.clientY - r.top) / r.height) * 300];
  };
  const down = (e: React.PointerEvent) => {
    drawing.current = true;
    last.current = pos(e);
    ref.current?.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const ctx = ref.current!.getContext('2d')!;
    const p = pos(e);
    ctx.strokeStyle = color;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(...(last.current ?? p));
    ctx.lineTo(...p);
    ctx.stroke();
    last.current = p;
  };
  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    setEmpty(false);
    onChange(ref.current!.toDataURL('image/png'));
  };
  const clear = () => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 480, 300);
    setEmpty(true);
    onChange(undefined);
  };

  return (
    <div>
      <canvas
        ref={ref}
        width={480}
        height={300}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        className={`aspect-[8/5] w-full touch-none rounded-3xl border-4 border-dashed bg-white ${empty ? 'border-line' : 'border-teal-500'}`}
      />
      <div className="mt-3 flex items-center gap-2">
        {COLORS.map((c) => (
          <button key={c} type="button" onClick={() => setColor(c)} className={`h-11 w-11 rounded-full shadow-kid ${color === c ? 'ring-4 ring-gold-500' : ''}`} style={{ background: c }} aria-label={c} />
        ))}
        <button type="button" onClick={clear} className="ms-auto flex h-12 items-center gap-2 rounded-2xl bg-white px-4 font-black text-ink-soft shadow-kid">
          <Eraser size={20} /> {clearLabel}
        </button>
      </div>
    </div>
  );
}
