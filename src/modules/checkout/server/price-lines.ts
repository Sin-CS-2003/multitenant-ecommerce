import type { Payload } from "payload";
import { TRPCError } from "@trpc/server";

import type { Product } from "@/payload-types";
import {
  calculateLinePrice,
  PricingError,
} from "@/modules/framing/pricing";

import type { CartLineInput } from "../schemas";
import type { OrderSelection } from "../types";

export type PricedLine = {
  lineId?: string;
  product: Product;
  unitPrice: number;
  summary: string[];
  selection: OrderSelection;
};

/**
 * Re-prices every cart line from the database. Prices, frames and mats are
 * looked up by ID, so nothing the browser sends can change what is charged.
 */
export async function priceCartLines(
  db: Payload,
  items: CartLineInput[],
  tenantSlug?: string
): Promise<PricedLine[]> {
  const productIds = [...new Set(items.map((i) => i.productId))];
  const frameIds = [...new Set(items.map((i) => i.frameId).filter(Boolean))] as string[];
  const matIds = [...new Set(items.map((i) => i.matId).filter(Boolean))] as string[];

  const artworkIds = [...new Set(items.map((i) => i.artworkId).filter(Boolean))] as string[];

  const [products, frames, mats, artworks] = await Promise.all([
    db.find({
      collection: "products",
      depth: 2, // image, tenant, tenant.image
      pagination: false,
      where: {
        and: [
          { id: { in: productIds } },
          { isArchived: { not_equals: true } },
          ...(tenantSlug ? [{ "tenant.slug": { equals: tenantSlug } }] : []),
        ],
      },
    }),
    frameIds.length
      ? db.find({ collection: "frames", depth: 0, pagination: false, where: { id: { in: frameIds } } })
      : Promise.resolve({ docs: [] }),
    matIds.length
      ? db.find({ collection: "mats", depth: 0, pagination: false, where: { id: { in: matIds } } })
      : Promise.resolve({ docs: [] }),
    artworkIds.length
      ? db.find({ collection: "media", depth: 0, pagination: false, where: { id: { in: artworkIds } } })
      : Promise.resolve({ docs: [] }),
  ]);

  if (products.docs.length !== productIds.length) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Products not found" });
  }

  const productById = new Map(products.docs.map((p) => [p.id, p]));
  const frameById = new Map(frames.docs.map((f) => [f.id, f]));
  const matById = new Map(mats.docs.map((m) => [m.id, m]));

  return items.map((item) => {
    const product = productById.get(item.productId)!;
    const frame = item.frameId ? frameById.get(item.frameId) : undefined;
    const mat = item.matId ? matById.get(item.matId) : undefined;

    if (product.customizable) {
      // A product tied to one frame can only be bought with that frame.
      const lockedFrameId =
        typeof product.frame === "object" && product.frame ? product.frame.id : product.frame;
      if (lockedFrameId && item.frameId !== lockedFrameId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This product uses a fixed frame" });
      }
      if (item.artworkId && !artworks.docs.some((a) => a.id === item.artworkId)) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Uploaded image not found" });
      }
      if (item.frameId && !frame) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Frame not found" });
      }
      if (item.matId && !mat) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Mat not found" });
      }
    }

    try {
      const breakdown = calculateLinePrice({
        product,
        selection: item,
        frame,
        mat,
      });

      const customizable = Boolean(product.customizable);
      const artworkId = customizable ? item.artworkId || undefined : undefined;
      if (artworkId) breakdown.summary.push("Artwork: customer's own image");

      return {
        lineId: item.lineId,
        product,
        unitPrice: breakdown.unitPrice,
        summary: breakdown.summary,
        selection: {
          optionName: item.optionName || undefined,
          frameName: customizable ? frame?.name : undefined,
          matName: customizable ? mat?.name : undefined,
          widthInches: customizable ? item.widthInches ?? undefined : undefined,
          heightInches: customizable ? item.heightInches ?? undefined : undefined,
          artworkId,
        },
      };
    } catch (error) {
      if (error instanceof PricingError) {
        throw new TRPCError({ code: "BAD_REQUEST", message: error.message });
      }
      throw error;
    }
  });
}
