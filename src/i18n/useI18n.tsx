import { createContext, useContext } from 'react';
import { LOCALES, type Dictionary } from './locales';
import type { Locale } from '../types';

interface I18nContextValue {
  locale: Locale;
  t: Dictionary;
}

export const I18nContext = createContext<I18nContextValue>({
  locale: 'zh-CN',
  t: LOCALES['zh-CN'],
});

export function useI18n() {
  return useContext(I18nContext);
}
