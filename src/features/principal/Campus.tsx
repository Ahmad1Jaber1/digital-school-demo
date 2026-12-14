import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Radio, ShieldCheck, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ID, Student } from '@/types';
import { KidAvatar } from '@/components/ui/Avatar';
import { Card, CardHeader, Chip, EmptyState, SectionTitle, SimBadge } from '@/components/ui/misc';
import { CAMPUS_POLYGON, MAP_H, MAP_W, ZONES, zoneById, type Zone, type ZoneKind } from '@/data/floorplan';
import { FEATURED } from '@/data/seed';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { useSimClock } from '@/lib/useSim';
import { CLASS_CHART_COLOR, CLASS_ORDER } from './hooks';

const FILL: Record<ZoneKind, string> = {
  classroom: '#FFF8EB',
  playground: '#E6F5EC',
  garden: '#EAF5E1',
  canteen: '#FFEFF3',
  teachers: '#EEF2F8',
  corridor: '#F3F5F9',
  gate: '#FBF0DC',
};
const STROKE: Record<ZoneKind, string> = {
  classroom: '#E9C88A',
  playground: '#9FD6B6',
  garden: '#B5DB9C',
  canteen: '#F3B5C5',
  teachers: '#C5D0E0',
  corridor: '#D7DEE8',
  gate: '#DA9A2B',
};

const DOT = 22; // grid pitch of student dots inside a zone
const HEADER = 40; // reserved for the zone label

/** Stable positions for N dots in a zone (grid, below the label). */
function slotPosition(z: Zone, i: number): [number, number] {
  if (z.h < HEADER + DOT + 8) {
    // thin zones (corridor): one row to the side of the label
    const cols = Math.max(1, Math.floor((z.w - 140) / DOT));
    return [z.x + 130 + DOT / 2 + (i % cols) * DOT, z.y + z.h / 2];
  }
  const cols = Math.max(1, Math.floor((z.w - 20) / DOT));
  const rows = Math.max(1, Math.floor((z.h - HEADER - 8) / DOT));
  const k = i % (cols * rows); // overflow wraps (only possible far beyond seeded counts)
  const c = k % cols;
  const r = Math.floor(k / cols);
  return [z.x + 10 + DOT / 2 + c * DOT, z.y + HEADER + DOT / 2 + r * DOT];
}

const GATE = zoneById('gate')!;
const GATE_POS: [number, number] = [GATE.x + GATE.w / 2, GATE.y + GATE.h];

