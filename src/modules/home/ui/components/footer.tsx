"use client";

import { useI18n } from "@/i18n/provider";

export const Footer = () => {
    const { t } = useI18n();
    return (
        <footer className="flex border-t justify-between font-medium p-6">
            <div className="flex items-center gap-2">
                <p>{t("footer.company")}</p>
            </div>
        </footer>
    );
};