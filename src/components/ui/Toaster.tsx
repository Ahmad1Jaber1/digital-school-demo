import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';

const ICON = { success: CheckCircle2, info: Info, warning: AlertTriangle, danger: XCircle };
const COLOR = { success: 'text-success', info: 'text-teal-600', warning: 'text-warning', danger: 'text-danger' };

export function Toaster() {
  const toasts = useUI((s) => s.toasts);
  const dismiss = useUI((s) => s.dismissToast);
  const { l } = useLocale();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-4 no-print" aria-live="polite">
      <AnimatePresence>
        {toasts.map((tst) => {
          const Icon = ICON[tst.tone];
          return (
            <motion.button
              type="button"
              key={tst.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              onClick={() => dismiss(tst.id)}
              className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-navy-900 px-4 py-3 text-start text-sm font-semibold text-white shadow-lift"
            >
              <Icon size={20} className={COLOR[tst.tone]} />
              <span>{typeof tst.text === 'string' ? tst.text : l(tst.text)}</span>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
