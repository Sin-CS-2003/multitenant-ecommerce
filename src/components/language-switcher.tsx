"use client";

import { LanguagesIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/provider";

/** ปุ่มสลับภาษา ไทย ⇄ English (กดแล้วสลับไปอีกภาษา) */
export const LanguageSwitcher = ({ className }: { className?: string }) => {
  const { locale, setLocale, t } = useI18n();
  const next = locale === "th" ? "en" : "th";

  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      aria-label={t("lang.switchTo")}
      title={t("lang.switchTo")}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-black bg-white px-3 h-10 text-sm font-medium hover:bg-pink-400 transition-colors cursor-pointer",
        className
      )}
    >
      <LanguagesIcon className="size-4" />
      {/* แสดงภาษาปลายทาง: อยู่ภาษาไทย → "EN", อยู่ภาษาอังกฤษ → "ไทย" */}
      {next === "en" ? "EN" : "ไทย"}
    </button>
  );
};
