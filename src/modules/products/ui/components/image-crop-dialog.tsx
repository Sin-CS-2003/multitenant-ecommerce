"use client";

import { useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { RotateCcwSquareIcon } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/provider";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SIZE_PRESETS } from "@/modules/framing/pricing";

import { cropImageToUrl } from "../../lib/crop-image";

/** ขนาดภาพที่ครอปตาม (นิ้ว) — null = ใช้สัดส่วนของรูปต้นฉบับ */
export type CropSize = { width: number; height: number } | null;

interface ImageCropDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** รูปต้นฉบับ (blob URL) */
  imageSrc: string | null;
  /** ขนาดที่เลือกอยู่ตอนนี้ ใช้เป็นสัดส่วนเริ่มต้น */
  initialSize: { width: number; height: number };
  /** ครอปเสร็จ: url ของรูปที่ครอปแล้ว และขนาดที่เลือก (null = ตามรูปต้นฉบับ) */
  onCropped: (url: string, size: CropSize) => void;
}

type Choice = { key: string; label: string; size: CropSize };

export const ImageCropDialog = ({
  open,
  onOpenChange,
  imageSrc,
  initialSize,
  onCropped,
}: ImageCropDialogProps) => {
  const { t } = useI18n();
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [naturalRatio, setNaturalRatio] = useState<number | null>(null);
  const [landscape, setLandscape] = useState(false);
  const [choiceKey, setChoiceKey] = useState("current");
  const [saving, setSaving] = useState(false);

  // เปิดใหม่ทุกครั้ง → เริ่มจากขนาดที่ลูกค้าเลือกไว้
  useEffect(() => {
    if (!open) return;
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setChoiceKey("current");
    setLandscape(initialSize.width > initialSize.height);
  }, [open, imageSrc, initialSize.width, initialSize.height]);

  const short = Math.min(initialSize.width, initialSize.height);
  const long = Math.max(initialSize.width, initialSize.height);
  const choices: Choice[] = [
    { key: "current", label: `${short} × ${long}`, size: { width: short, height: long } },
    ...SIZE_PRESETS.filter(
      (p) => !(p.width === short && p.height === long)
    ).map((p) => ({ key: p.label, label: p.label, size: { width: p.width, height: p.height } })),
    { key: "original", label: t("crop.original"), size: null },
  ];
  const choice = choices.find((c) => c.key === choiceKey) ?? choices[0]!;

  // ขนาดจริงตามแนวตั้ง/แนวนอน
  const size: CropSize = choice.size
    ? landscape
      ? { width: choice.size.height, height: choice.size.width }
      : choice.size
    : null;

  const aspect = size ? size.width / size.height : naturalRatio ?? 1;

  const handleConfirm = async () => {
    if (!imageSrc || !area) return;
    setSaving(true);
    try {
      const url = await cropImageToUrl(imageSrc, area);
      onCropped(url, size);
      onOpenChange(false);
    } catch {
      toast.error(t("crop.failed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("crop.title")}</DialogTitle>
          <DialogDescription>
            {t("crop.help")}
          </DialogDescription>
        </DialogHeader>

        <div className="relative h-80 w-full overflow-hidden rounded-md bg-gray-900">
          {imageSrc && (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, px) => setArea(px)}
              onMediaLoaded={(m) => setNaturalRatio(m.naturalWidth / m.naturalHeight)}
              objectFit="contain"
            />
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm shrink-0">{t("crop.zoom")}</span>
          <Slider
            min={1}
            max={4}
            step={0.01}
            value={[zoom]}
            onValueChange={([z]) => setZoom(z ?? 1)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">{t("crop.ratio")}</span>
          <div className="flex flex-wrap gap-2">
            {choices.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setChoiceKey(c.key)}
                className={cn(
                  "border rounded-md px-3 py-1.5 text-sm transition",
                  c.key === choice.key ? "border-black ring-2 ring-black" : "hover:border-black"
                )}
              >
                {c.label}
              </button>
            ))}
            {choice.size && choice.size.width !== choice.size.height && (
              <button
                type="button"
                onClick={() => setLandscape((l) => !l)}
                className="border rounded-md px-3 py-1.5 text-sm flex items-center gap-1 hover:border-black"
              >
                <RotateCcwSquareIcon className="size-4" />
                {landscape ? t("crop.landscape") : t("crop.portrait")}
              </button>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleConfirm} disabled={saving || !area}>
            {saving ? t("crop.applying") : t("crop.apply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
