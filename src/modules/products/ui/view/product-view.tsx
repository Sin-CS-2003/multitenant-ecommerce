"use client";

// TODO: Add real ratings

import Link from "next/link";
import Image from "next/image";
// (เพิ่ม/แก้ไข) import useEffect เพิ่มเข้ามา
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import {
  CheckIcon,
  CropIcon,
  LinkIcon,
  StarIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { RichText } from "@payloadcms/richtext-lexical/react";

import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StarRating } from "@/components/star-rating";
import { VerifiedBadge } from "@/components/verified-badge";
import { useI18n } from "@/i18n/provider";
import { pricingErrorKey } from "@/i18n/dictionaries";
import { formatCurrency, generateTenantURL } from "@/lib/utils";
// (เพิ่ม) Import Product type
import { Product } from "@/payload-types";
import {
  calculateLinePrice,
  linkedFrameId,
  MAT_BORDER_INCHES,
  MAX_SIZE_INCHES,
  MIN_SIZE_INCHES,
  PricingError,
  SIZE_PRESETS,
} from "@/modules/framing/pricing";
import { useImageRatio } from "../../hooks/use-image-ratio";
import { DEFAULT_CROP, MAX_ZOOM, MIN_ZOOM, type Crop } from "../../lib/crop";

import { FrameVisualizer } from "../components/frame-visualizer";
import {
  FramingCustomizer,
  type CustomizerValue,
} from "../components/framing-customizer";
import { ImageCropDialog, type CropSize } from "../components/image-crop-dialog";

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
  const { t, locale } = useI18n();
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
  // สินค้าที่ผูกลายกรอบไว้ → แสดงเฉพาะกรอบนั้น
  const fixedFrameId = linkedFrameId(productData);
  const frames = useMemo(() => {
    const all = framing?.frames ?? [];
    return fixedFrameId ? all.filter((f) => f.id === fixedFrameId) : all;
  }, [framing, fixedFrameId]);
  const mats = useMemo(() => framing?.mats ?? [], [framing]);

  const [custom, setCustom] = useState<CustomizerValue>({
    frameId: fixedFrameId, // ผูกกรอบไว้ → เลือกให้เลย
    matId: null,
    widthInches: SIZE_PRESETS[0].width,
    heightInches: SIZE_PRESETS[0].height,
  });

  // --- รูปของลูกค้า (พรีวิวในเครื่อง) + รักษาสัดส่วนตามรูป ---
  // originalImageUrl = ไฟล์ที่ลูกค้าเลือก, userImageUrl = รูปหลังครอป (ใช้แสดงในกรอบ)
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  // ไฟล์ที่เพิ่งเลือก ยังไม่ได้กด "ใช้รูปนี้" — ถ้ายกเลิกจะทิ้งไป ไม่ทับรูปเดิม
  const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null);
  const [userImageUrl, setUserImageUrl] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  // ปรับละเอียดหลังครอป: ลากรูปในกรอบ + ซูม
  const [crop, setCrop] = useState<Crop>(DEFAULT_CROP);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [keepRatio, setKeepRatio] = useState(true);
  const userRatio = useImageRatio(userImageUrl);

  useEffect(() => {
    // คืนหน่วยความจำของ blob URL เมื่อเปลี่ยนรูป/ปิดหน้า
    return () => {
      if (userImageUrl) URL.revokeObjectURL(userImageUrl);
    };
  }, [userImageUrl]);

  useEffect(() => {
    return () => {
      if (originalImageUrl) URL.revokeObjectURL(originalImageUrl);
    };
  }, [originalImageUrl]);

  const snapInches = (n: number) =>
    Math.min(Math.max(Math.round(n * 2) / 2, MIN_SIZE_INCHES), MAX_SIZE_INCHES);

  // ได้สัดส่วนรูปแล้ว → ตั้งความสูงให้ตามความกว้าง (เช่น รูป 16:9 กว้าง 8 → สูง 4.5)
  useEffect(() => {
    if (!userRatio || !keepRatio) return;
    setCustom((c) => {
      const h = snapInches(c.widthInches / userRatio);
      return h === c.heightInches ? c : { ...c, heightInches: h };
    });
  }, [userRatio, keepRatio]);

  // แก้ความกว้าง/สูง/Preset → อีกด้านตามสัดส่วนรูปอัตโนมัติ
  const handleCustomChange = (next: CustomizerValue) => {
    if (userRatio && keepRatio) {
      const widthChanged = next.widthInches !== custom.widthInches;
      const heightChanged = next.heightInches !== custom.heightInches;
      if (widthChanged) {
        next = { ...next, heightInches: snapInches(next.widthInches / userRatio) };
      } else if (heightChanged) {
        next = { ...next, widthInches: snapInches(next.heightInches * userRatio) };
      }
    }
    setCustom(next);
  };

  const handleUserFile = (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) {
      toast.error(t("upload.badType"));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(t("upload.tooLarge"));
      return;
    }
    setPendingImageUrl(URL.createObjectURL(file));
    setCropOpen(true);
  };

  const handleCropped = (url: string, size: CropSize) => {
    if (pendingImageUrl) setOriginalImageUrl(pendingImageUrl);
    setPendingImageUrl(null);
    setUserImageUrl(url);
    setCrop(DEFAULT_CROP); // รูปใหม่ → เริ่มกึ่งกลางใหม่
    if (size) {
      setCustom((c) => ({ ...c, widthInches: size.width, heightInches: size.height }));
    }
  };

  const handleCropOpenChange = (open: boolean) => {
    setCropOpen(open);
    // ปิดโดยไม่กด "ใช้รูปนี้" → ทิ้งไฟล์ที่เพิ่งเลือก (handleCropped ล้างค่าไว้ก่อนแล้วถ้าครอปสำเร็จ)
    if (!open) {
      setPendingImageUrl((p) => {
        if (p) URL.revokeObjectURL(p);
        return null;
      });
    }
  };

  const removeUserImage = () => {
    setUserImageUrl(null);
    setOriginalImageUrl(null);
    setCrop(DEFAULT_CROP);
  };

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
                imageSrc={userImageUrl}
                crop={crop}
                onCropChange={userImageUrl ? setCrop : undefined}
                frameImageSrc={
                  selectedFrame && typeof selectedFrame.image === "object"
                    ? selectedFrame.image?.url
                    : null
                }
                matColor={selectedMat?.colorCode ?? "transparent"}
                aspectRatio={
                  custom.widthInches > 0 && custom.heightInches > 0
                    ? custom.widthInches / custom.heightInches
                    : 4 / 3
                }
                artworkWidthInches={custom.widthInches || 8}
                frameWidthInches={selectedFrame?.widthInches ?? 0.75}
                matWidthInches={selectedMat ? MAT_BORDER_INCHES : 0}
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
                    disabled={customizable && !!pricing.error}
                    onAdded={() => toast.success(t("product.addedToCart"))}
                  />
                  <Button
                    className="size-10"
                    variant="elevated"
                    onClick={() => {
                      setIsCopied(true);
                      navigator.clipboard.writeText(window.location.href);
                      toast.success(t("product.urlCopied"));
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
                    ? t("product.noRefunds")
                    : t("product.refund", {
                        // "30-day" → "30 วัน" ในภาษาไทย
                        policy:
                          locale === "th"
                            ? String(data.refundPolicy).replace(/-day$/, " วัน")
                            : String(data.refundPolicy),
                      })}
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
                {data.tenant.stripeDetailsSubmitted && (
                  <VerifiedBadge label={t("product.verifiedStore")} />
                )}
              </Link>
              <div className="w-px h-4 bg-gray-300 hidden sm:block"></div>
              <div className="flex items-center gap-3">
                <StarRating rating={data.reviewRating} iconClassName="size-4" />
                <span className="font-medium text-black">
                  {t("product.ratings", { count: data.reviewCount })}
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
                  {t("product.selectOption")}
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
                <section className="pt-4">
                  <h3 className="text-sm font-medium mb-2">
                    {t("upload.title")}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3">
                    {/* ซ่อน input ของเบราว์เซอร์ ("Choose File / No file chosen") แล้วใช้ปุ่มแทน */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => {
                        handleUserFile(e.target.files?.[0]);
                        e.target.value = ""; // เลือกไฟล์เดิมซ้ำได้
                      }}
                      className="sr-only"
                      tabIndex={-1}
                      aria-hidden
                    />
                    <Button
                      type="button"
                      variant="elevated"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <UploadIcon className="size-4" />
                      {userImageUrl ? t("upload.change") : t("upload.upload")}
                    </Button>
                    {userImageUrl ? (
                      <>
                        <Button
                          type="button"
                          variant="elevated"
                          onClick={() => setCropOpen(true)}
                        >
                          <CropIcon className="size-4" />
                          {t("upload.recrop")}
                        </Button>
                        <Button
                          type="button"
                          variant="elevated"
                          onClick={removeUserImage}
                        >
                          <Trash2Icon className="size-4" />
                          {t("upload.remove")}
                        </Button>
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        {t("upload.hint")}
                      </span>
                    )}
                  </div>
                  {userImageUrl && (
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                      <label className="flex items-center gap-2">
                        {t("upload.zoom")}
                        <input
                          type="range"
                          min={MIN_ZOOM}
                          max={MAX_ZOOM}
                          step={0.05}
                          value={crop.zoom}
                          onChange={(e) =>
                            setCrop((c) => ({ ...c, zoom: Number(e.target.value) }))
                          }
                          aria-label={t("upload.zoom")}
                        />
                        <span className="w-10 tabular-nums">
                          {crop.zoom.toFixed(2)}×
                        </span>
                      </label>
                      <button
                        type="button"
                        className="underline"
                        onClick={() => setCrop(DEFAULT_CROP)}
                      >
                        {t("upload.resetPosition")}
                      </button>
                      <p className="w-full text-xs text-muted-foreground">
                        {t("upload.dragHint")}
                      </p>
                    </div>
                  )}
                  {userImageUrl && (
                    <label className="mt-3 flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={keepRatio}
                        onChange={(e) => setKeepRatio(e.target.checked)}
                      />
                      {t("upload.keepRatio")}
                      {userRatio ? ` (${userRatio.toFixed(2)}:1)` : ""}
                    </label>
                  )}
                  <ImageCropDialog
                    open={cropOpen}
                    onOpenChange={handleCropOpenChange}
                    imageSrc={pendingImageUrl ?? originalImageUrl}
                    initialSize={{ width: custom.widthInches, height: custom.heightInches }}
                    onCropped={handleCropped}
                  />
                </section>
                <FramingCustomizer
                  frames={frames}
                  mats={mats}
                  value={custom}
                  onChange={handleCustomChange}
                  showFramePrice={!fixedFrameId}
                />
                {pricing.breakdown ? (
                  <ul className="text-sm text-muted-foreground border rounded-md p-3 mt-2 space-y-1">
                    <li className="flex justify-between gap-2">
                      <span>
                        {t("price.product")}
                        {pricing.breakdown.areaSqInches !== null && (
                          <span className="block text-xs">
                            {t("price.area", {
                              w: custom.widthInches,
                              h: custom.heightInches,
                              area: pricing.breakdown.areaSqInches.toLocaleString(),
                              price: formatCurrency(productData.price),
                            })}
                          </span>
                        )}
                      </span>
                      <span>{formatCurrency(pricing.breakdown.base)}</span>
                    </li>
                    {pricing.breakdown.optionModifier !== 0 && (
                      <li className="flex justify-between"><span>{t("price.option")}</span><span>{formatCurrency(pricing.breakdown.optionModifier)}</span></li>
                    )}
                    {!fixedFrameId && (
                      <li className="flex justify-between"><span>{t("price.frame")}</span><span>{formatCurrency(pricing.breakdown.frameCost)}</span></li>
                    )}
                    {pricing.breakdown.matCost > 0 && (
                      <li className="flex justify-between"><span>{t("price.mat")}</span><span>{formatCurrency(pricing.breakdown.matCost)}</span></li>
                    )}
                    <li className="flex justify-between font-semibold text-black border-t pt-1"><span>{t("price.total")}</span><span>{formatCurrency(pricing.breakdown.unitPrice)}</span></li>
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground mt-2">
                    {(() => {
                      const k = pricing.error ? pricingErrorKey(pricing.error) : null;
                      return k ? t(k.key, k.vars) : pricing.error;
                    })()}
                  </p>
                )}
              </>
            )}

          </div>

          {/* ส่วน Description (คงเดิม) */}
          <div className="mx-6 mt-6 border-b"></div>

          <div className="p-6 pt-4">
            <h3 className="text-lg font-semibold mb-2">{t("product.description")}</h3>
            {data.description ? (
              <RichText data={data.description} />
            ) : (
              <p className="font-medium text-muted-foreground italic">
                {t("product.noDescription")}
              </p>
            )}
          </div>

          {/* ส่วน Reviews (คงเดิม) */}
          <div className="mx-6 border-b"></div>

          <div className="m-6 p-6 border rounded-lg">
            <h3 className="text-lg font-semibold mb-4">{t("product.customerReviews")}</h3>
            <div className="flex items-center gap-x-2 font-medium mb-4">
              <StarIcon className="size-5 fill-black text-black" />
              <p className="text-xl">{data.reviewRating.toFixed(1)}</p>
              <p className="text-sm text-muted-foreground">
                {t("product.basedOn", { count: data.reviewCount })}
              </p>
            </div>

            <div className="grid grid-cols-[auto_1fr_auto] gap-3 items-center">
              {[5, 4, 3, 2, 1].map((stars) => (
                <Fragment key={stars}>
                  <div className="font-medium text-sm w-12">{t("product.stars", { count: stars })}</div>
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