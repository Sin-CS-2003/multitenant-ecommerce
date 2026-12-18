import Link from "next/link";
import type { ServerProps } from "payload";

import { generateTenantURL } from "@/lib/utils";
import type { Tenant } from "@/payload-types";

/**
 * ปุ่มบนสุดของแถบเมนู admin: กลับไปหน้าร้านของตัวเอง และหน้าแรกของเว็บ
 * (ใช้ <a> ธรรมดา เพราะหน้าร้านอยู่นอก /admin ต้องโหลดหน้าใหม่)
 */
export const BackToStore = async ({ payload, user }: ServerProps) => {
  const tenantRef = (user as { tenants?: { tenant: string | Tenant }[] } | undefined)
    ?.tenants?.[0]?.tenant;

  let slug: string | null = null;
  if (tenantRef) {
    if (typeof tenantRef === "object") {
      slug = tenantRef.slug;
    } else if (payload) {
      try {
        const tenant = await payload.findByID({
          collection: "tenants",
          id: tenantRef,
          depth: 0,
        });
        slug = tenant?.slug ?? null;
      } catch {
        slug = null;
      }
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16, width: "100%" }}>
      {slug && (
        <a href={generateTenantURL(slug)} style={primary}>
          <StoreIcon />
          <span>กลับไปหน้าร้านของฉัน</span>
        </a>
      )}
      <Link href="/" style={slug ? secondary : primary}>
        <HomeIcon />
        <span>กลับไปหน้าแรก Central Art</span>
      </Link>
    </div>
  );
};

const base: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "10px 14px",
  borderRadius: 6,
  border: "2px solid #000",
  fontWeight: 600,
  fontSize: 14,
  textDecoration: "none",
  boxShadow: "3px 3px 0 0 #000",
};
const primary: React.CSSProperties = { ...base, background: "#f472b6", color: "#000" };
const secondary: React.CSSProperties = { ...base, background: "#fff", color: "#000" };

const StoreIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3 9l1.5-5h15L21 9" />
    <path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V9z" />
    <path d="M5 13v7h14v-7" />
    <path d="M10 20v-4h4v4" />
  </svg>
);

const HomeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M19 12H5" />
    <path d="M12 19l-7-7 7-7" />
  </svg>
);
