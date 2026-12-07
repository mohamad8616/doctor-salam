import { describe, expect, it } from "vitest";
import { ckb } from "@/lib/i18n/messages/ckb";
import { en } from "@/lib/i18n/messages/en";

/**
 * Persian is the source language, so the English and Kurdish dictionaries only
 * translate. This guards against one language silently missing new UI text.
 */
describe("i18n dictionaries", () => {
  it("translate exactly the same keys", () => {
    const english = new Set(Object.keys(en));
    const kurdish = new Set(Object.keys(ckb));

    expect([...english].filter((key) => !kurdish.has(key))).toEqual([]);
    expect([...kurdish].filter((key) => !english.has(key))).toEqual([]);
  });

  it("covers the blog and media screens", () => {
    const keys = [
      "مدیریت بلاگ",
      "مدیریت رسانه",
      "مدیریت مراکز درمانی",
      "مقاله جدید",
      "آپلود تصویر",
      "پوشه‌ها",
      "آپلود و مدیریت تصاویر بلاگ، پروفایل و مراکز درمانی",
    ];
    for (const key of keys) {
      expect(en[key], `en: ${key}`).toBeTruthy();
      expect(ckb[key], `ckb: ${key}`).toBeTruthy();
    }
  });

  it("keeps placeholders in the translated strings", () => {
    for (const [key, value] of Object.entries(en)) {
      const placeholders = key.match(/\{\w+\}/g) ?? [];
      for (const placeholder of placeholders) {
        expect(value, `${key} → ${value}`).toContain(placeholder);
      }
    }
  });
});
