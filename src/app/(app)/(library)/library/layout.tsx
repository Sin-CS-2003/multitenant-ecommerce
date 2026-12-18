import { redirect } from "next/navigation";

import { caller } from "@/trpc/server";

export const dynamic = "force-dynamic";

/**
 * /library และ /library/[productId] ใช้ protectedProcedure ทั้งหมด
 * ถ้ายังไม่ login → ส่งไปหน้า sign-in แทนที่จะให้หน้าพัง (TRPCError: Not authenticated)
 */
const Layout = async ({ children }: { children: React.ReactNode }) => {
  const session = await caller.auth.session();

  if (!session.user) {
    redirect("/sign-in");
  }

  return <>{children}</>;
};

export default Layout;
