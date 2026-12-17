import Image from "next/image";

interface FrameVisualizerProps {
  imageSrc: string;          // รูปภาพสินค้า/รูปที่ลูกค้าอัปโหลด
  frameColor?: string;       // สีกรอบ (ใช้เมื่อไม่มีรูปลายกรอบ)
  frameImageSrc?: string | null; // รูปลายกรอบ (ถ้ามี จะใช้แทนสี)
  matColor: string;          // สีกระดาษขอบ (เช่น white, #FDF5E6)
  frameWidth: number;        // ความหนากรอบ (px)
  matWidth: number;          // ความหนากระดาษขอบ (px)
  aspectRatio?: number;      // กว้าง/สูง ของรูป (ค่าเริ่มต้น 4/3)
  alt?: string;              // Alt text for the image
}

export const FrameVisualizer = ({
  imageSrc,
  frameColor = "#2b2b2b",
  frameImageSrc,
  matColor,
  frameWidth,
  matWidth,
  aspectRatio = 4 / 3,
  alt = "Framed image preview",
}: FrameVisualizerProps) => {
  return (
    <div className="flex justify-center items-center p-4 bg-gray-100 rounded-lg">
      {/* Layer 1: ตัวกรอบรูป (Frame) */}
      <div
        className="relative shadow-2xl transition-all duration-300 ease-in-out max-w-full"
        style={{
          backgroundColor: frameColor,
          ...(frameImageSrc
            ? {
                backgroundImage: `url("${frameImageSrc}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : {}),
          padding: `${frameWidth}px`,
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
        }}
      >
        {/* Layer 2: กระดาษขอบ (Mat Board) */}
        <div
          className="relative transition-all duration-300 ease-in-out"
          style={{
            backgroundColor: matColor,
            padding: `${matWidth}px`,
            boxShadow: "inset 0 0 10px rgba(0,0,0,0.2)",
          }}
        >
          {/* Layer 3: รูปภาพจริง (Image) */}
          <div
            className="relative bg-gray-200 w-[260px] sm:w-[320px] lg:w-[380px]"
            style={{ aspectRatio }}
          >
            <Image
              src={imageSrc}
              alt={alt}
              fill
              sizes="380px"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
