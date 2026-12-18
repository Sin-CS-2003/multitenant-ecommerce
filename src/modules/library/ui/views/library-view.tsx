"use client";

import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeftIcon } from "lucide-react";

import { useI18n } from "@/i18n/provider";

import { ProductList, ProductListSkeleton } from "../components/product-list";

export const LibraryView = () => {
    const { t } = useI18n();
    return (
    <div className="min-h-screen bg-white">
        <nav className="p-4 bg-[#F4F4F0] w-full border-b">
            <Link prefetch={true} href="/"  className="flex items-center gap-2">
            <ArrowLeftIcon className="size-4"/>
            <span className="text font-medium">{t("library.continueShopping")}</span>
            </Link>
        </nav>
        <header className="bg-[#F4F4F0] py-8 border-b">
            <div className="max-w-[var(--breakpoint-xl)] mx-auto px-4 lg:px-12 flex flex-col gap-y-4">
                <h1 className="text-[40px] font-medium">{t("library.title")}</h1>
                <p className="font-medium">
                    {t("library.subtitle")}
                </p>
            </div>
        </header>
        <section className="max-w-[var(--breakpoint-xl)] mx-auto px-4 lg:px-12 py-10">
            <Suspense fallback={<ProductListSkeleton/>}>
             <ProductList/>
            </Suspense>
        </section>
    </div>
    );
};