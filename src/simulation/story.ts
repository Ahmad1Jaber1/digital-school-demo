import { DEFAULT_PIN } from '@/data/floorplan';
import { FEATURED } from '@/data/seed';
import { useDemo } from '@/store/demoStore';
import { useSession } from '@/store/session';
import { jumpTo, setPlaying, setSpeed } from './engine';

/** The 8-step demo story (DEMO_SPEC §1). Each step sets the scene and opens the right screen. */
export interface StoryStep { n: number; route: string; run: () => void }

const asSara = () => useSession.getState().setStudent(FEATURED.studentId);
const pinInside = () => useDemo.getState().setPin(DEFAULT_PIN);

export const STORY: StoryStep[] = [
  { n: 1, route: '/login/student', run: () => { asSara(); pinInside(); setPlaying(false); jumpTo('07:52'); } },
  // A child who has not arrived yet tries to check in from outside the campus.
  { n: 2, route: '/student/home', run: () => { useSession.getState().setStudent(FEATURED.lateTodayId); useDemo.getState().setPin(null); setPlaying(false); } },
  { n: 3, route: '/student/library', run: () => { asSara(); pinInside(); } },
  { n: 4, route: '/teacher/class', run: () => { setPlaying(false); jumpTo('08:35'); } },
  { n: 5, route: '/principal/overview', run: () => undefined },
  { n: 6, route: '/principal/campus', run: () => { jumpTo('09:57'); setSpeed(10); setPlaying(true); } },
  { n: 7, route: '/parent/home', run: () => undefined },
  { n: 8, route: '/closing', run: () => setPlaying(false) },
];

export function goToStep(n: number, navigate: (to: string) => void) {
  const step = STORY.find((s) => s.n === n);
  if (!step) return;
  step.run();
  const sim = useDemo.getState().sim;
  useDemo.setState({ sim: { ...sim, storyStep: n } });
  navigate(step.route);
}
