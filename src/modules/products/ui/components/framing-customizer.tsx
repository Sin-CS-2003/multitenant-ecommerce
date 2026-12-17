"use client";

import Image from "next/image";

import { cn, formatCurrency } from "@/lib/utils";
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
  /** Name of the image the customer picked from their computer, if any */
  artworkName?: string | null;
  onPickArtwork: (file: File) => void;
  onClearArtwork: () => void;
  /** Set the height from the width so the frame matches the photo's proportions */
  onMatchRatio?: () => void;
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
  artworkName,
  onPickArtwork,
  onClearArtwork,
  onMatchRatio,
}: FramingCustomizerProps) => {
  const set = (patch: Partial<CustomizerValue>) =>
    onChange({ ...value, ...patch });

  const sizeInvalid = (n: number) =>
    n < MIN_SIZE_INCHES || n > MAX_SIZE_INCHES;

  return (
    <div className="flex flex-col gap-6 pt-4">
      {/* --- Upload own image --- */}
      <section>
        <h3 className="text-sm font-medium mb-2">รูปของคุณ (ไม่บังคับ)</h3>
        <div className="flex flex-wrap items-center gap-2">
          <label className="border rounded-md px-3 py-2 text-sm cursor-pointer hover:border-black transition">
            เลือกไฟล์รูปจากเครื่อง
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onPickArtwork(file);
                e.target.value = ""; // allow picking the same file again
              }}
            />
          </label>
          {artworkName && (
            <>
              <span className="text-sm text-muted-foreground max-w-48 truncate">
                {artworkName}
              </span>
              <button
                type="button"
                onClick={onClearArtwork}
                className="text-sm underline"
              >
                ลบรูป
              </button>
              {onMatchRatio && (
                <button
                  type="button"
                  onClick={onMatchRatio}
                  className="text-sm underline"
                >
                  ปรับสัดส่วนกรอบตามรูป
                </button>
              )}
            </>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          รองรับ PNG, JPG, WebP ขนาดไม่เกิน 10 MB ไฟล์จะถูกอัปโหลดเมื่อกดเพิ่มลงตะกร้า
        </p>
      </section>

      {/* --- Frame --- */}
      <section>
        <h3 className="text-sm font-medium mb-2">เลือกลายกรอบ (Frame)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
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
                <div className="relative h-14 w-full mb-2 overflow-hidden rounded bg-gray-100">
                  {url && (
                    <Image src={url} alt={frame.name} fill sizes="120px" className="object-contain" />
                  )}
                </div>
                <p className="font-medium leading-tight">{frame.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(frame.pricePerInch)}/นิ้ว
                </p>
              </button>
            );
          })}
          {frames.length === 0 && (
            <p className="text-sm text-muted-foreground col-span-full">
              ยังไม่มีลายกรอบให้เลือก
            </p>
          )}
        </div>
      </section>

      {/* --- Mat --- */}
      <section>
        <h3 className="text-sm font-medium mb-2">เลือกสีกระดาษขอบ (Mat)</h3>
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
            ไม่มี Mat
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
        <h3 className="text-sm font-medium mb-2">ขนาดภาพ (นิ้ว)</h3>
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
            กว้าง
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
            สูง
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
            ขนาดต้องอยู่ระหว่าง {MIN_SIZE_INCHES}–{MAX_SIZE_INCHES} นิ้ว
          </p>
        )}
      </section>
    </div>
  );
};
