import { DEFAULT_LOCALE, type Locale } from "./config";
import { ckb } from "./messages/ckb";
import { en } from "./messages/en";

export type TranslationParams = Record<string, string | number>;
export type Translate = (key: string, params?: TranslationParams) => string;

/**
 * Persian is the source language: messages are keyed by the Persian sentence
 * they translate, so a missing entry simply falls back to that sentence.
 * Keys are compared with ZWNJ, Arabic yeh/kaf and repeated spaces normalised so
 * a typo in one of them can never hide a translation.
 */
const normalize = (text: string) =>
  text
    .replace(/\u200c/g, "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .trim();

const buildDictionary = (messages: Record<string, string>) => {
  const dictionary = new Map<string, string>();
  for (const [key, value] of Object.entries(messages)) {
    dictionary.set(normalize(key), value);
  }
  return dictionary;
};

const DICTIONARIES: Record<Locale, Map<string, string>> = {
  fa: new Map(),
  en: buildDictionary(en),
  ckb: buildDictionary(ckb),
};

export const translate = (
  locale: Locale,
  key: string,
  params?: TranslationParams
): string => {
  const template = DICTIONARIES[locale]?.get(normalize(key)) ?? key;
  if (!params) return template;

  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    params[name] !== undefined ? String(params[name]) : match
  );
};

export const createTranslator =
  (locale: Locale = DEFAULT_LOCALE): Translate =>
  (key, params) =>
    translate(locale, key, params);
