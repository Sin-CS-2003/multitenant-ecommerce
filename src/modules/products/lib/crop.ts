/**
 * Crop ของรูปในช่องกรอบ: ลูกค้าเลื่อน (pan) และซูม (zoom) รูปให้พอดีกับสัดส่วนที่เลือก
 *
 *  - zoom   1 = พอดีช่อง (cover), มากกว่า 1 = ซูมเข้า
 *  - x, y   0..1 = ตำแหน่งภายในส่วนที่ล้นช่อง (0 = ชิดซ้าย/บน, 0.5 = กึ่งกลาง, 1 = ชิดขวา/ล่าง)
 *
 * ค่าทั้งหมดไม่ขึ้นกับพิกเซล จึงเก็บลงตะกร้า/ออเดอร์แล้วนำไปตัดรูปจริงตอนพิมพ์ได้ด้วยสูตรเดียวกัน
 */

export type Crop = { zoom: number; x: number; y: number };

export const DEFAULT_CROP: Crop = { zoom: 1, x: 0.5, y: 0.5 };
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

export const normalizeCrop = (c: Crop): Crop => ({
  zoom: clamp(Number.isFinite(c.zoom) ? c.zoom : 1, MIN_ZOOM, MAX_ZOOM),
  x: clamp(Number.isFinite(c.x) ? c.x : 0.5, 0, 1),
  y: clamp(Number.isFinite(c.y) ? c.y : 0.5, 0, 1),
});

export type CropLayout = {
  /** ขนาดและตำแหน่งของรูป เป็น % ของกล่อง (ใช้กับ position:absolute) */
  width: number;
  height: number;
  left: number;
  top: number;
  /** ส่วนที่ล้นกล่อง เทียบกับขนาดกล่อง (0 = ไม่ล้น เลื่อนไม่ได้) */
  overflowX: number;
  overflowY: number;
};

export function cropLayout(
  boxRatio: number,
  imageRatio: number | null | undefined,
  crop: Crop
): CropLayout {
  const { zoom, x, y } = normalizeCrop(crop);

  // ขนาด "cover" เทียบกล่อง: ด้านที่สั้นกว่าพอดีกล่อง อีกด้านล้น
  let w = 1;
  let h = 1;
  if (imageRatio && imageRatio > 0 && boxRatio > 0) {
    if (imageRatio > boxRatio) w = imageRatio / boxRatio;
    else h = boxRatio / imageRatio;
  }
  w *= zoom;
  h *= zoom;

  return {
    width: w * 100,
    height: h * 100,
    left: -(w - 1) * x * 100,
    top: -(h - 1) * y * 100,
    overflowX: w - 1,
    overflowY: h - 1,
  };
}

/** ลากรูปด้วยระยะ dx, dy (px) บนกล่องขนาด boxW × boxH → crop ใหม่ */
export function panCrop(
  crop: Crop,
  dx: number,
  dy: number,
  boxW: number,
  boxH: number,
  layout: Pick<CropLayout, "overflowX" | "overflowY">
): Crop {
  const next = { ...normalizeCrop(crop) };
  if (layout.overflowX > 0 && boxW > 0) {
    next.x = clamp(next.x - dx / (layout.overflowX * boxW), 0, 1);
  }
  if (layout.overflowY > 0 && boxH > 0) {
    next.y = clamp(next.y - dy / (layout.overflowY * boxH), 0, 1);
  }
  return next;
}
