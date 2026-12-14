import { Languages } from 'lucide-react';
import { useLocale } from '@/lib/useLocale';

export function LangToggle({ tone = 'dark', compact = false }: { tone?: 'dark' | 'light'; compact?: boolean }) {
  const { t, toggleLang } = useLocale();
  return (
    <button
      type="button"
      onClick={toggleLang}
      className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-bold transition ${
        tone === 'dark' ? 'border-white/20 text-white hover:border-gold-500 hover:text-gold-300' : 'border-line bg-white text-navy-800 hover:border-gold-500'
      }`}
      aria-label={t('common.language')}
    >
      <Languages size={16} />
      {compact ? t('common.langShort') : t('common.language')}
    </button>
  );
}
