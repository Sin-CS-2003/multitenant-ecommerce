"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/provider";
import { Button } from "@/components/ui/button";

import { useProductFilters } from "../../hooks/use-product-filters"

export const ProductSort = () => {
    const { t } = useI18n();
    const [filters, setFilters] = useProductFilters();

    return (
        <div className="flex item-center gap-2">
            <Button
                size="sm"
                className={cn(
                    "rounded-full bg-white hover:bg-white",
                    filters.sort !== "curated" &&
                        "bg-transparent border-transparent hover:border-border hover:bg-transparent"
                )}
                variant="secondary"
                onClick={() => setFilters({ sort: "curated" })}
            >
                {t("sort.curated")}
            </Button>
            <Button
                size="sm"
                className={cn(
                    "rounded-full bg-white hover:bg-white",
                    filters.sort !== "trending" &&
                        "bg-transparent border-transparent hover:border-border hover:bg-transparent"
                )}
                variant="secondary"
                onClick={() => setFilters({ sort: "trending" })}
            >
                {t("sort.trending")}
            </Button>
                        <Button
                size="sm"
                className={cn(
                    "rounded-full bg-white hover:bg-white",
                    filters.sort !== "hot_and_new" &&
                        "bg-transparent border-transparent hover:border-border hover:bg-transparent"
                )}
                variant="secondary"
                onClick={() => setFilters({ sort: "hot_and_new" })}
            >
                {t("sort.hotAndNew")}
            </Button>
        </div>
    );
};