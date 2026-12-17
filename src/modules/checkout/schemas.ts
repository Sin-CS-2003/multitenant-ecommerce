import z from "zod";

/** One line of the cart as sent from the browser. Only IDs and choices — never prices. */
export const cartLineSchema = z.object({
  lineId: z.string().optional(),
  productId: z.string().min(1),
  optionName: z.string().nullish(),
  frameId: z.string().nullish(),
  matId: z.string().nullish(),
  widthInches: z.number().positive().nullish(),
  heightInches: z.number().positive().nullish(),
  /** ID of the customer's uploaded image (media collection) */
  artworkId: z.string().nullish(),
});

export type CartLineInput = z.infer<typeof cartLineSchema>;
