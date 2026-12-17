"use client";

// TODO: Add real ratings

import Link from "next/link";
import Image from "next/image";
// (เพิ่ม/แก้ไข) import useEffect เพิ่มเข้ามา
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { CheckIcon, LinkIcon, StarIcon } from "lucide-react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { RichText } from "@payloadcms/richtext-lexical/react";

import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StarRating } from "@/components/star-rating";
import { formatCurrency, generateTenantURL } from "@/lib/utils";
// (เพิ่ม) Import Product type
import { Product } from "@/payload-types";
import {
  calculateLinePrice,
  MAT_BORDER_INCHES,
  MAX_SIZE_INCHES,
  MIN_SIZE_INCHES,
  PricingError,
  SIZE_PRESETS,
} from "@/modules/framing/pricing";

import { FrameVisualizer } from "../components/frame-visualizer";
import {
  FramingCustomizer,
  type CustomizerValue,
} from "../components/framing-customizer";

const CartButton = dynamic(
  () => import("../components/cart-button").then((mod) => mod.CartButton),
  {
    ssr: false,
    loading: () => (
      <Button disabled className="flex-1 bg-pink-400">
        Add to cart
      </Button>
    ),
  }
);

interface ProductViewProps {
  productId: string;
  tenantSlug: string;
}

// (เพิ่ม) สร้าง Type สำหรับ options
interface ProductOption {
  id?: string | null;
  name: string;
  priceModifier: number;
}

