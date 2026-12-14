import type { Locale } from '../types.js';
import type { EN } from './en.js';

export type Messages = typeof EN;

export interface LocaleOption {
  code: Locale;
  short: string;
  nativeName: string;
  bcp47: string;
  hourUnit: string;
  dayUnit: string;
}

export const LOCALE_OPTIONS: readonly LocaleOption[] = [
  { code: 'en', short: 'EN', nativeName: 'English', bcp47: 'en-US', hourUnit: 'h', dayUnit: 'd' },
  { code: 'ru', short: 'RU', nativeName: 'Русский', bcp47: 'ru-RU', hourUnit: 'ч', dayUnit: 'д' },
  { code: 'zh', short: '中文', nativeName: '中文', bcp47: 'zh-CN', hourUnit: '小时', dayUnit: '天' },
  { code: 'ko', short: 'KO', nativeName: '한국어', bcp47: 'ko-KR', hourUnit: '시간', dayUnit: '일' },
  { code: 'ja', short: 'JA', nativeName: '日本語', bcp47: 'ja-JP', hourUnit: '時間', dayUnit: '日' },
  { code: 'fr', short: 'FR', nativeName: 'Français', bcp47: 'fr-FR', hourUnit: 'h', dayUnit: 'j' },
  { code: 'es', short: 'ES', nativeName: 'Español', bcp47: 'es-ES', hourUnit: 'h', dayUnit: 'd' },
  { code: 'de', short: 'DE', nativeName: 'Deutsch', bcp47: 'de-DE', hourUnit: 'Std.', dayUnit: 'T' },
  { code: 'pt', short: 'PT', nativeName: 'Português', bcp47: 'pt-BR', hourUnit: 'h', dayUnit: 'd' },
];
