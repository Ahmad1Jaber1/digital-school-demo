import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Skeleton } from '@/components/ui/misc';

const visited = new Set<string>();

function PageSkeleton({ compact }: { compact: boolean }) {
  return (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-8 w-1/3 rounded-xl" />
      <div className={`grid gap-3 ${compact ? 'grid-cols-2' : 'grid-cols-2 xl:grid-cols-4'}`}>
        {Array.from({ length: compact ? 2 : 4 }, (_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-56 rounded-2xl" />
      {!compact && <Skeleton className="h-40 rounded-2xl" />}
    </div>
  );
}

function Gate({ path, compact }: { path: string; compact: boolean }) {
  const [ready, setReady] = useState(() => visited.has(path));
  useEffect(() => {
    if (ready) return;
    const id = setTimeout(() => {
      visited.add(path);
      setReady(true);
    }, 350);
    return () => clearTimeout(id);
  }, [ready, path]);
  if (!ready) return <PageSkeleton compact={compact} />;
  return (
    <motion.div className="h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      <Outlet />
    </motion.div>
  );
}

/** Route outlet with a short first-visit skeleton (feels like data loading) and a fade between pages. */
export function RouteGate({ compact = false }: { compact?: boolean }) {
  const { pathname } = useLocation();
  return <Gate key={pathname} path={pathname} compact={compact} />;
}
