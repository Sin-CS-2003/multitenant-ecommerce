"use client";

import { toast } from "sonner";
import { useI18n } from "@/i18n/provider";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { InboxIcon, LoaderIcon  } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useTRPC } from "@/trpc/client";
import { generateTenantURL } from "@/lib/utils";

import { useCart } from "../../hooks/use-cart";
import { CheckoutItem } from "../components/checkout-item";
import { CheckoutSidebar } from "../components/checkout-sidebar";
import { useCheckoutStates } from "../../hooks/use-checkout-states";


interface CheckoutViewProps {
    tenantSlug: string;
}

export const CheckoutView = ({ tenantSlug }: CheckoutViewProps) => {
    const { t } = useI18n();
    const router = useRouter();
    const [states, setStates] = useCheckoutStates();
    const { items, removeLine, clearCart} = useCart(tenantSlug);

    const trpc = useTRPC();
    const queryClient = useQueryClient();
    const { data, error, isLoading } = useQuery(trpc.checkout.getProducts.queryOptions({
        items,
        tenantSlug,
    }));

    const purchase = useMutation(trpc.checkout.purchase.mutationOptions ({
        onMutate: () => {
            setStates({ success: false, cancal: false});
        },
        onSuccess: (data) => {
            window.location.href = data.url;
        },
        onError:(error) => {
            if(error.data?.code === "UNAUTHORIZED"){
                // TODO:Modify when subdomains enabled
                router.push("/sign-in");
            }
            toast.error(error.message);
        },
    }));
    
    useEffect(() => {

        if (states.success){
            setStates({ success: false,  cancal: false });
            clearCart();
            queryClient.invalidateQueries(trpc.library.getMany.infiniteQueryFilter())
            router.push("/library");
        }
    }, [
        states.success,
        clearCart,
        router,
        setStates,
        queryClient,
        trpc.library.getMany,
    ]);

    useEffect(() => {
        if (error?.data?.code === "NOT_FOUND") {
            clearCart();
            toast.warning(t("checkout.invalidCleared"));
        } else if (error?.data?.code === "BAD_REQUEST") {
            toast.error(error.message);
        }
    }, [error, clearCart, t]);

    if (isLoading) {
    return (
        <div className="lg:pt-16 pt-4 px-4 lg:px-12">
            <div className="border border-black border-dashed flex items-center justify-center p-8 flex-col gap-y-4 bg-white w-full rounded-lg">
            <LoaderIcon className="text-muted-foreground animate-spin"/>
            </div>
        </div>
        )
    }

    if(data?.totalDocs === 0) {
    return (
        <div className="lg:pt-16 pt-4 px-4 lg:px-12">
            <div className="border border-black border-dashed flex items-center justify-center p-8 flex-col gap-y-4 bg-white w-full rounded-lg">
                <InboxIcon />
                <p className="text-base font-medium">{t("common.noProducts")}</p>
            </div>
        </div>
        );
    }

    return (
        <div className="lg:pt-16 pt-4 px-4 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 lg:gap-16">
                <div className="lg:col-span-4">
                    <div className="border rounded-md overflow-hidden bg-white">
                        {data?.lines.map((line, index) => (
                            <CheckoutItem
                            key={line.lineId ?? line.product.id}
                            isLast={index === data.lines.length - 1}
                            imageUrl={line.product.image?.url}
                            name={line.product.name}
                            productUrl={`${generateTenantURL(line.product.tenant.slug)}/products/${line.product.id}`}
                            tenantUrl={generateTenantURL(line.product.tenant.slug)}
                            tenantName={line.product.tenant.name}
                            price={line.unitPrice}
                            details={line.summary}
                            onRemove={() => line.lineId && removeLine(line.lineId)}
                            />
                        ))}

                    </div>
                </div>
                
                <div className="lg:col-span-3">
                    <CheckoutSidebar
                        total={data?.totalPrice || 0}
                        onPurchase={() => purchase.mutate({ tenantSlug, items })}
                        isCanceled={states.cancal}
                        disabled={purchase.isPending}
                    />
                </div>

            </div>
        </div>
    );
};