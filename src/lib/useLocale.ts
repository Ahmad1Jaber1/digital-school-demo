import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { L10n } from '@/types';
import type { Lang } from '@/i18n';
import { parseISODate } from './time';

/** Locale helpers. Numbers are always Western digits (0–9) in both languages. */
export function useLocale() {
  const { t, i18n } = useTranslation();
  const lang: Lang = i18n.language === 'en' ? 'en' : 'ar';
  const locale = lang === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB';
  const isRTL = lang === 'ar';

  const l = useCallback((x: L10n | null | undefined) => (x ? x[lang] : ''), [lang]);

  const fmt = useMemo(() => {
    const toDate = (v: string | Date) => (v instanceof Date ? v : v.length === 10 ? parseISODate(v) : new Date(v));
    return {
      date: (v: string | Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
        new Intl.DateTimeFormat(locale, opts).format(toDate(v)),
      dateLong: (v: string | Date) =>
        new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(toDate(v)),
      weekday: (v: string | Date, style: 'long' | 'short' = 'short') => new Intl.DateTimeFormat(locale, { weekday: style }).format(toDate(v)),
      time: (v: string | Date) => new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hour12: false }).format(toDate(v)),
      num: (n: number, digits = 0) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n),
      pct: (n: number) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n)}%`,
      money: (n: number) => `${new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(n)} ${t('common.jod')}`,
    };
  }, [locale, t]);

  const setLang = useCallback((next: Lang) => void i18n.changeLanguage(next), [i18n]);
  const toggleLang = useCallback(() => void i18n.changeLanguage(lang === 'ar' ? 'en' : 'ar'), [i18n, lang]);

  return { t, lang, isRTL, locale, l, fmt, setLang, toggleLang };
}
