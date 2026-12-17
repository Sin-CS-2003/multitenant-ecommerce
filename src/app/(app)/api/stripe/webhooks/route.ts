import { Stripe } from "stripe";
import { getPayload } from "payload";
import config from "@payload-config";
import { NextResponse } from "next/server";

import { stripe } from "@/lib/stripe";

import { ExpandLineItem, OrderSelection } from "@/modules/checkout/types";

const parseSelection = (raw?: string): OrderSelection => {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as OrderSelection;
  } catch {
    return {};
  }
};

export async function POST(req: Request) {
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      await (await req.blob()).text(),
      req.headers.get("stripe-signature") as string,
      process.env.STRIPE_WEBHOOK_SECRET as string
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    console.error("❌ Error constructing Stripe event:", error);
    console.error(`Error message: ${errorMessage}`);
    return NextResponse.json(
      { message: `Webhook Error: ${errorMessage}` },
      { status: 400 }
    );
  }

  console.log("✅ Stripe event received", event.id);

  const permittedEvents: string[] = [
    "checkout.session.completed",
    "account.updated",
  ];

  const payload = await getPayload({ config });

  if (permittedEvents.includes(event.type)) {
    let data;

    try {
      switch (event.type) {
        case "checkout.session.completed": {
          data = event.data.object as Stripe.Checkout.Session;

          if (!data.metadata?.userId) {
            throw new Error("User ID is required");
          }

          // Stripe retries webhooks, so never create the same orders twice.
          const existing = await payload.count({
            collection: "orders",
            where: { stripeCheckoutSessionId: { equals: data.id } },
          });

          if (existing.totalDocs > 0) {
            console.log("↩️ Orders already created for session", data.id);
            break;
          }

          const user = await payload.findByID({
            collection: "users",
            id: data.metadata?.userId,
          });

          if (!user) {
            throw new Error("User not found");
          }

          const tenantResult = await payload.find({
            collection: "tenants",
            limit: 1,
            pagination: false,
            where: { stripeAccountId: { equals: event.account } },
          });
          const tenantId = tenantResult.docs[0]?.id;

          const expandedSession = await stripe.checkout.sessions.retrieve(
            data.id,
            {
              expand: ["line_items.data.price.product"],
            },
            {
              stripeAccount: event.account,
            },
          );

          if (
            !expandedSession.line_items?.data ||
            !expandedSession.line_items.data.length
          ) {
            throw new Error("No line items found");
          }

          const lineItems = expandedSession.line_items.data as ExpandLineItem[];

          const shippingDetails =
            expandedSession.collected_information?.shipping_details;
          const shipping = shippingDetails
            ? {
                recipientName: shippingDetails.name,
                phone: expandedSession.customer_details?.phone ?? undefined,
                line1: shippingDetails.address.line1 ?? undefined,
                line2: shippingDetails.address.line2 ?? undefined,
                city: shippingDetails.address.city ?? undefined,
                state: shippingDetails.address.state ?? undefined,
                postalCode: shippingDetails.address.postal_code ?? undefined,
                country: shippingDetails.address.country ?? undefined,
              }
            : undefined;

          for (const item of lineItems) {
            const { artworkId, ...selection } = parseSelection(
              item.price.product.metadata.selection
            );
            await payload.create({
              collection: "orders",
              data: {
                stripeCheckoutSessionId: data.id,
                stripeAccountId: event.account,
                user: user.id,
                product: item.price.product.metadata.id,
                tenant: tenantId,
                name: item.price.product.name,
                status: "paid",
                unitPrice: (item.amount_total ?? 0) / 100,
                selection,
                artwork: artworkId,
                shipping,
              },
            });
          }
          break;
        }
        case "account.updated":
          data = event.data.object as Stripe.Account;

          await payload.update({
            collection: "tenants",
            where: {
              stripeAccountId: {
                equals: data.id,
              },
            },
            data: {
              stripeDetailsSubmitted: data.details_submitted ?? false,
            },
          });

        break;
        default:
          throw new Error(`Unhandled event: ${event.type}`);
      }
    } catch (error) {
      console.error("❌ Webhook handler failed:", error);
      return NextResponse.json(
        { message: "Webhook handler failed" },
        { status: 500 }
      );
    }
  }
  return NextResponse.json({ message: "Received" }, { status: 200 });
}
