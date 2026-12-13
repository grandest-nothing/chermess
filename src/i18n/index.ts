import { useCallback } from 'react';
import { getState, useStore } from '@/lib/store';
import { en, type Key } from './en';
import { pt } from './pt';

// A tiny translation layer with no extra packages. Keys live in en.ts (source) and pt.ts.
// To add a language: copy pt.ts, translate the values, then register it below and in LANGUAGES.
export type Language = 'en' | 'pt';
export type LanguagePref = 'auto' | Language;
export const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'pt', label: 'Português' },
];

const dict: Record<Language, Record<string, string>> = { en, pt };

// Phone or browser language, narrowed to the ones we have. English when we don't know it.
export function deviceLanguage(): Language {
  try {
    const loc = (Intl.DateTimeFormat().resolvedOptions().locale || 'en').toLowerCase();
    return loc.startsWith('pt') ? 'pt' : 'en';
  } catch {
    return 'en';
  }
}

export function currentLanguage(pref: LanguagePref = getState().settings.language): Language {
  return pref === 'auto' ? deviceLanguage() : pref;
}

export function translate(lang: Language, key: Key, vars?: Record<string, string | number>): string {
  let text = dict[lang][key] ?? en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.split(`{{${k}}}`).join(String(v));
  return text;
}

// For code outside components.
export const t = (key: Key, vars?: Record<string, string | number>) => translate(currentLanguage(), key, vars);

// Inside components: re-renders the screen when the language changes.
export function useT() {
  const pref = useStore((s) => s.settings.language);
  const lang = currentLanguage(pref);
  return useCallback((key: Key, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang]);
}

// Picks one random line from a pool such as 'herm.wrong' (keys herm.wrong.1, herm.wrong.2, ...).
export function pick(prefix: string): string {
  const lang = currentLanguage();
  let source = dict[lang];
  let keys = Object.keys(source).filter((k) => k.startsWith(`${prefix}.`));
  if (!keys.length) {
    source = en;
    keys = Object.keys(source).filter((k) => k.startsWith(`${prefix}.`));
  }
  return keys.length ? source[keys[Math.floor(Math.random() * keys.length)]] : prefix;
}
