import { and, eq } from 'drizzle-orm'
import { db, neonSql } from '../db/index.js'
import { cartItems, products } from '../db/schema.js'

export const sizeDetails = {
  XS: { label: 'XS (0.5 – 1 ft)', index: 0 },
  S: { label: 'S (1 – 2 ft)', index: 1 },
  M: { label: 'M (2 – 3 ft)', index: 2 },
  L: { label: 'L (3 – 4 ft)', index: 3 },
  XL: { label: 'XL (4 – 5 ft)', index: 4 },
  XXL: { label: 'XXL (5 – 6+ ft)', index: 5 },
}

export const potColorHex = {
  'Matte Cream': '#EAE4D7',
  'Terracotta Clay': '#C67D63',
  'Deep Charcoal': '#2C2E2B',
  'Botanical Sage': '#8FA38F',
  'Slate Blue': '#7A8B99',
  'Warm Sand': '#D8C7B6',
  'Dusty Rose': '#C9A9A6',
  'Espresso Brown': '#4E3B31',
  'Stone Grey': '#A3A39E',
  'Ivory White': '#FAF8F5',
}

export async function readCart(owner) {
  const ownerCondition = owner.userId
    ? eq(cartItems.userId, owner.userId)
    : eq(cartItems.sessionId, owner.sessionId)

  const rows = await db
    .select({
      id: cartItems.id,
      productId: products.id,
      slug: products.slug,
      name: products.name,
      image: products.imageUrl,
      backdrop: products.backdropHex,
      basePrice: products.basePrice,
      size: cartItems.size,
      potColor: cartItems.potColor,
      quantity: cartItems.quantity,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(ownerCondition)
    .orderBy(cartItems.createdAt)

  const items = rows.map((row) => ({
    id: row.id,
    product: {
      id: row.productId,
      slug: row.slug,
      name: row.name,
      image: row.image,
      backdrop: row.backdrop,
    },
    size: { id: row.size, label: sizeDetails[row.size].label },
    potColor: { name: row.potColor, hex: potColorHex[row.potColor] },
    quantity: row.quantity,
    unitPrice: row.basePrice + sizeDetails[row.size].index * 300,
  }))

  return {
    items,
    subtotal: items.reduce((total, item) => total + item.unitPrice * item.quantity, 0),
    count: items.reduce((total, item) => total + item.quantity, 0),
  }
}

export async function mergeGuestCart(sessionId, userId) {
  if (!sessionId) return

  await neonSql.transaction([
    neonSql`
      INSERT INTO cart_items (user_id, product_id, size, pot_color, quantity, unit_price)
      SELECT ${userId}::uuid, product_id, size, pot_color, quantity, unit_price
      FROM cart_items
      WHERE session_id = ${sessionId}
      ON CONFLICT (user_id, product_id, size, pot_color)
      WHERE user_id IS NOT NULL
      DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity
    `,
    neonSql`DELETE FROM cart_items WHERE session_id = ${sessionId}`,
  ])
}

export function cartOwnerCondition(owner, itemId) {
  return and(
    eq(cartItems.id, itemId),
    owner.userId ? eq(cartItems.userId, owner.userId) : eq(cartItems.sessionId, owner.sessionId),
  )
}
