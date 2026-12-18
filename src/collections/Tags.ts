import type { CollectionConfig } from 'payload'

import { isSuperAdmin } from '@/lib/access';

export const Tags: CollectionConfig = {
  slug: 'tags',
  access:{
    read: () =>true,
    create: ({ req }) => isSuperAdmin(req.user),
    update: ({ req }) => isSuperAdmin(req.user),
    delete: ({ req }) => isSuperAdmin(req.user),
  },
  admin:{
    useAsTitle: "name",
    hidden: ({ user }) => !isSuperAdmin(user),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: "colorCode",
      type: "text",
      label: "รหัสสี Hex ของกรอบ (เช่น #5C3A21 น้ำตาลไม้, #000000 ดำ)",
      admin: {
        description:
          "ใส่สีตามโทนของกรอบในแท็กนี้ จะแสดงเป็นวงกลมสีหน้าชื่อแท็กในตัวกรอง Tags (เว้นว่างได้)",
      },
      validate: (value: string | null | undefined) =>
        !value || /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim())
          ? true
          : "รหัสสีต้องเป็น Hex เช่น #5C3A21 หรือ #000",
      hooks: {
        beforeValidate: [
          ({ value }) => (typeof value === "string" ? value.trim() || null : value),
        ],
      },
    },
    {
        name: "products",
        type: "relationship",
        relationTo: "products",
        hasMany: true,
    }
  ],
};
