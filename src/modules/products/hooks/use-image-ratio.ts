"use client";

import { useEffect, useState } from "react";

/** อ่านสัดส่วน กว้าง/สูง จริงของรูป (รองรับ blob: URL จากไฟล์ที่ลูกค้าเลือก) */
export function useImageRatio(src?: string | null) {
  const [ratio, setRatio] = useState<number | null>(null);

  useEffect(() => {
    if (!src) {
      setRatio(null);
      return;
    }
    let cancelled = false;
    const img = new window.Image();
    img.onload = () => {
      if (!cancelled && img.naturalWidth && img.naturalHeight) {
        setRatio(img.naturalWidth / img.naturalHeight);
      }
    };
    img.onerror = () => {
      if (!cancelled) setRatio(null);
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return ratio;
}
