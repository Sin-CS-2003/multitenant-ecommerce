export const LOCALES = ["th", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** ภาษาเริ่มต้นเมื่อผู้ใช้ยังไม่เคยเลือก */
export const DEFAULT_LOCALE: Locale = "th";

/** เก็บภาษาที่เลือกไว้ใน cookie → server render เป็นภาษาเดียวกับ client (ไม่เกิด hydration mismatch) */
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const isLocale = (value: unknown): value is Locale =>
  typeof value === "string" && (LOCALES as readonly string[]).includes(value);
