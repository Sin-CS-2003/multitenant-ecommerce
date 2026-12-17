"use client";

import Link from "next/link";
import { useState } from "react";
import { MenuIcon } from "lucide-react"; 
import { Poppins  } from "next/font/google";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { cn } from "@/lib/utils";  
import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useI18n } from "@/i18n/provider";

import { NavbarSidebar } from "./navbar-sidebar";

const poppins = Poppins ({
  subsets: ["latin"],
  weight:["700"],

});


interface NavbarItemProps {
  href: string;
  children: React.ReactNode;
  isActive?: boolean;

};  

const NavbarItem = ({
  href,
  children,
  isActive, 
}: NavbarItemProps) => {
  return (
    <Button   
      variant="outline"
      className={cn(
        "bg-transparent hover:bg-transparent rounded-full hover:border-primary border-transparent px-3.5 text-lg",
        isActive  && "bg-black text-white hover:bg-black hover:text-white",
      )}
    >
      <Link href={href}>
        {children}
      </Link>
    </Button>
  );
  
};


const navbarItems = [
  {href:"/", labelKey: "nav.home" as const},
  // {href:"/about", children: "About"},
  // {href:"/features", children: "Features"},
  // {href:"/pricing", children: "Pricing"},
  // {href:"/contact", children: "Contact"}, 
];
 
export const Navbar = () => {
  const pathname =  usePathname();
  const { t } = useI18n();
  const items = navbarItems.map((item) => ({ href: item.href, children: t(item.labelKey) }));
  const [isSidebarOpen,  setIsSidebarOpen] = useState(false);

  const trpc = useTRPC();
  const session = useQuery(trpc.auth.session.queryOptions());

  return (
      <nav className="h-20 flex border-b justify-between font-medium bg-white ">
        <Link href="/" className="pl-6 flex items-center">
          <span className= { cn("text-5xl font-seminblod",poppins.className)}>
            Central Art
          </span>
        </Link>

        <NavbarSidebar 
          items={items}
          open={isSidebarOpen}
          onOpenChange={setIsSidebarOpen}
        />
        
        <div className="items-center gap-4 hidden lg:flex">
          {items.map((item) =>(
            <NavbarItem
              key = {item.href}
              href =  {item.href}
              isActive = {pathname === item.href}
            >
              {item.children}
            </NavbarItem>
          ))} 
        </div>
        
        <div className="hidden lg:flex items-center px-4">
          <LanguageSwitcher />
        </div>
        {session.data?.user ? (
        <div className= "hidden lg:flex">
            <Button
              asChild
              className="border-l  border-t-0 border-b-0 border-r-0 px-12 h-full rounded-none bg-black hover:bg-pink-400 hover:text-black transition-colors text-lg"
            >
              <Link href="/admin">
                {t("nav.dashboard")}
              </Link>
            </Button>
          </div>
        ) : (
        <div className= "hidden lg:flex">
            <Button
              asChild
              variant="secondary"
              className="border-l  border-t-0 border-b-0 border-r-0 px-12 h-full rounded-none bg-white hover:bg-pink-400 transition-colors text-lg"
            >
              <Link prefetch href="/sign-in">
              {t("nav.login")}
              </Link>
            </Button>
            <Button
              asChild
              className="border-l  border-t-0 border-b-0 border-r-0 px-12 h-full rounded-none bg-black hover:bg-pink-400 hover:text-black transition-colors text-lg"
            >
              <Link prefetch href="/sign-up">
              {t("nav.startSelling")}
              </Link>
            </Button>
          </div>
        )}
          <div className="flex lg:hidden items-center justify-center gap-2 pr-2">
            <LanguageSwitcher />
            <Button
              variant="ghost"
              className="size-12 border border-transparent bg-white"
              onClick={() => setIsSidebarOpen(true)}
            >
              <MenuIcon/>
            </Button>
          </div>
      </nav>
  );
};