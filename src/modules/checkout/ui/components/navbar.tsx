"use client";

import Link from "next/link";

import { generateTenantURL } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useI18n } from "@/i18n/provider";


interface Props {
    slug: string;
};

export const Navbar = ({ slug }: Props) => {
    const { t } = useI18n();

    return (
        <nav className="h-20 border-b font-medium bg-white">
            <div className="max-w-(--breakpoint-xl) mx-auto flex justify-between items-center h-full px-4 lg:px-12">
                <p className="text-xl">{t("checkout.title")}</p>
                <div className="flex items-center gap-2">
                <LanguageSwitcher />
                <Button
                    variant="elevated"
                    asChild
                >
                    <Link href={generateTenantURL(slug)}>
                        {t("checkout.continueShopping")}
                    </Link>
                </Button>
                </div>
            </div>
        </nav>
    );
};

