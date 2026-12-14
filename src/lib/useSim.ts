import { useDemo } from '@/store/demoStore';
import { hm } from './time';

/** Current simulated time of day (minutes since midnight). */
export function useSimMinutes() {
  return useDemo((s) => s.sim.minutes);
}
export function useSimClock() {
  const m = useSimMinutes();
  return { minutes: m, label: hm(m) };
}
