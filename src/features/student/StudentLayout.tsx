import { NavLink, Outlet } from 'react-router-dom';
import { TabletShell } from '@/components/layout/TabletShell';
import { RoleSwitcher } from '@/components/layout/RoleSwitcher';
import { LangToggle } from '@/components/layout/LangToggle';
import { KidAvatar } from '@/components/ui/Avatar';
import { useDemo } from '@/store/demoStore';
import { useSession } from '@/store/session';
import { useLocale } from '@/lib/useLocale';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { AnnouncementBanner } from '@/components/layout/AnnouncementBanner';
import { RewardBurst } from './kit';

const KID_NAV = [
  { to: '/student/home', key: 'common.home', emoji: '🏠', color: '#FF7EB6' },
  { to: '/student/library', key: 'nav.library', emoji: '📚', color: '#4CC9F0' },
  { to: '/student/lesson', key: 'nav.lesson', emoji: '🧩', color: '#8BD346' },
  { to: '/student/assignments', key: 'nav.homework', emoji: '📝', color: '#9B6DFF' },
  { to: '/student/rewards', key: 'nav.rewards', emoji: '⭐', color: '#FFC93C' },
  { to: '/student/marks', key: 'nav.marks', emoji: '😊', color: '#FF8A5B' },
  { to: '/student/id-card', key: 'nav.idCard', emoji: '💳', color: '#1E8FA5' },
];

export function useStudent() {
  const id = useSession((s) => s.studentId);
  return useDemo((s) => s.students.find((x) => x.id === id) ?? s.students[0]);
}

export function StudentLayout() {
  const { t, l } = useLocale();
  const student = useStudent();
  const stars = useDemo((s) => s.stars[student.id] ?? 0);
  const streak = useDemo((s) => s.streaks[student.id] ?? 0);
  const framed = useMediaQuery('(min-width: 1200px) and (min-height: 680px)');

  return (
    <TabletShell>
      <header className="flex shrink-0 items-center gap-3 px-4 pb-2 pt-3">
        <NavLink to="/student/id-card" className="flex items-center gap-2.5 rounded-full bg-white py-1 pe-4 ps-1 shadow-kid">
          <KidAvatar spec={student.avatar} size={44} />
          <span className="text-lg font-black text-navy-800">{l(student.name).split(' ')[0]}</span>
        </NavLink>
        <div className="ms-auto flex items-center gap-2">
          <span className="flex h-11 items-center gap-1.5 rounded-full bg-kid-sun px-4 text-lg font-black text-navy-900 shadow-kid">⭐ {stars}</span>
          <span className="hidden h-11 items-center gap-1.5 rounded-full bg-white px-4 text-lg font-black text-kid-coral shadow-kid sm:flex">🔥 {streak}</span>
          {!framed && (
            <>
              <LangToggle tone="light" compact />
              <RoleSwitcher tone="light" />
            </>
          )}
        </div>
      </header>
      <div className="shrink-0 px-4">
        <AnnouncementBanner audience="student" kid classIds={[student.classId]} />
      </div>
      <main className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-2">
        <Outlet />
      </main>
      <RewardBurst />
      <nav className="grid shrink-0 grid-cols-7 gap-1.5 border-t-2 border-black/5 bg-white px-2 py-2">
        {KID_NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            className={({ isActive }) => `flex min-h-[56px] flex-col items-center justify-center rounded-2xl text-center transition ${isActive ? 'text-white shadow-kid' : 'text-navy-800 hover:bg-black/5'}`}
            style={({ isActive }) => (isActive ? { background: n.color } : undefined)}
          >
            <span className="text-2xl leading-none">{n.emoji}</span>
            <span className="mt-0.5 hidden text-[11px] font-extrabold sm:block">{t(n.key)}</span>
          </NavLink>
        ))}
      </nav>
    </TabletShell>
  );
}
