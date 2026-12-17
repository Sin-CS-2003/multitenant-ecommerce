"use client";

import { useRef } from "react";
import { ImageIcon } from "lucide-react";

import { useI18n } from "@/i18n/provider";

import { useFrameSlice } from "../../hooks/use-frame-slice";
import { useImageRatio } from "../../hooks/use-image-ratio";
import { cropLayout, DEFAULT_CROP, panCrop, type Crop } from "../../lib/crop";

interface FrameVisualizerProps {
  /** รูปที่ลูกค้าอัปโหลด (blob:/data: ได้) — ไม่ส่งมาจะแสดงช่องว่างให้อัปโหลด
   *  (ไม่ใช้รูปสินค้า เพราะรูปสินค้ามักเป็นรูปกรอบอยู่แล้ว → กลายเป็นกรอบซ้อนกรอบ) */
  imageSrc?: string | null;
  frameColor?: string;
  frameImageSrc?: string | null;
  matColor: string;
  /** สัดส่วน กว้าง/สูง ของภาพที่จะพิมพ์ (ใช้ความกว้าง/สูงที่ลูกค้าเลือก) */
  aspectRatio?: number;
  /** ขนาดจริงเป็นนิ้ว → พรีวิวคำนวณความหนากรอบ/Mat ให้สัมพันธ์กับภาพ */
  artworkWidthInches?: number;
  frameWidthInches?: number;
  matWidthInches?: number; // ส่ง 0 ถ้าไม่มี Mat
  /** ใช้เมื่อไม่ได้ส่งค่าเป็นนิ้ว (พฤติกรรมเดิม) */
  frameWidth?: number;
  matWidth?: number;
  alt?: string;
  /** ตำแหน่ง/ซูมของรูปในช่อง (ค่าเริ่มต้น = กึ่งกลาง พอดีช่อง) */
  crop?: Crop;
  /** ส่งมาเมื่ออนุญาตให้ลูกค้าลากรูปเพื่อเลื่อน (ไม่ส่ง = ดูอย่างเดียว) */
  onCropChange?: (next: Crop) => void;
}

const MAX_W = 380;
const MAX_H = 460;

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

export const FrameVisualizer = ({
  imageSrc,
  frameColor = "#2b2b2b",
  frameImageSrc,
  matColor,
  aspectRatio = 4 / 3,
  artworkWidthInches,
  frameWidthInches,
  matWidthInches,
  frameWidth = 12,
  matWidth = 0,
  alt = "Framed image preview",
  crop = DEFAULT_CROP,
  onCropChange,
}: FrameVisualizerProps) => {
  const { t } = useI18n();
  const ratio =
    Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : 4 / 3;

  // 1) ย่อภาพให้พอดีกล่อง MAX_W x MAX_H โดยคงสัดส่วนเดิม (รูปแนวตั้งไม่ล้น)
  let imgW = MAX_W;
  let imgH = imgW / ratio;
  if (imgH > MAX_H) {
    imgH = MAX_H;
    imgW = imgH * ratio;
  }

  // 2) กรอบ/Mat หนาตามสัดส่วนนิ้วจริง เทียบกับความกว้างภาพที่แสดง
  const pxPerInch =
    artworkWidthInches && artworkWidthInches > 0
      ? imgW / artworkWidthInches
      : null;

  const framePx =
    pxPerInch !== null && frameWidthInches !== undefined
      ? clamp(frameWidthInches * pxPerInch, 6, 48)
      : frameWidth;

  const matPx =
    pxPerInch !== null && matWidthInches !== undefined
      ? matWidthInches > 0
        ? clamp(matWidthInches * pxPerInch, 8, 70)
        : 0
      : matWidth;

  // รูปกรอบแบบ "ภาพถ่ายกรอบทั้งอัน" → ใช้ border-image (9-slice) ให้ยืดตามสัดส่วนจริง
  const slice = useFrameSlice(frameImageSrc);

  // --- Crop: เลื่อน/ซูมรูปภายในช่อง (ใช้หลังครอปจากหน้าต่างแล้วก็ได้ เพื่อปรับละเอียด) ---
  const imageRatio = useImageRatio(imageSrc);
  const layout = cropLayout(ratio, imageRatio, crop);
  const boxRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const editable = Boolean(onCropChange && imageSrc);

  return (
    <div className="flex justify-center items-center p-4 bg-gray-100 rounded-lg">
      {/* Layer 1: กรอบ — ห่อภาพพอดี ไม่มีขนาดตายตัว */}
      <div
        className="relative max-w-full shadow-2xl transition-all duration-300 ease-in-out"
        style={
          slice
            ? {
                // border-image วาดกรอบรอบนอก ส่วนด้านในโปร่งใสให้เห็น Mat
                borderStyle: "solid",
                borderWidth: `${framePx}px`,
                borderImage: `url("${slice.url}") ${slice.slice} / ${framePx}px / 0 stretch`,
              }
            : {
                // fallback: ลายกรอบแบบแผ่นพื้นผิว หรือสีเรียบ
                backgroundColor: frameColor,
                ...(frameImageSrc
                  ? {
                      backgroundImage: `url("${frameImageSrc}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : {}),
                padding: `${framePx}px`,
              }
        }
      >
        {/* Layer 2: Mat — หนาเท่ากันทุกด้าน ห่อภาพพอดี */}
        <div
          className="relative transition-all duration-300 ease-in-out"
          style={{
            backgroundColor: matPx > 0 ? matColor : "transparent",
            padding: `${matPx}px`,
            boxShadow: matPx > 0 ? "inset 0 0 10px rgba(0,0,0,0.2)" : undefined,
          }}
        >
          {/* Layer 3: รูปจริง — กล่องมีสัดส่วนเท่ากับขนาดที่เลือก, รูปถูก crop ตาม crop */}
          <div
            ref={boxRef}
            className="relative bg-gray-200 overflow-hidden select-none"
            style={{
              width: imgW,
              maxWidth: "100%",
              aspectRatio: ratio,
              cursor: editable ? "grab" : undefined,
              touchAction: editable ? "none" : undefined,
            }}
            onPointerDown={(e) => {
              if (!editable) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              if (!editable || !drag.current || !boxRef.current) return;
              const rect = boxRef.current.getBoundingClientRect();
              onCropChange?.(
                panCrop(
                  crop,
                  e.clientX - drag.current.x,
                  e.clientY - drag.current.y,
                  rect.width,
                  rect.height,
                  layout
                )
              );
              drag.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            {imageSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageSrc}
                alt={alt}
                draggable={false}
                className="absolute max-w-none"
                style={{
                  width: `${layout.width}%`,
                  height: `${layout.height}%`,
                  left: `${layout.left}%`,
                  top: `${layout.top}%`,
                  // ยังไม่รู้สัดส่วนรูป → ใช้ cover ไปก่อน
                  objectFit: imageRatio ? "fill" : "cover",
                }}
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white text-gray-400 text-sm text-center p-2">
                <ImageIcon className="size-8" />
                <span>{t("upload.placeholder")}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
