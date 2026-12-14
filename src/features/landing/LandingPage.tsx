import { motion } from 'framer-motion';
import {
  ArrowLeft, BellRing, BookOpenCheck, Building2, CalendarCheck2, ClipboardCheck, Leaf, Map, MapPinned, MessageSquareHeart,
  Play, Presentation, ShieldCheck, Smile, Sparkles, Users, Wallet, Wifi,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { goToStep } from '@/simulation/story';
import { useNavigate } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { LangToggle } from '@/components/layout/LangToggle';
import { Button } from '@/components/ui/Button';
import { KidAvatar } from '@/components/ui/Avatar';
import { SimBadge } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { FEATURED } from '@/data/seed';
import { ZONES } from '@/data/floorplan';
import type { Role } from '@/types';

const ROLE_CARDS: { role: Role; icon: LucideIcon; color: string; soft: string }[] = [
  { role: 'parent', icon: Users, color: '#1E8FA5', soft: '#E6F4F7' },
  { role: 'student', icon: Smile, color: '#FF7EB6', soft: '#FFE5EF' },
  { role: 'teacher', icon: Presentation, color: '#9B6DFF', soft: '#EFE6FF' },
  { role: 'principal', icon: Building2, color: '#DA9A2B', soft: '#FBF0DC' },
];

const WHY: { key: string; icon: LucideIcon }[] = [
  { key: 'why1', icon: BookOpenCheck },
  { key: 'why2', icon: MapPinned },
  { key: 'why3', icon: Map },
  { key: 'why4', icon: ClipboardCheck },
  { key: 'why5', icon: MessageSquareHeart },
  { key: 'why6', icon: Wallet },
];

function Float({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: [0, -8, 0] }}
      transition={{ opacity: { duration: 0.6, delay }, y: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay } }}
    >
      {children}
    </motion.div>
  );
}

/** Hero visual: floating snapshots of the four connected apps. */
function HeroVisual() {
  const { t, l } = useLocale();
  const sara = useDemo((s) => s.students.find((x) => x.id === FEATURED.studentId));
  const dots = [
    [300, 120], [330, 150], [360, 110], [390, 160], [310, 175], [345, 190], [400, 125], [280, 150],
    [700, 380], [740, 420], [780, 360], [820, 450], [860, 400], [720, 470],
    [120, 130], [160, 170], [190, 110], [520, 130], [560, 170], [590, 110],
  ];
  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-[560px]">
      {/* mini campus */}
      <Float delay={0.1} className="absolute inset-x-[6%] top-[10%]">
        <div className="rounded-3xl border border-white/10 bg-navy-800/80 p-3 shadow-lift backdrop-blur">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-xs font-bold text-white/70">{t('nav.campus')}</span>
            <SimBadge dark />
          </div>
          <svg viewBox="40 40 920 560" className="w-full">
            {ZONES.map((z) => (
              <rect
                key={z.id}
                x={z.x}
                y={z.y}
                width={z.w}
                height={z.h}
                rx={14}
                fill={z.kind === 'playground' ? '#1E8FA5' : z.kind === 'garden' ? '#22A06B' : z.kind === 'corridor' ? '#24365A' : '#2D3A4D'}
                fillOpacity={z.kind === 'playground' || z.kind === 'garden' ? 0.35 : 1}
                stroke={z.id === 'room-2' ? '#DA9A2B' : 'rgba(255,255,255,.08)'}
                strokeWidth={z.id === 'room-2' ? 4 : 2}
              />
            ))}
            {dots.map(([x, y], i) => (
              <motion.circle
                key={i}
                cx={x}
                cy={y}
                r={11}
                fill={i % 3 === 0 ? '#FF7EB6' : i % 3 === 1 ? '#4CC9F0' : '#FFC93C'}
                stroke="#141C2E"
                strokeWidth={3}
                animate={{ x: [0, i % 2 ? 14 : -12, 0], y: [0, i % 3 ? 10 : -8, 0] }}
                transition={{ duration: 4 + (i % 4), repeat: Infinity, ease: 'easeInOut' }}
              />
            ))}
          </svg>
        </div>
      </Float>
      {/* class counter */}
      <Float delay={0.5} className="absolute -start-2 bottom-[16%] sm:-start-6">
        <div className="flex items-center gap-3 rounded-2xl bg-gold-500 px-4 py-3 text-navy-900 shadow-gold">
          <CalendarCheck2 size={22} />
          <span className="text-sm font-black" dir="auto">{t('landing.heroClass')}</span>
        </div>
      </Float>
      {/* parent notification */}
      <Float delay={0.9} className="absolute -end-2 -top-8 sm:-end-6">
        <div className="flex max-w-[260px] items-center gap-3 rounded-2xl border border-white/15 bg-white/95 px-3.5 py-3 shadow-lift">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white"><BellRing size={18} /></span>
          <span className="text-xs font-bold leading-snug text-navy-800">{t('landing.heroNotif')}</span>
        </div>
      </Float>
      {/* child tablet snippet */}
      <Float delay={1.3} className="absolute bottom-0 end-[4%]">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-3.5 py-3 shadow-lift">
          {sara && <KidAvatar spec={sara.avatar} size={46} />}
          <div>
            <div className="text-sm font-black text-navy-800">{sara ? t('student.greetingMorning', { name: l(sara.name).split(' ')[0] }) : ''}</div>
            <div className="flex items-center gap-1 text-xs font-bold text-gold-600">⭐ 37 <span className="rounded-full bg-success-soft px-2 py-0.5 text-[10px] text-success">{t('landing.heroStars')}</span></div>
          </div>
        </div>
      </Float>
    </div>
  );
}

