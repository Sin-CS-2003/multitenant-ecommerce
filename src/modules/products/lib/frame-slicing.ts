/**
 * รูปลายกรอบที่แอดมินอัปโหลดมักเป็น "ภาพถ่ายกรอบทั้งอัน" (พื้นโปร่งใส, กลางกรอบโปร่งใส,
 * มีขอบว่างรอบนอก) ถ้าเอาไปปูเป็น background แบบ cover จะถูกตัดเหลือแค่เศษมุม
 * ฟังก์ชันนี้ตัดขอบว่างออกและวัดความหนาของตัวกรอบ เพื่อนำไปใช้กับ CSS border-image
 * (แบ่ง 9 ส่วน: มุม 4 + ขอบ 4 ยืดตามความยาว) ให้กรอบพอดีกับสัดส่วนใดก็ได้
 */

export type FrameSlice = {
  /** รูปกรอบที่ตัดขอบว่างออกแล้ว (blob URL) */
  url: string;
  /** ความหนาของตัวกรอบ หน่วยพิกเซลของรูปที่ตัดแล้ว (ใช้เป็น border-image-slice) */
  slice: number;
  /** ขนาดรูปที่ตัดแล้ว */
  width: number;
  height: number;
};

const ALPHA_MIN = 40; // พิกเซลที่ alpha ต่ำกว่านี้ถือว่าโปร่งใส
const MAX_SIDE = 900; // ย่อรูปให้ไม่ใหญ่เกินจำเป็น

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("frame image failed to load"));
    img.src = src;
  });

export async function prepareFrameSlice(src: string): Promise<FrameSlice | null> {
  const img = await loadImage(src);

  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);

  // getImageData โยน error ถ้า canvas ถูก taint (CORS) → ผู้เรียกจะ fallback เอง
  const { data } = ctx.getImageData(0, 0, w, h);
  const alphaAt = (x: number, y: number) => data[(y * w + x) * 4 + 3] ?? 0;

  // 1) กรอบล้อมรอบส่วนที่ไม่โปร่งใส
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (alphaAt(x, y) > ALPHA_MIN) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;

  // 2) ต้องเป็นกรอบจริง: กลางภาพโปร่งใส ถ้าไม่ใช่ (เช่น ลายไม้ทั้งแผ่น) ให้ใช้วิธีเดิม
  if (alphaAt(minX + Math.floor(cw / 2), minY + Math.floor(ch / 2)) > ALPHA_MIN) {
    return null;
  }

  // 3) วัดระยะจากขอบรูปที่ตัดแล้วถึง "ช่องโปร่งใสตรงกลาง" ที่ตำแหน่ง 30% และ 70%
  //    (เลี่ยงลายประดับกลางขอบ/มุม) — นับรวมช่องว่างเล็ก ๆ ที่ขอบนอกกรอบด้วย
  const run = (
    fixed: number,
    horizontal: boolean,
    fromEnd: boolean
  ): number => {
    const len = horizontal ? cw : ch;
    let n = 0;
    let seenSolid = false;
    for (let i = 0; i < len; i++) {
      const pos = fromEnd ? len - 1 - i : i;
      const a = horizontal
        ? alphaAt(minX + pos, minY + fixed)
        : alphaAt(minX + fixed, minY + pos);
      if (a > ALPHA_MIN) seenSolid = true;
      else if (seenSolid) break; // ถึงช่องโปร่งใสตรงกลางแล้ว
      n++;
    }
    return n;
  };

  const samples: number[] = [];
  for (const f of [0.3, 0.7]) {
    const row = Math.floor(ch * f);
    const col = Math.floor(cw * f);
    samples.push(run(row, true, false), run(row, true, true));
    samples.push(run(col, false, false), run(col, false, true));
  }
  samples.sort((a, b) => a - b);
  const slice = samples[Math.floor(samples.length / 2)]; // ค่ากลาง
  if (!slice || slice * 2 >= Math.min(cw, ch)) return null;

  // 4) ตัดขอบว่างออกแล้วส่งเป็น blob URL
  const out = document.createElement("canvas");
  out.width = cw;
  out.height = ch;
  out.getContext("2d")!.drawImage(canvas, minX, minY, cw, ch, 0, 0, cw, ch);

  const blob: Blob | null = await new Promise((res) => out.toBlob(res, "image/png"));
  if (!blob) return null;

  return { url: URL.createObjectURL(blob), slice, width: cw, height: ch };
}
