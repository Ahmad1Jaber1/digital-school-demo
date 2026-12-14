import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useUI } from '@/store/ui';

/** Full-screen overlay inside the tablet screen (not the whole browser window). */
export function KidOverlay({ open, children, onClose }: { open: boolean; children: ReactNode; onClose?: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="absolute inset-0 z-40 flex items-center justify-center bg-navy-900/40 p-5 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className="relative w-full max-w-md rounded-[32px] bg-white p-7 text-center shadow-lift"
            initial={{ scale: 0.85, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 18, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Big friendly kid button (min 56px touch target). */
export function KidButton({ children, color = '#22A06B', onClick, disabled, className = '', type = 'button' }: { children: ReactNode; color?: string; onClick?: () => void; disabled?: boolean; className?: string; type?: 'button' | 'submit' }) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.95, y: 3 }}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-[56px] items-center justify-center gap-2 rounded-3xl px-7 text-xl font-black text-white shadow-kid transition disabled:opacity-50 ${className}`}
      style={{ background: color }}
    >
      {children}
    </motion.button>
  );
}

/** Star burst shown on every reward (+1 star, finished task…). */
export function RewardBurst() {
  const reward = useUI((s) => s.reward);
  return (
    <AnimatePresence>
      {reward && (
        <motion.div key={reward.id} className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {Array.from({ length: 10 }, (_, i) => (
            <motion.span
              key={i}
              className="absolute text-4xl"
              initial={{ x: 0, y: 0, scale: 0, rotate: 0 }}
              animate={{ x: Math.cos((i / 10) * Math.PI * 2) * 170, y: Math.sin((i / 10) * Math.PI * 2) * 130, scale: [0, 1.3, 1], rotate: 180, opacity: [1, 1, 0] }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            >
              {i % 2 ? '⭐' : '✨'}
            </motion.span>
          ))}
          <motion.div
            className="rounded-full bg-kid-sun px-7 py-3 text-2xl font-black text-navy-900 shadow-kid"
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: [0, 1.2, 1], rotate: 0 }}
            transition={{ duration: 0.5 }}
          >
            {reward.text}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const shakeAnim = { x: [0, -10, 10, -8, 8, 0], transition: { duration: 0.45 } };