export function Campus() {
  const { t, l } = useLocale();
  const clock = useSimClock();
  const students = useDemo((s) => s.students);
  const classes = useDemo((s) => s.classes);
  const presence = useDemo((s) => s.presence);
  const [selected, setSelected] = useState<ID>('room-2');
  const [hover, setHover] = useState<ID | null>(null);

  // Privacy rule: only students *inside* the campus are placed on the map.
  const byZone = useMemo(() => {
    const m = new Map<ID, Student[]>();
    const order = (s: Student) => CLASS_ORDER.indexOf(s.classId) * 100 + Number(s.id.slice(-2));
    for (const s of [...students].sort((a, b) => order(a) - order(b))) {
      const p = presence[s.id];
      if (!p || p === 'not_arrived' || p === 'left' || !zoneById(p)) continue;
      m.set(p, [...(m.get(p) ?? []), s]);
    }
    return m;
  }, [students, presence]);

  const dots = useMemo(() => {
    const out: { s: Student; x: number; y: number }[] = [];
    for (const [zid, list] of byZone) {
      const z = zoneById(zid)!;
      list.forEach((s, i) => {
        const [x, y] = slotPosition(z, i);
        out.push({ s, x, y });
      });
    }
    return out;
  }, [byZone]);

  const onCampus = dots.length;
  const notArrived = students.filter((s) => (presence[s.id] ?? 'not_arrived') === 'not_arrived').length;
  const left = students.filter((s) => presence[s.id] === 'left').length;
  const kindCount = (kind: ZoneKind) => ZONES.filter((z) => z.kind === kind).reduce((n, z) => n + (byZone.get(z.id)?.length ?? 0), 0);

  const homeroom = (zid: ID) => classes.find((c) => c.roomId === zid);
  const zoneLabel = (z: Zone) => {
    const n = byZone.get(z.id)?.length ?? 0;
    const cls = homeroom(z.id);
    if (cls) return `${cls.code}: ${n}/${students.filter((s) => s.classId === cls.id).length}`;
    return String(n);
  };

  const sel = zoneById(selected) ?? ZONES[0];
  const selList = byZone.get(sel.id) ?? [];
  const selClass = homeroom(sel.id);
  const awayFromRoom = selClass ? students.filter((s) => s.classId === selClass.id && presence[s.id] !== sel.id && presence[s.id] !== 'not_arrived' && presence[s.id] !== 'left' && presence[s.id]) : [];

  return (
    <div>
      <SectionTitle
        title={<span className="flex items-center gap-3">{t('principal.campusTitle')} <SimBadge /></span>}
        subtitle={t('principal.campusSub')}
        action={
          <span className="inline-flex items-center gap-2 rounded-full bg-navy-800 px-4 py-2 text-sm font-bold text-white">
            <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" /></span>
            {t('principal.live')} · <Clock size={14} /> <span dir="ltr">{clock.label}</span>
          </span>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Chip tone="navy">🏫 {t('principal.onCampus')}: {onCampus}</Chip>
        <Chip tone="gold">📚 {t('principal.inClass')}: {kindCount('classroom')}</Chip>
        <Chip tone="success">⚽ {t('principal.inPlayground')}: {kindCount('playground') + kindCount('garden')}</Chip>
        <Chip tone="info">🍎 {t('principal.inCanteen')}: {kindCount('canteen')}</Chip>
        <Chip tone="neutral">🕒 {t('principal.notArrived')}: {notArrived}</Chip>
        <Chip tone="neutral">🏠 {t('principal.leftSchool')}: {left}</Chip>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <Card className="overflow-hidden p-3 sm:p-4">
          <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="h-auto w-full select-none" direction="ltr" role="img" aria-label={t('principal.campusTitle')}>
            <defs>
              <pattern id="campus-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M20 0H0V20" fill="none" stroke="#E9EDF3" strokeWidth="1" />
              </pattern>
            </defs>
            <rect x="0" y="0" width={MAP_W} height={MAP_H} fill="#F7F9FC" />
            <polygon points={CAMPUS_POLYGON.map((p) => p.join(',')).join(' ')} fill="url(#campus-grid)" stroke="#1B2A44" strokeWidth="3" strokeDasharray="10 6" strokeLinejoin="round" />
            <text x={50} y={32} fontSize="13" fontWeight="800" fill="#6B778C">{t('principal.geofence')}</text>

            {ZONES.map((z) => {
              const active = z.id === selected;
              const hovered = z.id === hover;
              const cls = homeroom(z.id);
              const label = zoneLabel(z);
              const pillW = Math.max(30, label.length * 8 + 16);
              return (
                <g
                  key={z.id}
                  onClick={() => setSelected(z.id)}
                  onMouseEnter={() => setHover(z.id)}
                  onMouseLeave={() => setHover(null)}
                  className="cursor-pointer"
                  role="button"
                  aria-label={l(z.name)}
                >
                  <rect
                    x={z.x} y={z.y} width={z.w} height={z.h} rx={14}
                    fill={FILL[z.kind]}
                    stroke={active ? '#1B2A44' : hovered ? '#DA9A2B' : STROKE[z.kind]}
                    strokeWidth={active ? 3 : 2}
                  />
                  {cls && <rect x={z.x} y={z.y} width={6} height={z.h} rx={3} fill={CLASS_CHART_COLOR[cls.id] ?? cls.color} />}
                  <text x={z.x + 14} y={z.y + 24} fontSize="14" fontWeight="800" fill="#1B2A44">{z.emoji} {l(z.name)}</text>
                  {z.kind !== 'corridor' && (
                    <g>
                      <rect x={z.x + z.w - pillW - 8} y={z.y + z.h - 26} width={pillW} height={20} rx={10} fill={cls ? '#1B2A44' : '#FFFFFF'} stroke={cls ? 'none' : '#D7DEE8'} />
                      <text x={z.x + z.w - 8 - pillW / 2} y={z.y + z.h - 12} fontSize="12" fontWeight="800" textAnchor="middle" fill={cls ? '#FFFFFF' : '#1B2A44'}>{label}</text>
                    </g>
                  )}
                </g>
              );
            })}

            <AnimatePresence>
              {dots.map(({ s, x, y }) => {
                const featured = s.id === FEATURED.studentId;
                const color = CLASS_CHART_COLOR[s.classId] ?? '#1E8FA5';
                return (
                  <motion.g
                    key={s.id}
                    initial={{ x: GATE_POS[0], y: GATE_POS[1], opacity: 0 }}
                    animate={{ x, y, opacity: 1 }}
                    exit={{ x: GATE_POS[0], y: GATE_POS[1] + 10, opacity: 0 }}
                    transition={{ duration: 1.4, ease: 'easeInOut', delay: (Number(s.id.slice(-2)) % 8) * 0.06 }}
                    style={{ pointerEvents: 'none' }}
                  >
                    {featured && <circle r={14} fill="none" stroke="#DA9A2B" strokeWidth={2.5} className="animate-pulse" />}
                    <circle r={featured ? 9.5 : 8.5} fill={color} stroke="#FFFFFF" strokeWidth={2} />
                    <title>{l(s.name)}</title>
                  </motion.g>
                );
              })}
            </AnimatePresence>
          </svg>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-3 text-xs font-bold text-ink-soft">
            <span className="text-ink-mute">{t('principal.legend')}:</span>
            {CLASS_ORDER.map((id) => {
              const c = classes.find((x) => x.id === id);
              return c ? <span key={id} className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border-2 border-white shadow" style={{ background: CLASS_CHART_COLOR[id] }} />{c.code}</span> : null;
            })}
            <span className="inline-flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-full border-2 border-gold-500" />{t('principal.featuredChild')}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0 w-6 border-t-2 border-dashed border-navy-800" />{t('principal.geofence')}</span>
          </div>
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700">
            <ShieldCheck size={15} className="mt-0.5 shrink-0" />
            {t('principal.trackingFootnote')}
          </p>
        </Card>

        <Card className="flex max-h-[760px] flex-col">
          <CardHeader
            title={<span>{sel.emoji} {l(sel.name)}</span>}
            subtitle={selClass ? `${l(selClass.name)}` : t('principal.zoneNow', { n: selList.length })}
            icon={<Users size={18} />}
            action={<span className="rounded-full bg-navy-800 px-3 py-1 text-sm font-black text-white">{selList.length}</span>}
          />
          <div className="scrollbar-thin mt-3 min-h-0 flex-1 overflow-y-auto px-5 pb-5">
            {selList.length === 0 ? (
              <EmptyState emoji={sel.emoji} title={t('principal.zoneEmpty')} hint={t('principal.zoneEmptyHint')} />
            ) : (
              <ul className="space-y-1.5">
                {selList.map((s) => (
                  <li key={s.id}>
                    <Link to={`/principal/students/${s.id}`} className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-bg">
                      <KidAvatar spec={s.avatar} size={36} ring={s.id === FEATURED.studentId ? '#DA9A2B' : undefined} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-navy-800">{l(s.name)}</span>
                        <span className="text-xs text-ink-mute">{classes.find((c) => c.id === s.classId)?.code}</span>
                      </span>
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: CLASS_CHART_COLOR[s.classId] }} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {awayFromRoom.length > 0 && (
              <div className="mt-4 rounded-xl bg-bg p-3">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-ink-soft"><Radio size={13} /> {t('principal.awayFromRoom', { n: awayFromRoom.length })}</p>
                <div className="flex flex-wrap gap-1.5">
                  {[...new Set(awayFromRoom.map((s) => presence[s.id]))].map((zid) => {
                    const z = zoneById(zid);
                    return <button type="button" key={zid} onClick={() => setSelected(zid)} className="chip bg-white text-navy-800 hover:bg-gold-100">{z?.emoji} {z ? l(z.name) : zid}: {awayFromRoom.filter((s) => presence[s.id] === zid).length}</button>;
                  })}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
