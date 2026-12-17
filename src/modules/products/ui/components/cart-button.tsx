import Link from "next/link";

import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button";

import { useCart } from "@/modules/checkout/hooks/use-cart";
import type { CartLineInput } from "@/modules/checkout/schemas";

interface Props {
    tenantSlug: string;
    productId: string;
    isPurchased?: boolean;
    /**
     * Products with options or framing can be bought several times in different
     * configurations, so every click adds a new line instead of toggling.
     */
    configurable?: boolean;
    selection?: Omit<CartLineInput, "productId" | "lineId">;
    disabled?: boolean;
    onAdded?: () => void;
};

export const CartButton = ({
    tenantSlug,
    productId,
    isPurchased,
    configurable,
    selection,
    disabled,
    onAdded,
}: Props) => {
    const cart = useCart(tenantSlug);

    if (isPurchased) {
        return (
            <Button
                variant="elevated"
                asChild
                className="flex-1 font-medium bg-white"
            >
                <Link prefetch href={`/library/${productId}`}>
                    View in Library
                </Link>
            </Button>
        );
    }

    if (configurable) {
        const inCart = cart.isProductInCart(productId);
        return (
            <Button
                variant="elevated"
                disabled={disabled}
                className={cn("flex-1 bg-pink-400", inCart && "bg-white")}
                onClick={() => {
                    cart.addLine({ productId, ...selection });
                    onAdded?.();
                }}
            >
                {inCart ? "Add another to cart" : "Add to cart"}
            </Button>
        );
    }

    return(
        <Button
            variant="elevated"
            className={cn("flex-1 bg-pink-400", cart.isProductInCart(productId) && "bg-white")}
            onClick={() => cart.toggleProduct(productId)}
        >
            {cart.isProductInCart(productId)
                ? "Remove from cart"
                : "Add to cart"
        }
        </Button>
    );
};
