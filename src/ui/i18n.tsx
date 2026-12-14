import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { DE } from './locales/de.js';
import { EN } from './locales/en.js';
import { ES } from './locales/es.js';
import { FR } from './locales/fr.js';
import { JA } from './locales/ja.js';
import { KO } from './locales/ko.js';
import { PT } from './locales/pt.js';
import { RU } from './locales/ru.js';
import { LOCALE_OPTIONS, type LocaleOption, type Messages } from './locales/types.js';
import { ZH } from './locales/zh.js';
import type { EffectiveStatus, Locale } from './types.js';

export { LOCALE_OPTIONS, type LocaleOption, type Messages };

export const DICTIONARIES: Record<Locale, Messages> = {
  en: EN,
  ru: RU,
  zh: ZH,
  ko: KO,
  ja: JA,
  fr: FR,
  es: ES,
  de: DE,
  pt: PT,
};

const LOCALE_META_MAP: Record<Locale, LocaleOption> = LOCALE_OPTIONS.reduce(
  (acc, opt) => {
    acc[opt.code] = opt;
    return acc;
  },
  {} as Record<Locale, LocaleOption>,
);

export function detectLocale(hostLocale?: string): Locale {
  const lang = (
    hostLocale ||
    (typeof navigator !== 'undefined' ? navigator.language : '') ||
    'en'
  )
    .toLowerCase()
    .trim();

  if (lang.startsWith('ru')) return 'ru';
  if (lang.startsWith('zh')) return 'zh';
  if (lang.startsWith('ko')) return 'ko';
  if (lang.startsWith('ja')) return 'ja';
  if (lang.startsWith('fr')) return 'fr';
  if (lang.startsWith('es')) return 'es';
  if (lang.startsWith('de')) return 'de';
  if (lang.startsWith('pt')) return 'pt';
  return 'en';
}

export interface I18nValue {
  locale: Locale;
  t: Messages;
  setLocale: (next: Locale) => void;
  formatAge: (ageHours: number) => string;
  formatShortTime: (iso: string | null | undefined) => string;
  formatClockTime: (iso: string | null | undefined) => string;
  statusLabel: (status: EffectiveStatus, isEpic?: boolean) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export const I18nProvider: React.FC<{
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  children: React.ReactNode;
}> = ({ locale, onChangeLocale, children }) => {
  const t = DICTIONARIES[locale] ?? EN;
  const meta = LOCALE_META_MAP[locale] ?? LOCALE_META_MAP.en;

  const formatAge = useCallback(
    (ageHours: number) => {
      if (!Number.isFinite(ageHours) || ageHours >= 9000) return '—';
      if (ageHours < 1) return `<1${meta.hourUnit}`;
      if (ageHours < 24) return `${Math.round(ageHours)}${meta.hourUnit}`;
      return `${Math.round(ageHours / 24)}${meta.dayUnit}`;
    },
    [meta.hourUnit, meta.dayUnit],
  );

  const formatShortTime = useCallback(
    (iso: string | null | undefined) => {
      if (!iso) return '—';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '—';
      return d.toLocaleDateString(meta.bcp47, {
        day: '2-digit',
        month: 'short',
      });
    },
    [meta.bcp47],
  );

  const formatClockTime = useCallback(
    (iso: string | null | undefined) => {
      if (!iso) return '';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      return d.toLocaleTimeString(meta.bcp47, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    },
    [meta.bcp47],
  );

  const statusLabel = useCallback(
    (status: EffectiveStatus, isEpic = false) => {
      if (isEpic && status === 'ready') return t.statusEpicOpen;
      switch (status) {
        case 'closed':
          return t.statusClosed;
        case 'in_progress':
          return t.statusInProgress;
        case 'ready':
          return t.statusReady;
        case 'blocked':
          return t.statusBlocked;
        case 'deferred':
          return t.statusDeferred;
        default:
          return status;
      }
    },
    [t],
  );

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      t,
      setLocale: onChangeLocale,
      formatAge,
      formatShortTime,
      formatClockTime,
      statusLabel,
    }),
    [locale, t, onChangeLocale, formatAge, formatShortTime, formatClockTime, statusLabel],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
