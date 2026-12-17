import { Button, Link } from "@payloadcms/ui";
import type { ServerProps } from "payload";

import { stripe } from "@/lib/stripe";
import type { Tenant } from "@/payload-types";

import { VerifiedBadge } from "./verified-badge";

/**
 * ปุ่ม "Verify account" ในแถบเมนู admin
 * - ยังไม่ยืนยัน Stripe → แสดงปุ่มเหมือนเดิม
 * - ยืนยันแล้ว → ซ่อนปุ่ม แสดงเครื่องหมายติกถูกแทน
 */
export const StripeVerify = async ({ payload, user }: ServerProps) => {
  const tenantRef = (user as { tenants?: { tenant: string | Tenant }[] } | undefined)
    ?.tenants?.[0]?.tenant;

  // ไม่มีร้าน (เช่น super admin) → คงพฤติกรรมเดิม
  if (!tenantRef || !payload) return <VerifyButton />;

  let tenant: Tenant | null = null;
  try {
    tenant =
      typeof tenantRef === "object"
        ? tenantRef
        : await payload.findByID({ collection: "tenants", id: tenantRef, depth: 0 });
  } catch {
    return <VerifyButton />;
  }
  if (!tenant) return <VerifyButton />;

  let verified = Boolean(tenant.stripeDetailsSubmitted);

  // กลับมาจากหน้า Stripe แล้วแต่ webhook "account.updated" ยังไม่มา (เช่น ตอน dev ไม่ได้รัน
  // stripe listen) → ถามสถานะจาก Stripe ตรง ๆ แล้วบันทึกให้ตรงกัน
  if (!verified && tenant.stripeAccountId) {
    try {
      const account = await stripe.accounts.retrieve(tenant.stripeAccountId);
      if (account.details_submitted) {
        verified = true;
        await payload.update({
          collection: "tenants",
          id: tenant.id,
          data: { stripeDetailsSubmitted: true },
          overrideAccess: true,
        });
      }
    } catch (error) {
      console.error("Stripe account status check failed:", error);
    }
  }

  if (!verified) return <VerifyButton />;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 0",
        fontWeight: 500,
      }}
    >
      <VerifiedBadge size={20} label="ยืนยันบัญชี Stripe แล้ว" />
      <span>Verified</span>
    </div>
  );
};

const VerifyButton = () => (
  <Link href="/stripe-verify">
    <Button>Verify account</Button>
  </Link>
);
