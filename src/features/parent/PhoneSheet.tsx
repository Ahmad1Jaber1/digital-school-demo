import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useLocale } from '@/lib/useLocale';

/** Bottom sheet that stays inside the phone frame (absolute to the PhoneShell screen). */
export function PhoneSheet({ open, onClose, title, children, dismissable = true }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; dismissable?: boolean }) {
  const { t } = useLocale();
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="absolute inset-0 z-[60] flex items-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-navy-950/50" onClick={dismissable ? onClose : undefined} />
          <motion.div
            className="relative max-h-[90%] w-full overflow-y-auto rounded-t-[28px] bg-white px-5 pb-6 pt-3 shadow-lift"
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            role="dialog" aria-modal="true"
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-black text-navy-800">{title}</h2>
              {dismissable && (
                <button type="button" onClick={onClose} className="rounded-full p-1.5 text-ink-mute hover:bg-bg" aria-label={t('common.close')}><X size={18} /></button>
              )}
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
