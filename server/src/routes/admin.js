import { count, desc, eq, gt, inArray, sql } from 'drizzle-orm'
import { Router } from 'express'
import { db } from '../db/index.js'
import { orderItems, orders, products, users } from '../db/schema.js'
import { asyncHandler, HttpError } from '../lib/errors.js'
import { requireInteger, requireUuid } from '../lib/validation.js'
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js'

const router = Router()
const orderStatuses = ['pending', 'paid', 'processing', 'shipped', 'delivered']
const revenueStatuses = ['paid', 'processing', 'shipped', 'delivered']

router.use(optionalAuth, requireAuth, requireAdmin)

router.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const [revenue, orderCount, customerCount, plantCount] = await Promise.all([
      db
        .select({ total: sql`COALESCE(SUM(${orders.totalAmount}), 0)` })
        .from(orders)
        .where(inArray(orders.status, revenueStatuses)),
      db.select({ total: count() }).from(orders),
      db.select({ total: count() }).from(users).where(eq(users.role, 'user')),
      db.select({ total: count() }).from(products).where(gt(products.stock, 0)),
    ])

    res.json({
      stats: {
        totalRevenue: Number(revenue[0].total),
        totalOrders: Number(orderCount[0].total),
        totalCustomers: Number(customerCount[0].total),
        activePlants: Number(plantCount[0].total),
      },
    })
  }),
)

router.get(
  '/orders',
  asyncHandler(async (_req, res) => {
    const records = await db
      .select({
        id: orders.id,
        customerName: users.name,
        customerEmail: users.email,
        totalAmount: orders.totalAmount,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .orderBy(desc(orders.createdAt))

    if (!records.length) return res.json({ orders: [] })

    const orderIds = records.map((order) => order.id)
    const lineItems = await db
      .select({
        id: orderItems.id,
        orderId: orderItems.orderId,
        name: products.name,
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
      const items = itemsByOrder.get(orderId) ?? []
      items.push(productItem)
      itemsByOrder.set(orderId, items)
    }

    res.json({
      orders: records.map((order) => ({
        ...order,
        items: itemsByOrder.get(order.id) ?? [],
      })),
    })
  }),
)

router.patch(
  '/orders/:id/status',
  asyncHandler(async (req, res) => {
    const orderId = requireUuid(req.params.id, 'Order ID')
    const status = req.body?.status
    if (typeof status !== 'string' || !orderStatuses.includes(status)) {
      throw new HttpError(400, 'Choose a valid order status.')
    }

    const [order] = await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, orderId))
      .returning({
        id: orders.id,
        status: orders.status,
        totalAmount: orders.totalAmount,
      })
    if (!order) throw new HttpError(404, 'Order not found.')
    res.json({ order })
  }),
)

router.patch(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const productId = requireUuid(req.params.id, 'Product ID')
    const body = req.body ?? {}
    const updates = {}
    if (Object.hasOwn(body, 'stock')) {
      updates.stock = requireInteger(body.stock, 'Stock', { min: 0, max: 1_000_000 })
    }
    if (Object.hasOwn(body, 'basePrice')) {
      updates.basePrice = requireInteger(body.basePrice, 'Base price', { min: 1, max: 100_000_000 })
    }
    if (!Object.keys(updates).length) {
      throw new HttpError(400, 'Provide stock or basePrice to update.')
    }

    const [product] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, productId))
      .returning({
        id: products.id,
        name: products.name,
        stock: products.stock,
        basePrice: products.basePrice,
      })
    if (!product) throw new HttpError(404, 'Plant not found.')
    res.json({ product })
  }),
)

export default router
