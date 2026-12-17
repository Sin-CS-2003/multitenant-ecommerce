import type { CollectionConfig, Where } from "payload";

import { getUserTenantIds, isSuperAdmin } from "@/lib/access";

// Fields that only the platform (webhook / super admin) may change.
// Store owners may only update `status` and `trackingNumber`.
const adminOnly = {
  update: ({ req }: { req: { user: Parameters<typeof isSuperAdmin>[0] } }) =>
    isSuperAdmin(req.user),
};

export const Orders: CollectionConfig = {
  slug: "orders",
  access: {
    // Super admin: everything. Store owner: orders of their own store(s).
    // Customer: their own orders.
    read: ({ req }) => {
      if (!req.user) return false;
      if (isSuperAdmin(req.user)) return true;

      const conditions: Where[] = [{ user: { equals: req.user.id } }];
      const tenantIds = getUserTenantIds(req.user);
      if (tenantIds.length) conditions.push({ tenant: { in: tenantIds } });

      return { or: conditions };
    },
    // Orders are created by the Stripe webhook (local API) only.
    create: ({ req }) => isSuperAdmin(req.user),
    update: ({ req }) => {
      if (isSuperAdmin(req.user)) return true;
      const tenantIds = getUserTenantIds(req.user);
      return tenantIds.length ? { tenant: { in: tenantIds } } : false;
    },
    delete: ({ req }) => isSuperAdmin(req.user),
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "status", "tenant", "createdAt"],
  },
  fields: [
    { name: "name", type: "text", required: true, access: adminOnly },
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
      hasMany: false,
      access: adminOnly,
    },
    {
      name: "product",
      type: "relationship",
      relationTo: "products",
      required: true,
      hasMany: false,
      access: adminOnly,
    },
    {
      name: "tenant",
      type: "relationship",
      relationTo: "tenants",
      hasMany: false,
      index: true,
      access: adminOnly,
      admin: { description: "Store that received this order" },
    },
    {
      name: "status",
      type: "select",
      defaultValue: "paid",
      required: true,
      index: true,
      options: [
        { label: "Paid", value: "paid" },
        { label: "In production", value: "in-production" },
        { label: "Shipped", value: "shipped" },
        { label: "Delivered", value: "delivered" },
        { label: "Cancelled", value: "cancelled" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "trackingNumber",
      type: "text",
      admin: { position: "sidebar", description: "Courier tracking number" },
    },
    {
      name: "unitPrice",
      type: "number",
      access: adminOnly,
      admin: { description: "Price charged for this item (THB)" },
    },
    {
      // Snapshot of what the customer chose. Names are copied so the order
      // stays readable even if a frame/mat is later renamed or deleted.
      name: "selection",
      type: "group",
      access: adminOnly,
      fields: [
        { name: "optionName", type: "text" },
        { name: "frameName", type: "text" },
        { name: "matName", type: "text" },
        { name: "widthInches", type: "number" },
        { name: "heightInches", type: "number" },
      ],
    },
    {
      name: "artwork",
      type: "upload",
      relationTo: "media",
      access: adminOnly,
      admin: { description: "Image uploaded by the customer to be framed" },
    },
    {
      name: "shipping",
      type: "group",
      access: adminOnly,
      fields: [
        { name: "recipientName", type: "text" },
        { name: "phone", type: "text" },
        { name: "line1", type: "text" },
        { name: "line2", type: "text" },
        { name: "city", type: "text" },
        { name: "state", type: "text" },
        { name: "postalCode", type: "text" },
        { name: "country", type: "text" },
      ],
    },
    {
      name: "stripeCheckoutSessionId",
      type: "text",
      required: true,
      index: true,
      access: adminOnly,
      admin: {
        description: "Stripe checkout session associated with the order",
      },
    },
    {
      name: "stripeAccountId",
      type: "text",
      access: adminOnly,
      admin: { description: "Stripe account associated with the order" },
    },
  ],
};
