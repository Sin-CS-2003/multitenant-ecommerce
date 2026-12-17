"use client";

import Image from "next/image";

import { cn, formatCurrency } from "@/lib/utils";
import { useI18n } from "@/i18n/provider";
import type { Frame, Mat, Media } from "@/payload-types";
import {
  MAX_SIZE_INCHES,
  MIN_SIZE_INCHES,
  SIZE_PRESETS,
} from "@/modules/framing/pricing";

export type CustomizerValue = {
  frameId: string | null;
  matId: string | null;
  widthInches: number;
  heightInches: number;
};

interface FramingCustomizerProps {
  frames: Frame[];
  mats: Mat[];
  value: CustomizerValue;
  onChange: (next: CustomizerValue) => void;
  /** false = ซ่อนราคาต่อนิ้ว (สินค้าที่ผูกลายกรอบ ราคารวมในสินค้าแล้ว) */
  showFramePrice?: boolean;
}

const mediaUrl = (m: string | Media | null | undefined) =>
  m && typeof m === "object" ? m.url ?? null : null;

const clampInput = (raw: string) => {
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
};

export const FramingCustomizer = ({
  frames,
  mats,
  value,
  onChange,
  showFramePrice = true,
}: FramingCustomizerProps) => {
  const { t } = useI18n();
  const set = (patch: Partial<CustomizerValue>) =>
    onChange({ ...value, ...patch });

  const sizeInvalid = (n: number) =>
    n < MIN_SIZE_INCHES || n > MAX_SIZE_INCHES;

  return (
    <div className="flex flex-col gap-6 pt-4">
      {/* --- Frame --- */}
      <section>
        <h3 className="text-sm font-medium mb-2">{t("frame.title")}</h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {frames.map((frame) => {
            const selected = value.frameId === frame.id;
            const url = mediaUrl(frame.image);
            return (
              <button
                key={frame.id}
                type="button"
                aria-pressed={selected}
                onClick={() => set({ frameId: frame.id })}
                className={cn(
                  "border rounded-md p-2 text-left text-sm transition",
                  selected ? "border-black ring-2 ring-black" : "hover:border-black"
                )}
              >
                {/* object-contain → เห็นกรอบทั้งอัน (เดิม object-cover ตัดเหลือแค่ขอบซ้าย/ขวา) */}
                <div className="relative aspect-square w-full mb-2 overflow-hidden rounded bg-gray-100">
                  {url && (
                    <Image
                      src={url}
                      alt={frame.name}
                      fill
                      sizes="160px"
                      className="object-contain p-1.5"
                    />
                  )}
                </div>
                <p className="font-medium leading-tight">{frame.name}</p>
                {showFramePrice && (
                  <p className="text-xs text-muted-foreground">
                    {t("frame.perInch", { price: formatCurrency(frame.pricePerInch) })}
                  </p>
                )}
              </button>
            );
          })}
          {frames.length === 0 && (
            <p className="text-sm text-muted-foreground col-span-full">
              {t("frame.none")}
            </p>
          )}
        </div>
      </section>

      {/* --- Mat --- */}
      <section>
        <h3 className="text-sm font-medium mb-2">{t("mat.title")}</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={value.matId === null}
            onClick={() => set({ matId: null })}
            className={cn(
              "border rounded-md px-3 py-2 text-sm transition",
              value.matId === null ? "border-black ring-2 ring-black" : "hover:border-black"
            )}
          >
            {t("mat.none")}
          </button>
          {mats.map((mat) => {
            const selected = value.matId === mat.id;
            return (
              <button
                key={mat.id}
                type="button"
                aria-pressed={selected}
                onClick={() => set({ matId: mat.id })}
                className={cn(
                  "border rounded-md px-3 py-2 text-sm flex items-center gap-2 transition",
                  selected ? "border-black ring-2 ring-black" : "hover:border-black"
                )}
              >
                <span
                  className="size-5 rounded-full border"
                  style={{ backgroundColor: mat.colorCode }}
                />
                {mat.name}
                {!!mat.price && (
                  <span className="text-xs text-muted-foreground">
                    +{formatCurrency(mat.price)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* --- Size --- */}
      <section>
        <h3 className="text-sm font-medium mb-2">{t("size.title")}</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {SIZE_PRESETS.map((preset) => {
            const selected =
              value.widthInches === preset.width &&
              value.heightInches === preset.height;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  set({ widthInches: preset.width, heightInches: preset.height })
                }
                className={cn(
                  "border rounded-md px-3 py-1.5 text-sm transition",
                  selected ? "border-black ring-2 ring-black" : "hover:border-black"
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm">
            {t("size.width")}
            <input
              type="number"
              inputMode="decimal"
              min={MIN_SIZE_INCHES}
              max={MAX_SIZE_INCHES}
              step={0.5}
              value={value.widthInches || ""}
              onChange={(e) => set({ widthInches: clampInput(e.target.value) })}
              aria-invalid={sizeInvalid(value.widthInches)}
              className="ml-2 h-10 w-24 rounded-md border px-3 aria-[invalid=true]:border-red-500"
            />
          </label>
          <span aria-hidden>×</span>
          <label className="text-sm">
            {t("size.height")}
            <input
              type="number"
              inputMode="decimal"
              min={MIN_SIZE_INCHES}
              max={MAX_SIZE_INCHES}
              step={0.5}
              value={value.heightInches || ""}
              onChange={(e) => set({ heightInches: clampInput(e.target.value) })}
              aria-invalid={sizeInvalid(value.heightInches)}
              className="ml-2 h-10 w-24 rounded-md border px-3 aria-[invalid=true]:border-red-500"
            />
          </label>
        </div>
        {(sizeInvalid(value.widthInches) || sizeInvalid(value.heightInches)) && (
          <p className="text-xs text-red-600 mt-1">
            {t("size.range", { min: MIN_SIZE_INCHES, max: MAX_SIZE_INCHES })}
          </p>
        )}
      </section>
    </div>
  );
};
