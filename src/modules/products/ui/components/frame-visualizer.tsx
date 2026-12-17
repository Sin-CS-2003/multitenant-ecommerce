import Image from "next/image";

interface FrameVisualizerProps {
  /** รูปที่จะใส่ในกรอบ (รูปของลูกค้า) ถ้าไม่มีจะแสดงพื้นที่ว่างพร้อมข้อความ */
  imageSrc?: string | null;
  frameColor?: string;           // สีกรอบสำรอง เมื่อไม่มีรูปลายกรอบ
  frameImageSrc?: string | null; // รูปกรอบทั้งอัน (กลางภาพโปร่งใส) ใช้เป็นขอบแบบ 9-slice
  frameSlicePercent?: number;    // ความหนาขอบในรูปกรอบ เป็น % ของรูป
  matColor: string;              // สีกระดาษขอบ
  frameWidth: number;            // ความหนากรอบ (px) 0 = ไม่มีกรอบ
  matWidth: number;              // ความหนากระดาษขอบ (px) 0 = ไม่มี Mat
  aspectRatio?: number;          // กว้าง/สูง ของรูป
  alt?: string;
}

export const FrameVisualizer = ({
  imageSrc,
  frameColor = "#2b2b2b",
  frameImageSrc,
  frameSlicePercent = 16,
  matColor,
  frameWidth,
  matWidth,
  aspectRatio = 4 / 3,
  alt = "Framed image preview",
}: FrameVisualizerProps) => {
  // Layer 1: กรอบ — ใช้รูปกรอบเป็น border-image เพื่อให้มุม/ลายยืดตามขนาดจริง
  const frameStyle: React.CSSProperties =
    frameWidth <= 0
      ? {}
      : frameImageSrc
      ? {
          borderStyle: "solid",
          borderWidth: frameWidth,
          borderImageSource: `url("${frameImageSrc}")`,
          borderImageSlice: `${frameSlicePercent}%`,
          borderImageRepeat: "stretch",
        }
      : { border: `${frameWidth}px solid ${frameColor}` };

  return (
    <div className="flex justify-center items-center p-4 bg-gray-100 rounded-lg">
      <div
        className="relative transition-all duration-300 ease-in-out max-w-full"
        style={{
          ...frameStyle,
          boxShadow:
            "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
        }}
      >
        {/* Layer 2: กระดาษขอบ (Mat Board) */}
        <div
          className="relative transition-all duration-300 ease-in-out"
          style={{
            backgroundColor: matWidth > 0 ? matColor : "transparent",
            padding: `${matWidth}px`,
            boxShadow: matWidth > 0 ? "inset 0 0 10px rgba(0,0,0,0.2)" : undefined,
          }}
        >
          {/* Layer 3: รูปภาพ */}
          <div
            className="relative bg-white w-[260px] sm:w-[320px] lg:w-[380px] overflow-hidden"
            style={{ aspectRatio }}
          >
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt={alt}
                fill
                sizes="380px"
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100 px-4 text-center text-sm text-muted-foreground">
                อัปโหลดรูปของคุณเพื่อดูตัวอย่างในกรอบ
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
