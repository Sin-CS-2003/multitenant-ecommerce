import { create } from "zustand";
import { createJSONStorage , persist } from "zustand/middleware"

import type { CartLineInput } from "../schemas";

export type CartLine = CartLineInput & { lineId: string };

interface TenantCart {
    items: CartLine[];
};

interface CartState {
    tenantCarts : Record<string, TenantCart>;
    addItem: (tenantSlug: string, item: CartLineInput) => void;
    removeLine: (tenantSlug: string, lineId: string) => void;
    removeProduct: (tenantSlug: string, productId: string) => void;
    clearCart: (tenantSlug: string) => void;
    clearAllCarts: () => void;
};

const newLineId = () =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const useCartStore = create<CartState>()(
    persist(
        (set) => ({
            tenantCarts: {},
            addItem: (tenantSlug, item) =>
                set((state) => ({
                    tenantCarts: {
                        ...state.tenantCarts,
                        [tenantSlug]: {
                            items: [
                                ...(state.tenantCarts[tenantSlug]?.items || []),
                                { ...item, lineId: newLineId() },
                            ],
                        },
                    },
                })),
            removeLine: (tenantSlug, lineId) =>
                set((state) => ({
                    tenantCarts: {
                        ...state.tenantCarts,
                        [tenantSlug]: {
                            items: (state.tenantCarts[tenantSlug]?.items || []).filter(
                                (line) => line.lineId !== lineId
                            ),
                        },
                    },
                })),
            removeProduct: (tenantSlug, productId) =>
                set((state) => ({
                    tenantCarts: {
                        ...state.tenantCarts,
                        [tenantSlug]: {
                            items: (state.tenantCarts[tenantSlug]?.items || []).filter(
                                (line) => line.productId !== productId
                            ),
                        },
                    },
                })),
            clearCart: (tenantSlug) =>
                set((state) => ({
                    tenantCarts:{
                        ...state.tenantCarts,
                        [tenantSlug]: { items: [] },
                    },
                })),
            clearAllCarts: () =>
                set({
                    tenantCarts: {},
                }),
        }),
        {
            name:"Centra-Art-cart",
            storage: createJSONStorage(() => localStorage),
            version: 1,
            // v0 stored `{ productIds: string[] }` per tenant. Keep those carts.
            migrate: (persisted, version) => {
                const state = persisted as {
                    tenantCarts?: Record<string, { productIds?: string[]; items?: CartLine[] }>;
                };
                if (version < 1 && state?.tenantCarts) {
                    for (const slug of Object.keys(state.tenantCarts)) {
                        const old = state.tenantCarts[slug];
                        state.tenantCarts[slug] = {
                            items:
                                old?.items ??
                                (old?.productIds || []).map((productId) => ({
                                    productId,
                                    lineId: newLineId(),
                                })),
                        };
                    }
                }
                return state as unknown as CartState;
            },
        },
    ),
);
