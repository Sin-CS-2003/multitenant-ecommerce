import z from "zod";
import type Stripe from "stripe";

import { TRPCError } from "@trpc/server";

import { stripe } from "@/lib/stripe";
import { Media, Tenant } from "@/payload-types";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "@/trpc/init";

import { CheckoutMetadata, ProductMetadata } from "../types";
import { cartLineSchema } from "../schemas";
import { priceCartLines } from "./price-lines";
import { PLATFORM_FEE_PERCENTAGE, SHIPPING_COUNTRIES } from "@/constants";
import { generateTenantURL } from "@/lib/utils";

export const checkoutRouter = createTRPCRouter({
  verify: protectedProcedure.mutation(async ({ ctx }) => {
    const user = await ctx.db.findByID({
      collection: "users",
      id: ctx.session.user.id,
      depth: 0, // user.tenants[0].tenant is going to be a string (tenant ID);
    });

    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    const tenantId = user.tenants?.[0]?.tenant as string; // This is an id because of depth: 0
    const tenant = await ctx.db.findByID({
      collection: "tenants",
      id: tenantId,
    });

    if (!tenant) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Tenant not found",
      });
    }

    const accountLink = await stripe.accountLinks.create({
      account: tenant.stripeAccountId,
      refresh_url: `${process.env.NEXT_PUBLIC_APP_URL!}/admin`,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL!}/admin`,
      type: "account_onboarding",
    });

    if (!accountLink.url) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Failed to create verification link",
      });
    }

    return { url: accountLink.url };
  }),
  purchase: protectedProcedure
    .input(
      z.object({
        items: z.array(cartLineSchema).min(1).max(50),
        tenantSlug: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const tenantsData = await ctx.db.find({
        collection: "tenants",
        limit: 1,
        pagination: false,
        where: {
          slug: {
            equals: input.tenantSlug,
          },
        },
      });

      const tenant = tenantsData.docs[0];

      if (!tenant) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Tenant not found",
        });
      }

      if (!tenant.stripeDetailsSubmitted) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Tenant not allowed to sell products",
        });
      }

      // Prices are always recomputed here from the database.
      const lines = await priceCartLines(ctx.db, input.items, input.tenantSlug);

      const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
        lines.map((line) => ({
          quantity: 1,
          price_data: {
            unit_amount: Math.round(line.unitPrice * 100), // Stripe handles prices in satang
            currency: "thb",
            product_data: {
              name: line.product.name,
              ...(line.summary.length
                ? { description: line.summary.join(" · ") }
                : {}),
              metadata: {
                stripeAccountId: tenant.stripeAccountId,
                id: line.product.id,
                name: line.product.name,
                price: line.unitPrice,
                selection: JSON.stringify(line.selection),
              } as ProductMetadata,
            },
          },
        }));

      const totalAmount = lines.reduce(
        (acc, line) => acc + Math.round(line.unitPrice * 100),
        0
      );
      const platformFeeAmount = Math.round(
        totalAmount * (PLATFORM_FEE_PERCENTAGE / 100)
      );

      // Customised frames are physical goods, so we need somewhere to send them.
      const needsShipping = lines.some((line) => line.product.customizable);

      const domain = generateTenantURL(input.tenantSlug);

      const checkout = await stripe.checkout.sessions.create(
        {
          customer_email: ctx.session.user.email,
          success_url: `${domain}/checkout?success=true`,
          cancel_url: `${domain}/checkout?cancel=true`,
          mode: "payment",
          line_items: lineItems,
          invoice_creation: {
            enabled: true,
          },
          ...(needsShipping
            ? {
                shipping_address_collection: {
                  allowed_countries: [...SHIPPING_COUNTRIES],
                },
                phone_number_collection: { enabled: true },
              }
            : {}),
          metadata: {
            userId: ctx.session.user.id,
          } as CheckoutMetadata,
          payment_intent_data: {
            application_fee_amount: platformFeeAmount,
          },
        },
        {
          stripeAccount: tenant.stripeAccountId,
        }
      );

      if (!checkout.url) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create checkout session",
        });
      }

      return { url: checkout.url };
    }),

  getProducts: baseProcedure
    .input(
      z.object({
        items: z.array(cartLineSchema).max(50),
        tenantSlug: z.string().min(1).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (input.items.length === 0) {
        return { totalDocs: 0, totalPrice: 0, lines: [] };
      }

      const priced = await priceCartLines(ctx.db, input.items, input.tenantSlug);

      return {
        totalDocs: priced.length,
        totalPrice: priced.reduce((acc, line) => acc + line.unitPrice, 0),
        lines: priced.map((line) => ({
          lineId: line.lineId,
          unitPrice: line.unitPrice,
          summary: line.summary,
          product: {
            ...line.product,
            image: line.product.image as Media | null,
            tenant: line.product.tenant as Tenant & { image: Media | null },
          },
        })),
      };
    }),
});
