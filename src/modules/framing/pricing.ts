/**
 * Pure pricing logic for customised frames.
 *
 * This file must stay free of server-only imports: the product page uses it to
 * show a live price, and the checkout server uses the very same function to
 * compute the amount that is actually charged (the client is never trusted).
 *
 * Formula (all amounts in THB, rounded to whole baht):
 *   unitPrice = base
 *             + option.priceModifier
 *             + frameCost
 *             + mat.price
 *   base      = product.price × width × height   (customizable products:
 *               product.price is the price per square inch of artwork)
 *             = product.price                    (other products)
 *   frameCost = frame.pricePerInch × framePerimeterInches
 *   framePerimeterInches = 2 × (outerWidth + outerHeight) + 8 × frame.widthInches
 *   outerWidth / outerHeight = artwork size (+ 2 × MAT_BORDER_INCHES when a mat is chosen)
 *   (the "8 × frame face width" part is the allowance for the 4 mitred corners)
 *
 * Products with a linked frame (product.frame) are sold at their own price:
 * only that frame may be chosen, and frameCost is 0 (base still scales with size).
 */

export const MAT_BORDER_INCHES = 2;
export const MIN_SIZE_INCHES = 4;
export const MAX_SIZE_INCHES = 48;
export const MITRE_CORNERS = 4;

export const SIZE_PRESETS = [
  { label: "8 × 10", width: 8, height: 10 },
  { label: "11 × 14", width: 11, height: 14 },
  { label: "16 × 20", width: 16, height: 20 },
  { label: "20 × 24", width: 20, height: 24 },
] as const;

export type FramingSelection = {
  optionName?: string | null;
  frameId?: string | null;
  matId?: string | null;
  widthInches?: number | null;
  heightInches?: number | null;
};

type PricingProduct = {
  price: number;
  customizable?: boolean | null;
  /** Frame linked to the product (ID, or the populated doc) */
  frame?: string | { id: string } | null;
  options?: { name: string; priceModifier: number }[] | null;
};

type PricingFrame = { id?: string; name?: string; pricePerInch: number; widthInches: number };

/** ID of the frame linked to the product, or null when any frame may be chosen */
export const linkedFrameId = (product: Pick<PricingProduct, "frame">) =>
  !product.frame
    ? null
    : typeof product.frame === "object"
      ? product.frame.id
      : product.frame;
type PricingMat = { name?: string; price?: number | null };

export class PricingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PricingError";
  }
}

export type PriceBreakdown = {
  unitPrice: number;
  /** ราคาสินค้า (สินค้าปรับแต่งได้ = product.price × กว้าง × สูง) */
  base: number;
  /** กว้าง × สูง (ตร.นิ้ว) เมื่อเป็นสินค้าปรับแต่งได้ ไม่งั้น null */
  areaSqInches: number | null;
  optionModifier: number;
  frameCost: number;
  matCost: number;
  /** Human readable lines, e.g. "Frame: Gold teak", "Size: 16 × 20 in" */
  summary: string[];
};

const round = (value: number) => Math.round(value);

export function calculateLinePrice(args: {
  product: PricingProduct;
  selection: FramingSelection;
  frame?: PricingFrame | null;
  mat?: PricingMat | null;
}): PriceBreakdown {
  const { product, selection, frame, mat } = args;
  const summary: string[] = [];

  // --- product option (e.g. "Large") -------------------------------------
  let optionModifier = 0;
  if (selection.optionName) {
    const option = product.options?.find((o) => o.name === selection.optionName);
    if (!option) {
      throw new PricingError(`Option "${selection.optionName}" is not available`);
    }
    optionModifier = option.priceModifier;
    summary.push(`Option: ${option.name}`);
  }

  let base = product.price;
  let areaSqInches: number | null = null;
  let frameCost = 0;
  let matCost = 0;

  // --- framing ------------------------------------------------------------
  if (product.customizable) {
    const { widthInches: w, heightInches: h } = selection;

    if (!frame) throw new PricingError("Please choose a frame");
    const fixedFrameId = linkedFrameId(product);
    if (fixedFrameId && frame.id !== fixedFrameId) {
      throw new PricingError("This frame is not available for this product");
    }
    if (!w || !h || !Number.isFinite(w) || !Number.isFinite(h)) {
      throw new PricingError("Please enter the artwork size");
    }
    if (
      w < MIN_SIZE_INCHES || h < MIN_SIZE_INCHES ||
      w > MAX_SIZE_INCHES || h > MAX_SIZE_INCHES
    ) {
      throw new PricingError(
        `Size must be between ${MIN_SIZE_INCHES} and ${MAX_SIZE_INCHES} inches`
      );
    }

    // ราคาสินค้าของสินค้าปรับแต่งได้ = ราคาต่อตารางนิ้ว × กว้าง × สูง (ขนาดภาพ)
    areaSqInches = w * h;
    base = round(product.price * areaSqInches);

    const matBorder = mat ? MAT_BORDER_INCHES : 0;
    const outerW = w + 2 * matBorder;
    const outerH = h + 2 * matBorder;
    const perimeter =
      2 * (outerW + outerH) + 2 * MITRE_CORNERS * frame.widthInches;

    // linked frame → the product price already includes the frame
    frameCost = fixedFrameId ? 0 : round(frame.pricePerInch * perimeter);
    matCost = mat ? round(mat.price ?? 0) : 0;

    summary.push(`Frame: ${frame.name ?? "-"}`);
    if (mat) summary.push(`Mat: ${mat.name ?? "-"}`);
    summary.push(`Size: ${w} × ${h} in`);
  }

  const unitPrice = round(base + optionModifier + frameCost + matCost);
  if (unitPrice < 0) throw new PricingError("Invalid price");

  return {
    unitPrice,
    base,
    areaSqInches,
    optionModifier,
    frameCost,
    matCost,
    summary,
  };
}