export const ProductView = ({ productId, tenantSlug }: ProductViewProps) => {
  const trpc = useTRPC();
  const router = useRouter();
  const { data } = useSuspenseQuery(
    trpc.products.getOne.queryOptions({ id: productId })
  );

  const [isCopied, setIsCopied] = useState(false);

  // (เพิ่ม) --- เริ่มส่วน Logic คำนวณราคา ---
  
  // แปลง data ให้เป็น type Product เพื่อให้เรียกใช้ .options ได้ง่าย
  const [productData] = useState<Product>(data as Product);

  // ตัวเลือกพื้นฐาน (ราคาปกติ)
  const baseOption: ProductOption = {
    name: "Standard",
    priceModifier: 0,
    id: "standard-option",
  };

  // รวมตัวเลือกทั้งหมด
  const allOptions: ProductOption[] = [
    baseOption,
    ...(productData.options || []),
  ];

  // State เก็บตัวเลือกที่กำลังเลือกอยู่
  const [selectedOption, setSelectedOption] = useState<ProductOption>(
    allOptions[0] ?? baseOption
  );
  
  // --- ตัวเลือกกรอบรูป (เฉพาะสินค้าที่เปิด customizable) ---
  const customizable = Boolean(productData.customizable);
  const { data: framing } = useQuery({
    ...trpc.framing.getOptions.queryOptions(),
    enabled: customizable,
  });
  // ถ้าสินค้าผูกกับกรอบเฉพาะแบบ ให้ลูกค้าใช้กรอบนั้นเท่านั้น (อยากได้แบบอื่นให้ไปดูสินค้าอื่น)
  const productFrameId =
    typeof productData.frame === "object" && productData.frame
      ? productData.frame.id
      : (productData.frame as string | null | undefined);
  const frames = useMemo(() => {
    const all = framing?.frames ?? [];
    return productFrameId ? all.filter((f) => f.id === productFrameId) : all;
  }, [framing, productFrameId]);
  const mats = useMemo(() => framing?.mats ?? [], [framing]);

  const [custom, setCustom] = useState<CustomizerValue>({
    frameId: null,
    matId: null,
    widthInches: SIZE_PRESETS[0].width,
    heightInches: SIZE_PRESETS[0].height,
  });

  // --- รูปของลูกค้า: พรีวิวทันทีจากไฟล์ในเครื่อง, อัปโหลดจริงตอนกดเพิ่มลงตะกร้า ---
  const [artworkFile, setArtworkFile] = useState<File | null>(null);
  const [artworkUrl, setArtworkUrl] = useState<string | null>(null);
  const [artworkRatio, setArtworkRatio] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  // remember the last upload so adding the same image twice does not upload twice
  const uploaded = useRef<{ file: File; id: string } | null>(null);

  useEffect(() => {
    if (!artworkFile) {
      setArtworkUrl(null);
      setArtworkRatio(null);
      return;
    }
    const url = URL.createObjectURL(artworkFile);
    setArtworkUrl(url);
    const img = new window.Image();
    img.onload = () => setArtworkRatio(img.naturalWidth / img.naturalHeight);
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [artworkFile]);

  const handlePickArtwork = (file: File) => {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error("รองรับเฉพาะไฟล์ PNG, JPG หรือ WebP");
      return;
    }
    if (file.size > 10_000_000) {
      toast.error("ไฟล์ใหญ่เกิน 10 MB");
      return;
    }
    setArtworkFile(file);
  };

  const handleMatchRatio = () => {
    if (!artworkRatio) return;
    const height = Math.round((custom.widthInches / artworkRatio) * 2) / 2;
    setCustom((c) => ({
      ...c,
      heightInches: Math.min(Math.max(height, MIN_SIZE_INCHES), MAX_SIZE_INCHES),
    }));
  };

  // อัปโหลดรูปไปที่ media แล้วคืน id เพื่อเก็บในตะกร้า/ออเดอร์
  const uploadArtwork = async (): Promise<{ artworkId?: string }> => {
    if (!artworkFile) return {};
    if (uploaded.current?.file === artworkFile) {
      return { artworkId: uploaded.current.id };
    }

    setIsUploading(true);
    try {
      const form = new FormData();
      form.append("file", artworkFile);
      form.append("_payload", JSON.stringify({ alt: "Customer artwork" }));

      const res = await fetch("/api/media", { method: "POST", body: form });

      if (res.status === 401 || res.status === 403) {
        toast.error("กรุณาเข้าสู่ระบบก่อนอัปโหลดรูป");
        router.push("/sign-in");
        throw new Error("unauthenticated");
      }
      if (!res.ok) {
        toast.error("อัปโหลดรูปไม่สำเร็จ ลองใหม่อีกครั้ง");
        throw new Error("upload failed");
      }

      const json = (await res.json()) as { doc: { id: string } };
      uploaded.current = { file: artworkFile, id: json.doc.id };
      return { artworkId: json.doc.id };
    } finally {
      setIsUploading(false);
    }
  };

  // เลือกลายกรอบแรกให้อัตโนมัติ จะได้เห็นพรีวิวและราคาทันที
  useEffect(() => {
    const first = frames[0];
    if (customizable && first) {
      setCustom((c) => (c.frameId ? c : { ...c, frameId: first.id }));
    }
  }, [customizable, frames]);

  const selectedFrame = frames.find((f) => f.id === custom.frameId) ?? null;
  const selectedMat = mats.find((m) => m.id === custom.matId) ?? null;

  // ราคานี้ใช้แสดงผลเท่านั้น — ตอนชำระเงิน server จะคำนวณใหม่ด้วยสูตรเดียวกัน
  const pricing = useMemo(() => {
    try {
      return {
        breakdown: calculateLinePrice({
          product: productData,
          selection: {
            optionName:
              selectedOption.id === "standard-option" ? null : selectedOption.name,
            frameId: custom.frameId,
            matId: custom.matId,
            widthInches: custom.widthInches,
            heightInches: custom.heightInches,
          },
          frame: selectedFrame,
          mat: selectedMat,
        }),
        error: null as string | null,
      };
    } catch (e) {
      if (e instanceof PricingError) return { breakdown: null, error: e.message };
      throw e;
    }
  }, [productData, selectedOption, custom, selectedFrame, selectedMat]);

  // ราคาที่แสดง: ถ้าคำนวณไม่ได้ (ยังไม่เลือกกรอบ) ให้โชว์ราคาเริ่มต้น + ตัวเลือก
  const calculatedPrice =
    pricing.breakdown?.unitPrice ??
    productData.price + selectedOption.priceModifier;

  const hasRealOption = selectedOption.id !== "standard-option";
  const configurable = customizable || (productData.options?.length ?? 0) > 0;

  const cartSelection = {
    optionName: hasRealOption ? selectedOption.name : null,
    ...(customizable
      ? {
          frameId: custom.frameId,
          matId: custom.matId,
          widthInches: custom.widthInches,
          heightInches: custom.heightInches,
        }
      : {}),
  };

  // px ต่อนิ้วสำหรับพรีวิว: ให้ขนาดจริงของกรอบ/Mat สัมพันธ์กับขนาดภาพ
  const pxPerInch = 320 / Math.max(custom.widthInches || 8, 1);
  const previewFramePx = selectedFrame
    ? Math.min(Math.max(selectedFrame.widthInches * pxPerInch, 8), 56)
    : 0;
  const previewMatPx = selectedMat
    ? Math.min(Math.max(MAT_BORDER_INCHES * pxPerInch, 8), 70)
    : 0;

  const handleOptionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptionName = e.target.value;
    const option = allOptions.find(opt => opt.name === selectedOptionName);
    if (option) {
      setSelectedOption(option);
    }
  };
  // (เพิ่ม) --- จบส่วน Logic ---

  return (
    <div className="px-4 lg:px-12 py-10">
      <div className="border rounded-sm bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        {/* --- LEFT: รูปภาพ (คงเดิม) --- */}
        <div className="relative border-b lg:border-b-0 lg:border-r aspect-square lg:aspect-auto">
          {customizable ? (
            <div className="p-4 lg:sticky lg:top-4">
              <FrameVisualizer
                imageSrc={artworkUrl}
                frameSlicePercent={selectedFrame?.borderSlicePercent ?? 16}
                frameImageSrc={
                  selectedFrame && typeof selectedFrame.image === "object"
                    ? selectedFrame.image?.url
                    : null
                }
                matColor={selectedMat?.colorCode ?? "transparent"}
                frameWidth={previewFramePx}
                matWidth={previewMatPx}
                aspectRatio={
                  custom.widthInches > 0 && custom.heightInches > 0
                    ? custom.widthInches / custom.heightInches
                    : 4 / 3
                }
                alt={data.name}
              />
            </div>
          ) : (
            <Image
              src={data.image?.url || "/placeholder.png"}
              alt={data.name}
              width={0}
              height={0}
              sizes="100vw"
              style={{ width: "100%", height: "auto" }}
            />
          )}
        </div>

        {/* --- RIGHT: เนื้อหา --- */}
        <div className="flex flex-col h-full">
          {/* Header Group */}
          <div className="p-6 pb-0 flex flex-col gap-4">
            <h1 className="text-4xl font-medium">{data.name}</h1>

            {/* Price & Action Row */}
            <div className="flex items-start justify-between w-full gap-4">
              {/* Price: ซ้าย (สีดำ) */}
              <div className="flex items-center h-10">
                <p className="text-3xl font-bold text-black">
                  {/* (แก้ไข) เปลี่ยนให้แสดงราคาที่คำนวณใหม่ calculatedPrice */}
                  {formatCurrency(calculatedPrice)}
                </p>
              </div>

              {/* Actions Group: ขวา (ปุ่ม + Refund text) */}
              <div className="flex flex-col items-end gap-2">
                {/* Buttons */}
                <div className="flex items-center gap-2">
                  <CartButton
                    // สินค้าที่ปรับแต่งได้ซื้อซ้ำได้ (คนละแบบ/ขนาด) จึงไม่เปลี่ยนเป็น "View in Library"
                    isPurchased={data.isPurchased && !customizable}
                    productId={productId}
                    tenantSlug={tenantSlug}
                    configurable={configurable}
                    selection={cartSelection}
                    prepareSelection={customizable ? uploadArtwork : undefined}
                    disabled={(customizable && !!pricing.error) || isUploading}
                    onAdded={() => toast.success("เพิ่มลงตะกร้าแล้ว")}
                  />
                  <Button
                    className="size-10"
                    variant="elevated"
                    onClick={() => {
                      setIsCopied(true);
                      navigator.clipboard.writeText(window.location.href);
                      toast.success("URL copied to clipboard");
                      setTimeout(() => setIsCopied(false), 1000);
                    }}
                    disabled={isCopied}
                  >
                    {isCopied ? (
                      <CheckIcon className="size-4" />
                    ) : (
                      <LinkIcon className="size-4" />
                    )}
                  </Button>
                </div>

                {/* Refund Policy */}
                <p className="text-sm font-medium text-muted-foreground text-right">
                  {data.refundPolicy === "no-refunds"
                    ? "No refunds"
                    : `${data.refundPolicy} money back guarantee`}
                </p>
              </div>
            </div>

            {/* Store & Ratings (คงเดิม) */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-2">
              <Link
                href={generateTenantURL(tenantSlug)}
                className="flex items-center gap-2 hover:opacity-80 transition"
              >
                {data.tenant.image?.url && (
                  <Image
                    src={data.tenant.image.url}
                    alt={data.tenant.name}
                    width={24}
                    height={24}
                    className="rounded-full border shrink-0 size-6"
                  />
                )}
                <span className="underline font-medium text-black">
                  {data.tenant.name}
                </span>
              </Link>
              <div className="w-px h-4 bg-gray-300 hidden sm:block"></div>
              <div className="flex items-center gap-3">
                <StarRating rating={data.reviewRating} iconClassName="size-4" />
                <span className="font-medium text-black">
                  {data.reviewCount} ratings
                </span>
              </div>
            </div>

            {/* --- (เพิ่ม) ส่วน Dropdown เลือกขนาด แทรกตรงนี้ตามที่ขอครับ --- */}
            {allOptions.length > 1 && (
              <div className="pt-4">
                <label
                  htmlFor="product-option"
                  className="text-sm font-medium text-gray-900 mb-2 block"
                >
                  Select Option:
                </label>
                <select
                  id="product-option"
                  value={selectedOption.name}
                  onChange={handleOptionChange}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {allOptions.map((option) => (
                    <option key={option.id || option.name} value={option.name}>
                      {option.name}{' '}
                      {option.priceModifier > 0
                        ? `(+${formatCurrency(option.priceModifier)})`
                        : option.priceModifier < 0
                        ? `(${formatCurrency(option.priceModifier)})`
                        : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {/* --- (จบส่วนที่เพิ่ม) --- */}

            {customizable && (
              <>
                <FramingCustomizer
                  frames={frames}
                  mats={mats}
                  value={custom}
                  onChange={setCustom}
                  artworkName={artworkFile?.name}
                  onPickArtwork={handlePickArtwork}
                  onClearArtwork={() => setArtworkFile(null)}
                  onMatchRatio={artworkRatio ? handleMatchRatio : undefined}
                  artworkRatio={artworkRatio}
                />
                {pricing.breakdown ? (
                  <ul className="text-sm text-muted-foreground border rounded-md p-3 mt-2 space-y-1">
                    <li className="flex justify-between"><span>ราคาสินค้า</span><span>{formatCurrency(pricing.breakdown.base)}</span></li>
                    {pricing.breakdown.optionModifier !== 0 && (
                      <li className="flex justify-between"><span>ตัวเลือก</span><span>{formatCurrency(pricing.breakdown.optionModifier)}</span></li>
                    )}
                    <li className="flex justify-between"><span>ค่ากรอบ</span><span>{formatCurrency(pricing.breakdown.frameCost)}</span></li>
                    {pricing.breakdown.matCost > 0 && (
                      <li className="flex justify-between"><span>ค่า Mat</span><span>{formatCurrency(pricing.breakdown.matCost)}</span></li>
                    )}
                    <li className="flex justify-between font-semibold text-black border-t pt-1"><span>รวม</span><span>{formatCurrency(pricing.breakdown.unitPrice)}</span></li>
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground mt-2">{pricing.error}</p>
                )}
              </>
            )}

          </div>

          {/* ส่วน Description (คงเดิม) */}
          <div className="mx-6 mt-6 border-b"></div>

          <div className="p-6 pt-4">
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            {data.description ? (
              <RichText data={data.description} />
            ) : (
              <p className="font-medium text-muted-foreground italic">
                No description provided
              </p>
            )}
          </div>

          {/* ส่วน Reviews (คงเดิม) */}
          <div className="mx-6 border-b"></div>

          <div className="m-6 p-6 border rounded-lg">
            <h3 className="text-lg font-semibold mb-4">Customer Reviews</h3>
            <div className="flex items-center gap-x-2 font-medium mb-4">
              <StarIcon className="size-5 fill-black text-black" />
              <p className="text-xl">{data.reviewRating.toFixed(1)}</p>
              <p className="text-sm text-muted-foreground">
                Based on {data.reviewCount} reviews
              </p>
            </div>

            <div className="grid grid-cols-[auto_1fr_auto] gap-3 items-center">
              {[5, 4, 3, 2, 1].map((stars) => (
                <Fragment key={stars}>
                  <div className="font-medium text-sm w-12">{stars} star</div>
                  <Progress
                    value={data.ratingDistribution[stars]}
                    className="h-2"
                  />
                  <div className="font-medium text-sm w-10 text-right">
                    {data.ratingDistribution[stars]}%
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProductViewSkeleton = () => {
  return (
    <div className="px-4 lg:px-12 py-10">
      <div className="border rounded-sm bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        <div className="relative min-h-[500px] lg:h-full border-b lg:border-b-0 lg:border-r">
          <Image
            src={"/placeholder.png"}
            alt="Placeholder"
            fill
            className="object-cover object-top"
          />
        </div>
        <div className="h-96 bg-gray-50/50"></div>
      </div>
    </div>
  );
};