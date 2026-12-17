import type { CollectionConfig } from 'payload'

import { isSuperAdmin } from '@/lib/access';

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  access: {
    create: ({ req }) => isSuperAdmin(req.user),
    delete: ({ req }) => isSuperAdmin(req.user),
  },
  admin: {
    useAsTitle: 'slug',
  },
  fields: [
    {
      name: "name",
      required: true,
      type: "text",
      label: "StoreName",
      admin: {
            description:"This is the name of the store (e.g. Chinavit's Shop)",
        },
    },
    {
        name: "slug",
        type: "text",
        index: true,
        required: true,
        unique: true,
        access: {
            update: ({ req }) => isSuperAdmin(req.user),
        },
        hooks: {
            // URL/subdomain เป็นตัวพิมพ์เล็กเสมอ และการค้นหา slug แบบ equals แยกตัวพิมพ์
            // → เก็บเป็นตัวพิมพ์เล็ก ไม่งั้น "Central" จะหาด้วย "central" ไม่เจอ
            beforeValidate: [
                ({ value }) =>
                    typeof value === "string" ? value.trim().toLowerCase() : value,
            ],
        },
        admin:
        {
            description:"This is the subdomain of the store (e.g. [slug].Central Art.com)",
        },
    },
    {
        name: "image",
        type: "upload",
        relationTo: "media",
    },
    {
        name: "stripeAccountId",
        type: "text",
        required: true,
        access: {
            update: ({ req }) => isSuperAdmin(req.user),
        },
        admin:{
            description: "Stripe Account ID associated with your shop",
        },
    },
    {
        name: "stripeDetailsSubmitted",
        type: "checkbox",
        required: true,
        access: {
            update: ({ req }) => isSuperAdmin(req.user),
        },
        admin: {
            description: "You cannot create products or process orders until you have submitted your Stripe details.",
        },
    },
  ],
};
