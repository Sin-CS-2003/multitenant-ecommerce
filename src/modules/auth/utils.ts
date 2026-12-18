import { cookies as getCookies } from "next/headers";

interface Props {
  prefix: string;
  value: string;
}

/**
 * ตั้งค่า cookie ให้เบราว์เซอร์ยอมเก็บจริง:
 *  - domain ห้ามมีพอร์ต ("localhost:3000" ใช้ไม่ได้) และไม่ใส่ domain สำหรับ localhost
 *  - SameSite=None ต้องคู่กับ Secure (https) เท่านั้น → ตอน dev (http) ใช้ Lax
 */
const cookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  const host = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "").split(":")[0];
  const domain = host && host !== "localhost" ? host : undefined;

  return {
    httpOnly: true,
    path: "/",
    sameSite: isProd ? ("none" as const) : ("lax" as const),
    secure: isProd,
    domain,
  };
};

export const generateAuthCookie = async ({ prefix, value }: Props) => {
  const cookies = await getCookies();
  cookies.set({ name: `${prefix}-token`, value, ...cookieOptions() });
};

export const clearAuthCookie = async (prefix: string) => {
  const cookies = await getCookies();
  cookies.set({ name: `${prefix}-token`, value: "", maxAge: 0, ...cookieOptions() });
};
