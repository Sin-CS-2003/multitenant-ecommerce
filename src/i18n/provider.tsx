"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { LOCALE_COOKIE, type Locale } from "./config";
import { dictionaries, type MessageKey } from "./dictionaries";

type Vars = Record<string, string | number>;

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  /** แปลข้อความตาม key; แทนค่า {name} ด้วย vars */
  t: (key: MessageKey, vars?: Vars) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

const format = (template: string, vars?: Vars) =>
  vars
    ? template.replace(/\{(\w+)\}/g, (_, name: string) =>
        name in vars ? String(vars[name]) : `{${name}}`
      )
    : template;

export const I18nProvider = ({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) => {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback(
    (next: Locale) => {
      // 1 ปี; server อ่าน cookie นี้ตอน render ครั้งถัดไป
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = next;
      setLocaleState(next);
      router.refresh(); // ให้ส่วนที่ render ฝั่ง server เปลี่ยนภาษาด้วย
    },
    [router]
  );

  const t = useCallback(
    (key: MessageKey, vars?: Vars) =>
      format(dictionaries[locale][key] ?? dictionaries.en[key] ?? key, vars),
    [locale]
  );

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
};
