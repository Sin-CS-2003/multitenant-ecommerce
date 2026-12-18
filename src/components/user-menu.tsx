"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  BookmarkCheckIcon,
  ChevronDownIcon,
  LayoutDashboardIcon,
  LogOutIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { useI18n } from "@/i18n/provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** ใช้ร่วมกันทั้งเมนูบนจอใหญ่และ sidebar มือถือ */
export const useLogout = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation(
    trpc.auth.logout.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries(trpc.auth.session.queryFilter());
        router.push("/");
        router.refresh();
      },
    })
  );
};

/** วงกลมตัวอักษรแรกของชื่อ */
export const UserAvatar = ({ name, className }: { name: string; className?: string }) => (
  <span
    aria-hidden
    className={cn(
      "inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-black bg-pink-400 text-base font-bold uppercase text-black",
      className
    )}
  >
    {name.trim().charAt(0) || "?"}
  </span>
);

const itemClass =
  "flex w-full items-center gap-3 rounded-none px-4 py-3 text-base font-medium cursor-pointer focus:bg-pink-400 focus:text-black data-[highlighted]:bg-pink-400 data-[highlighted]:text-black [&_svg]:size-5";

interface UserMenuProps {
  username: string;
  email?: string | null;
}

/** โปรไฟล์ของผู้ใช้ที่ login อยู่ → เมนู Dashboard / คลังของฉัน / ออกจากระบบ */
export const UserMenu = ({ username, email }: UserMenuProps) => {
  const { t } = useI18n();
  const logout = useLogout();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={t("nav.profile")}
        className="group flex h-full items-center gap-3 border-l bg-white pl-6 pr-8 text-black outline-none cursor-pointer transition-colors hover:bg-pink-400 hover:text-black data-[state=open]:bg-pink-400 data-[state=open]:text-black"
      >
        <UserAvatar name={username} />
        <span className="flex flex-col items-start leading-tight">
          <span className="max-w-36 truncate text-lg font-medium">{username}</span>
          <span className="text-xs opacity-70">{t("nav.myAccount")}</span>
        </span>
        <ChevronDownIcon className="size-4 transition-transform group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-72 overflow-hidden rounded-md border-2 border-black bg-white p-0 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
      >
        {/* หัวการ์ด: ใครกำลัง login อยู่ */}
        <div className="flex items-center gap-3 border-b-2 border-black bg-[#F4F4F0] px-4 py-4">
          <UserAvatar name={username} className="size-12 text-lg" />
          <div className="flex min-w-0 flex-col">
            <span className="text-xs text-muted-foreground">{t("nav.signedInAs")}</span>
            <span className="truncate text-base font-semibold">{username}</span>
            {email && <span className="truncate text-xs text-muted-foreground">{email}</span>}
          </div>
        </div>

        <DropdownMenuItem asChild className={itemClass}>
          <Link href="/admin">
            <LayoutDashboardIcon />
            {t("nav.dashboard")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={itemClass}>
          <Link prefetch href="/library">
            <BookmarkCheckIcon />
            {t("search.library")}
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem
          disabled={logout.isPending}
          onSelect={() => logout.mutate()}
          className={cn(itemClass, "border-t-2 border-black text-red-600 focus:text-black")}
        >
          <LogOutIcon />
          {t("nav.logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
