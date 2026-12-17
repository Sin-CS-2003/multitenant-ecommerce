import type Stripe from "stripe";

export type ProductMetadata = {
    stripeAccountId: string;
    id: string;
    name: string;
    price: number;
    /** JSON string of the customer's choices (frame, mat, size, option). */
    selection?: string;
};

export type OrderSelection = {
    optionName?: string;
    frameName?: string;
    matName?: string;
    widthInches?: number;
    heightInches?: number;
    artworkId?: string;
};

export type CheckoutMetadata = {
    userId: string;
};

export type ExpandLineItem = Stripe.LineItem & {
    price: Stripe.Price & {
        product: Stripe.Product & {
            metadata: ProductMetadata,
        };
    };
};
