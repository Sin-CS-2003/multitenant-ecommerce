import { useCallback } from "react";
import { useShallow } from "zustand/react/shallow";

import type { CartLineInput } from "../schemas";
import { useCartStore, type CartLine } from "../store/use-card-store";

const EMPTY: CartLine[] = [];

export const useCart = (tenantSlug: string) => {
    const addItem = useCartStore((state) => state.addItem);
    const removeLine = useCartStore((state) => state.removeLine);
    const removeProduct = useCartStore((state) => state.removeProduct);
    const clearCart = useCartStore((state) => state.clearCart);
    const clearAllCarts = useCartStore((state) => state.clearAllCarts);

    const items = useCartStore(
        useShallow((state) => state.tenantCarts[tenantSlug]?.items ?? EMPTY)
    );

    const isProductInCart = useCallback((productId: string) => {
        return items.some((line) => line.productId === productId);
    }, [items]);

    /** Plain products: add if missing, remove if present. */
    const toggleProduct = useCallback((productId: string) => {
        if (items.some((line) => line.productId === productId)) {
            removeProduct(tenantSlug, productId);
        } else {
            addItem(tenantSlug, { productId });
        }
    }, [items, addItem, removeProduct, tenantSlug]);

    /** Customised products: every configuration is its own line. */
    const addLine = useCallback((item: CartLineInput) => {
        addItem(tenantSlug, item);
    }, [addItem, tenantSlug]);

    const removeCartLine = useCallback((lineId: string) => {
        removeLine(tenantSlug, lineId);
    }, [removeLine, tenantSlug]);

    const clearTenantCart = useCallback(() => {
        clearCart(tenantSlug);
    }, [tenantSlug, clearCart]);

    return {
        items,
        addLine,
        removeLine: removeCartLine,
        clearCart: clearTenantCart,
        clearAllCarts,
        toggleProduct,
        isProductInCart,
        totalItems: items.length,
    };
};
