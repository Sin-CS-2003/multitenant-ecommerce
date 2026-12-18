import Link from "next/link";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea }  from "@/components/ui/scroll-area"; 
import { useI18n } from "@/i18n/provider";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { UserAvatar, useLogout } from "@/components/user-menu";

interface NavbarItem {
    href: string;
    children: React.ReactNode;
} 

interface Props { 
    items: NavbarItem[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export const NavbarSidebar = ({
    items,
    open,
    onOpenChange,  
}: Props) => {
    const { t } = useI18n();
    const trpc = useTRPC();
    const session = useQuery(trpc.auth.session.queryOptions());
    const logout = useLogout();
    const user = session.data?.user;
    const linkClass = "w-full text-left p-4 hover:bg-black hover:text-white flex items-center text-base font-medium";
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="left"
                className="p-0 transition-none"
            >
             <SheetHeader className="p-4 border-b">
                    <SheetTitle>
                        {t("nav.menu")}
                    </SheetTitle>
             </SheetHeader>
             <ScrollArea className="flex flex-col overflow-y h-full pb-2">
                    {items.map((item) =>(
                      <Link 
                        key={item.href}
                        href={item.href}
                        className="w-full text-left p-4 hover:bg-black hover:text-white flex items-center text-base font-medium"
                        onClick={() => onOpenChange(false)}
                    >
                        {item.children}
                    </Link>  
                    ))}
                    {user ? (
                    <div className="border-t">
                        <div className="flex items-center gap-3 p-4 border-b">
                            <UserAvatar name={user.username} />
                            <div className="flex flex-col min-w-0">
                                <span className="text-xs text-muted-foreground">{t("nav.signedInAs")}</span>
                                <span className="font-medium truncate">{user.username}</span>
                            </div>
                        </div>
                        <Link onClick={() => onOpenChange(false)} href="/admin" className={linkClass}>
                            {t("nav.dashboard")}
                        </Link>
                        <Link onClick={() => onOpenChange(false)} href="/library" className={linkClass}>
                            {t("search.library")}
                        </Link>
                        <button
                            type="button"
                            disabled={logout.isPending}
                            onClick={() => { onOpenChange(false); logout.mutate(); }}
                            className={linkClass + " cursor-pointer"}
                        >
                            {t("nav.logout")}
                        </button>
                    </div>
                    ) : (
                    <div className="border-t">
                        <Link onClick={() => onOpenChange(false)} href="/sign-in" className="w-full text-left p-4 hover:bg-black hover:text-white flex items-center text-base font-medium">
                            {t("nav.login")}
                        </Link>
                         <Link onClick={() => onOpenChange(false)} href="/sign-up" className="w-full text-left p-4 hover:bg-black hover:text-white flex items-center text-base font-medium">
                            {t("nav.startSelling")}
                        </Link>
                    </div>
                    )}
             </ScrollArea>
            </SheetContent>
        </Sheet>
    );
};