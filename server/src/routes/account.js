import { and, desc, eq, inArray } from 'drizzle-orm'
import { Router } from 'express'
import { db } from '../db/index.js'
import { addresses, orderItems, orders, products, users } from '../db/schema.js'
import { optionalAuth, requireAuth } from '../middleware/auth.js'
import { asyncHandler, HttpError } from '../lib/errors.js'
import { publicUser, requireString, requireUuid } from '../lib/validation.js'

const router = Router()
router.use(optionalAuth, requireAuth)

router.get(
  '/profile',
  (req, res) => {
    res.json({ profile: publicUser(req.user) })
  },
)

router.put(
  '/profile',
  asyncHandler(async (req, res) => {
    const updates = {}
    if (Object.hasOwn(req.body ?? {}, 'name')) {
      updates.name = requireString(req.body.name, 'Name', { max: 120 })
    }
    if (Object.hasOwn(req.body ?? {}, 'phone')) {
      if (req.body.phone === null || req.body.phone === '') {
        updates.phone = null
      } else {
        updates.phone = requireString(req.body.phone, 'Phone', { max: 32 })
      }
    }
    if (!Object.keys(updates).length) throw new HttpError(400, 'Provide a name or phone number to update.')

    const [profile] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, req.user.id))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        avatarUrl: users.avatarUrl,
        role: users.role,
        phone: users.phone,
      })
    res.json({ profile: publicUser(profile) })
  }),
)

router.get(
  '/addresses',
  asyncHandler(async (req, res) => {
    const records = await db
      .select()
      .from(addresses)
      .where(eq(addresses.userId, req.user.id))
      .orderBy(desc(addresses.isDefault), desc(addresses.id))
    res.json({ addresses: records })
  }),
)

router.post(
  '/addresses',
  asyncHandler(async (req, res) => {
    const input = {
      userId: req.user.id,
      fullName: requireString(req.body?.fullName, 'Full name', { max: 120 }),
      phone: requireString(req.body?.phone, 'Phone', { max: 32 }),
      line1: requireString(req.body?.line1, 'Address line', { max: 240 }),
      city: requireString(req.body?.city, 'City', { max: 120 }),
      state: requireString(req.body?.state, 'State', { max: 120 }),
      pincode: requireString(req.body?.pincode, 'Pincode', { max: 16 }),
    }
    const existing = await db
      .select({ id: addresses.id })
      .from(addresses)
      .where(eq(addresses.userId, req.user.id))
      .limit(1)
    const makeDefault = req.body?.isDefault === true || existing.length === 0

    if (makeDefault) {
      await db
        .update(addresses)
        .set({ isDefault: false })
        .where(eq(addresses.userId, req.user.id))
    }

    const [address] = await db
      .insert(addresses)
      .values({ ...input, isDefault: makeDefault })
      .returning()
    res.status(201).json({ address })
  }),
)

async function removeAddress(req, res) {
  const addressId = requireUuid(req.params.addressId ?? req.body?.id, 'Address ID')
  const [removed] = await db
    .delete(addresses)
    .where(and(eq(addresses.id, addressId), eq(addresses.userId, req.user.id)))
    .returning({ id: addresses.id, isDefault: addresses.isDefault })

  if (!removed) throw new HttpError(404, 'Address not found.')
  if (removed.isDefault) {
    const [nextDefault] = await db
      .select({ id: addresses.id })
      .from(addresses)
      .where(eq(addresses.userId, req.user.id))
      .orderBy(desc(addresses.id))
      .limit(1)
    if (nextDefault) {
      await db.update(addresses).set({ isDefault: true }).where(eq(addresses.id, nextDefault.id))
    }
  }

  res.json({ message: 'Address removed.' })
}

router.delete('/', asyncHandler(removeAddress))
router.delete('/:addressId', asyncHandler(removeAddress))

router.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const records = await db
      .select({
        id: orders.id,
        addressId: orders.addressId,
        totalAmount: orders.totalAmount,
        status: orders.status,
        razorpayOrderId: orders.razorpayOrderId,
        razorpayPaymentId: orders.razorpayPaymentId,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(eq(orders.userId, req.user.id))
      .orderBy(desc(orders.createdAt))

    if (!records.length) return res.json({ orders: [] })

    const orderIds = records.map((order) => order.id)
    const lineItems = await db
      .select({
        id: orderItems.id,
        orderId: orderItems.orderId,
        productId: products.id,
        slug: products.slug,
        name: products.name,
        imageUrl: products.imageUrl,
        size: orderItems.size,
        potColor: orderItems.potColor,
        quantity: orderItems.quantity,
        unitPrice: orderItems.unitPrice,
      })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(inArray(orderItems.orderId, orderIds))

    const itemsByOrder = new Map()
    for (const item of lineItems) {
      const { orderId, ...productItem } = item
      const group = itemsByOrder.get(orderId) ?? []
      group.push(productItem)
      itemsByOrder.set(orderId, group)
    }

    res.json({
      orders: records.map((order) => ({
        ...order,
        items: itemsByOrder.get(order.id) ?? [],
      })),
    })
  }),
)

export default router
