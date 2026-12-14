import i18n from '@/i18n';
import type { L10n } from '@/types';

/** Render one i18n key in both languages — used when storing bilingual data (notifications, audit). */
export function tBoth(key: string, params: Record<string, unknown> = {}): L10n {
  return {
    ar: i18n.t(key, { ...params, lng: 'ar' }) as string,
    en: i18n.t(key, { ...params, lng: 'en' }) as string,
  };
}
/** Same, but params may themselves be bilingual. */
export function tBothL(key: string, params: Record<string, string | number | L10n>): L10n {
  const pick = (lang: 'ar' | 'en') =>
    Object.fromEntries(Object.entries(params).map(([k, v]) => [k, typeof v === 'object' ? v[lang] : v]));
  return {
    ar: i18n.t(key, { ...pick('ar'), lng: 'ar' }) as string,
    en: i18n.t(key, { ...pick('en'), lng: 'en' }) as string,
  };
}