export function LandingPage() {
  const { t, l } = useLocale();
  const nav = useNavigate();
  const tenant = useDemo((s) => s.tenant);
  const counts = {
    students: useDemo((s) => s.students.length),
    teachers: useDemo((s) => s.teachers.length),
    classes: useDemo((s) => s.classes.length),
  };

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="min-h-screen bg-bg">
      {/* top bar — slate header like the AL-JADRIYA site */}
      <header className="sticky top-0 z-40 bg-slate-700/95 text-white backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Logo tone="light" size="md" />
          <nav className="ms-6 hidden items-center gap-6 text-sm font-bold text-white/75 md:flex">
            <button type="button" className="hover:text-gold-300" onClick={() => scrollTo('roles')}>{t('landing.navRoles')}</button>
            <button type="button" className="hover:text-gold-300" onClick={() => scrollTo('why')}>{t('landing.navWhy')}</button>
            <button type="button" className="hover:text-gold-300" onClick={() => scrollTo('story')}>{t('landing.navStory')}</button>
          </nav>
          <div className="ms-auto flex items-center gap-2">
            <LangToggle />
            <Button size="sm" upper className="hidden sm:inline-flex" onClick={() => nav('/closing')}>{t('landing.contact')}</Button>
          </div>
        </div>
      </header>

      {/* hero */}
      <section className="dot-grid relative overflow-hidden bg-navy-900 text-white">
        <div className="pointer-events-none absolute -top-32 start-[-10%] h-[28rem] w-[28rem] rounded-full bg-gold-500/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-[-30%] end-[-10%] h-[30rem] w-[30rem] rounded-full bg-teal-600/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3.5 py-1.5 text-xs font-bold text-gold-300">
              <Sparkles size={14} /> {t('landing.eyebrow')}
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="text-5xl font-black leading-[1.1] text-white sm:text-6xl lg:text-7xl">
              {t('landing.title1')}
              <span className="mt-2 block text-gold-500">{t('landing.title2')}</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              {t('landing.subtitle')}
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="xl" upper icon={<Play size={20} className="fill-current flip-rtl" />} onClick={() => goToStep(1, nav)}>
                {t('landing.startDemo')}
              </Button>
              <Button size="xl" variant="outlineDark" onClick={() => scrollTo('roles')}>
                {t('landing.chooseRole')}
              </Button>
            </motion.div>
            <div className="mt-8 flex items-center gap-3 text-sm text-white/60">
              <SchoolBadge size={34} />
              <span>
                <span className="font-bold text-white">{l(tenant.name)}</span> · {t('app.presentedBy')}
              </span>
            </div>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* value strip */}
      <section className="relative z-10 mx-auto -mt-8 max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-line shadow-lift md:grid-cols-4">
          {[
            { icon: Leaf, k: 'Paperless' },
            { icon: Wifi, k: 'Live' },
            { icon: ShieldCheck, k: 'Safe' },
            { icon: BookOpenCheck, k: 'Arabic' },
          ].map(({ icon: Icon, k }) => (
            <div key={k} className="flex items-start gap-3 bg-white p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-100 text-gold-700"><Icon size={22} /></span>
              <div>
                <div className="font-black text-navy-800">{t(`landing.value${k}`)}</div>
                <div className="text-xs leading-relaxed text-ink-soft">{t(`landing.value${k}Desc`)}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* role cards */}
      <section id="roles" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 md:py-20">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-black text-navy-800 md:text-4xl">{t('landing.chooseRole')}</h2>
          <p className="mt-2 text-ink-soft">{t('landing.chooseRoleSub')}</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ROLE_CARDS.map(({ role, icon: Icon, color, soft }, i) => (
            <motion.button
              key={role}
              type="button"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -6 }}
              onClick={() => nav(`/login/${role}`)}
              className="group relative flex flex-col items-start overflow-hidden rounded-3xl border border-line bg-white p-6 text-start shadow-card transition hover:border-gold-500 hover:shadow-lift"
            >
              <span className="absolute -end-10 -top-10 h-32 w-32 rounded-full opacity-60 transition group-hover:scale-125" style={{ background: soft }} />
              <span className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-card" style={{ background: color }}>
                <Icon size={30} />
              </span>
              <span className="relative text-2xl font-black text-navy-800">{t(`roles.${role}`)}</span>
              <span className="relative mt-1.5 min-h-[40px] text-sm leading-relaxed text-ink-soft">{t(`roles.${role}Desc`)}</span>
              <span className="relative mt-6 inline-flex items-center gap-2 text-sm font-black text-gold-600">
                {t('landing.enter')}
                <ArrowLeft size={16} className="transition group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1" />
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* why — deep navy section with gold-dot cards */}
      <section id="why" className="scroll-mt-16 bg-navy-900 py-16 text-white md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="text-3xl font-black text-white md:text-4xl">{t('landing.whyTitle')}</h2>
              <p className="mt-2 text-white/60">{t('landing.whySub')}</p>
            </div>
            <div className="flex gap-8">
              {[
                [counts.students, 'statStudents'],
                [counts.teachers, 'statTeachers'],
                [counts.classes, 'statClasses'],
              ].map(([n, k]) => (
                <div key={k as string}>
                  <div className="font-en text-3xl font-black text-gold-500">{n}</div>
                  <div className="text-xs text-white/50">{t(`landing.${k}`)}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map(({ key, icon: Icon }, i) => (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="card-dark p-6 transition hover:border-gold-500/50"
              >
                <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-gold-500/15">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold-500 text-navy-900"><Icon size={14} /></span>
                </span>
                <h3 className="text-lg font-extrabold text-white">{t(`landing.${key}`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{t(`landing.${key}d`)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* story */}
      <section id="story" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 md:py-20">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-black text-navy-800 md:text-4xl">{t('landing.storyTitle', { school: l(tenant.name) })}</h2>
          <p className="mt-2 text-ink-soft">{t('landing.storySub')}</p>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <li key={n} className="card flex items-center gap-4 p-4">
              <span className="font-en flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy-800 text-lg font-black text-gold-500">{n}</span>
              <span className="font-bold text-navy-800">{t(`landing.step${n}`)}</span>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" upper icon={<Play size={18} className="fill-current flip-rtl" />} onClick={() => goToStep(1, nav)}>
            {t('landing.startDemo')}
          </Button>
          <span className="inline-flex items-center gap-2 text-sm text-ink-soft"><ShieldCheck size={16} className="text-success" /> {t('landing.privacy')}</span>
        </div>
      </section>

      <footer className="bg-slate-700 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
          <Logo tone="light" size="sm" />
          <span className="text-xs text-white/50">{t('app.demoNote')}</span>
          <span className="text-xs font-semibold text-white/60">{t('app.poweredBy')}</span>
        </div>
      </footer>
    </div>
  );
}
