import Link from "next/link";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea }  from "@/components/ui/scroll-area"; 
import { useI18n } from "@/i18n/provider";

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
                    <div className="border-t">
                        <Link onClick={() => onOpenChange(false)} href="/sign-in" className="w-full text-left p-4 hover:bg-black hover:text-white flex items-center text-base font-medium">
                            {t("nav.login")}
                        </Link>
                         <Link onClick={() => onOpenChange(false)} href="/sign-up" className="w-full text-left p-4 hover:bg-black hover:text-white flex items-center text-base font-medium">
                            {t("nav.startSelling")}
                        </Link>
                    </div>          
             </ScrollArea>
            </SheetContent>
        </Sheet>
    );
};