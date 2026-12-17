import type { Area } from "react-easy-crop";

const MAX_SIDE = 2400; // จำกัดขนาดผลลัพธ์ ไม่ให้ใช้หน่วยความจำเกินจำเป็น

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image failed to load"));
    img.src = src;
  });

/** ตัดรูปตามพื้นที่ (พิกเซลของรูปต้นฉบับ) แล้วคืนเป็น blob URL */
export async function cropImageToUrl(src: string, area: Area): Promise<string> {
  const img = await loadImage(src);

  const scale = Math.min(1, MAX_SIDE / Math.max(area.width, area.height));
  const w = Math.max(1, Math.round(area.width * scale));
  const h = Math.max(1, Math.round(area.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas not supported");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, w, h);

  const blob: Blob | null = await new Promise((res) =>
    canvas.toBlob(res, "image/jpeg", 0.92)
  );
  if (!blob) throw new Error("crop failed");
  return URL.createObjectURL(blob);
}
