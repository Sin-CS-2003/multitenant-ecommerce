import type { CollectionConfig } from 'payload'

import { Tenant } from '@/payload-types'
import { isSuperAdmin } from '@/lib/access'

export const Products: CollectionConfig = {
  slug: 'products',
  access: {
    create: ({ req }) => {
      if (isSuperAdmin(req.user)) return true

      const tenant = req.user?.tenants?.[0]?.tenant as Tenant

      return Boolean(tenant?.stripeDetailsSubmitted)
    },
    delete: ({ req }) => isSuperAdmin(req.user),
  },
  hooks: {
    // ติ๊ก Customizable แต่ยังไม่ได้เลือก "Frame used" → ผูกกับลายกรอบที่ชื่อตรงกับชื่อสินค้าให้อัตโนมัติ
    // (เช่น สินค้า FrameBlack ทุกตัว แม้ชื่อซ้ำกัน จะได้กรอบ FrameBlack เหมือนกัน)
    beforeChange: [
      async ({ data, req }) => {
        if (!data?.customizable || data.frame || typeof data.name !== 'string') return data
        const name = data.name.trim()
        if (!name) return data
        const { docs } = await req.payload.find({
          collection: 'frames',
          where: { name: { like: name } },
          limit: 20,
          depth: 0,
          req,
        })
        const match = docs.find((f) => f.name?.trim().toLowerCase() === name.toLowerCase())
        if (match) data.frame = match.id
        return data
      },
    ],
  },
  admin: {
    useAsTitle: 'name',
    description: 'You must verify your account before creating products',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'richText',
    },
    {
      name: 'price',
      type: 'number',
      required: true,
      admin: {
        description:
          'Price in THB. ถ้าติ๊ก Customizable frame: ราคานี้คือ "ราคาต่อตารางนิ้ว" แล้วคูณด้วย กว้าง × สูง ที่ลูกค้าเลือก (ใส่ทศนิยมได้ เช่น 1.5)',
      },
    },

    // --- (THIS IS THE NEW SECTION WE ARE ADDING) ---
    {
      name: 'options',
      label: 'Product Options (e.g., Size, Color)', // Description in English
      type: 'array',
      admin: {
        description:
          'Add product variants, like different frame sizes.', // Description in English
      },
      fields: [
        {
          name: 'name',
          label: 'Option Name (e.g., Medium, Large)', // Description in English
          type: 'text',
          required: true,
        },
        {
          name: 'priceModifier',
          label: 'Price Modifier (e.g., 50, -10, or 0)', // Description in English
          type: 'number',
          required: true,
          defaultValue: 0,
          admin: {
            description:
              'Enter 50 to add 50 THB, -10 to subtract 10 THB, or 0 for no price change.', // Description in English
          },
        },
      ],
    },
    // --- (END OF THE NEW SECTION) ---

    {
      name: 'customizable',
      label: 'Customizable frame',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'If checked, customers choose a frame, mat and size on the product page. The base price above is added to the frame/mat cost, and shipping address is collected at checkout.',
      },
    },
    {
      name: 'frame',
      label: 'Frame used (ลายกรอบของสินค้านี้)',
      type: 'relationship',
      relationTo: 'frames',
      hasMany: false,
      admin: {
        condition: (data) => Boolean(data?.customizable),
        description:
          'เว้นว่างไว้ ระบบจะเลือกลายกรอบที่ชื่อตรงกับชื่อสินค้าให้อัตโนมัติตอนบันทึก · ถ้าเลือก: หน้าสินค้าจะแสดงเฉพาะลายกรอบนี้ (เลือกให้อัตโนมัติ) และราคาคือราคาสินค้าด้านบน ไม่คิดค่ากรอบต่อนิ้ว · ถ้าเว้นว่าง: ลูกค้าเลือกได้ทุกลาย และคิดค่ากรอบตามราคาต่อนิ้ว',
      },
    },

    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: false,
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'refundPolicy',
      type: 'select',
      options: ['30-day', '14-day', '7-day', '3-day', '1-day', 'no-refunds'],
      defaultValue: '30-day',
    },
    {
      name: 'content',
      type: 'richText',
      admin: {
        description:
          'Protected content only visible to customer after purchase. Add product documentation, downloadable files, getting started guides, and bonus materials. Supports Markdown formatting',
      },
    },
    {
      name: 'isPrivate',
      label: 'Private',
      defaultValue: false,
      type: 'checkbox',
      admin: {
        description:
          'If checked, this product will not be shown on the public storefront',
      },
    },
    {
      name: 'isArchived',
      label: 'Archived',
      defaultValue: false,
      type: 'checkbox',
      admin: {
        description: 'If checked, this product will be archived ',
      },
    },
  ],
}