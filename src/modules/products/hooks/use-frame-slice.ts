"use client";

import { useEffect, useState } from "react";

import {
  prepareFrameSlice,
  type FrameSlice,
} from "../lib/frame-slicing";

/** เตรียมรูปกรอบสำหรับ border-image; ได้ null ถ้าไม่ใช่รูปกรอบแบบโปร่งใสหรืออ่านไม่ได้ */
export function useFrameSlice(src?: string | null) {
  const [result, setResult] = useState<FrameSlice | null>(null);

  useEffect(() => {
    setResult(null);
    if (!src) return;

    let cancelled = false;
    let created: string | null = null;

    prepareFrameSlice(src)
      .then((r) => {
        if (cancelled) {
          if (r) URL.revokeObjectURL(r.url);
          return;
        }
        created = r?.url ?? null;
        setResult(r);
      })
      .catch(() => {
        if (!cancelled) setResult(null); // CORS/โหลดไม่ได้ → fallback วิธีเดิม
      });

    return () => {
      cancelled = true;
      if (created) URL.revokeObjectURL(created);
    };
  }, [src]);

  return result;
}
