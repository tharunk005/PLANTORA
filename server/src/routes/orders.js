import { randomUUID } from 'node:crypto'
import Razorpay from 'razorpay'
import { and, desc, eq, inArray } from 'drizzle-orm'
import { Router } from 'express'
import { db, neonSql } from '../db/index.js'
import { addresses, cartItems, orderItems, orders, products } from '../db/schema.js'
import { asyncHandler, HttpError } from '../lib/errors.js'
import { requireString, requireUuid } from '../lib/validation.js'
import { verifyRazorpaySignature } from '../lib/razorpaySignature.js'
import { optionalAuth, requireAuth } from '../middleware/auth.js'
import { sizeDetails } from '../services/cart.js'

const router = Router()
router.use(optionalAuth, requireAuth)

function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) {
    throw new HttpError(503, 'Razorpay is not configured on this server.')
  }
  return { keyId, keySecret }
}

async function getUserOrder(userId, orderId) {
  const [record] = await db
    .select({
      id: orders.id,
      totalAmount: orders.totalAmount,
      status: orders.status,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
    .limit(1)

  if (!record) return null

  const items = await db
    .select({
      id: orderItems.id,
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
    .where(eq(orderItems.orderId, orderId))

  return { ...record, items }
}

router.post(
  '/create',
  asyncHandler(async (req, res) => {
    const { keyId, keySecret } = getRazorpayConfig()
    const addressId = requireUuid(req.body?.addressId, 'Address ID')
    const [address] = await db
      .select({ id: addresses.id })
      .from(addresses)
      .where(and(eq(addresses.id, addressId), eq(addresses.userId, req.user.id)))
      .limit(1)
    if (!address) throw new HttpError(404, 'Shipping address not found.')

    const cart = await db
      .select({
        productId: products.id,
        size: cartItems.size,
        potColor: cartItems.potColor,
        quantity: cartItems.quantity,
        basePrice: products.basePrice,
        stock: products.stock,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.userId, req.user.id))
      .orderBy(cartItems.createdAt)

    if (!cart.length) throw new HttpError(400, 'Your cart is empty.')

    const lines = cart.map((item) => {
      if (item.quantity > item.stock) {
        throw new HttpError(409, 'A plant in your cart no longer has enough stock.')
      }
      const unitPrice = item.basePrice + sizeDetails[item.size].index * 300
      return { ...item, unitPrice, lineTotal: unitPrice * item.quantity }
    })
    const totalAmount = lines.reduce((total, item) => total + item.lineTotal, 0)
    const amount = totalAmount * 100
    if (!Number.isSafeInteger(totalAmount) || !Number.isSafeInteger(amount) || amount < 1) {
      throw new HttpError(409, 'The cart total is outside the supported payment range.')
    }

    const orderId = randomUUID()
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    })
    const razorpayOrder = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: orderId,
    })
    if (
      !razorpayOrder.id ||
      Number(razorpayOrder.amount) !== amount ||
      razorpayOrder.currency !== 'INR'
    ) {
      throw new HttpError(502, 'Razorpay returned an unexpected order.')
    }

    const queries = [
      neonSql`
        INSERT INTO orders (id, user_id, address_id, total_amount, status, razorpay_order_id)
        VALUES (
          ${orderId}::uuid,
          ${req.user.id}::uuid,
          ${addressId}::uuid,
          ${totalAmount},
          'pending',
          ${razorpayOrder.id}
        )
      `,
      ...lines.map(
        (item) => neonSql`
          INSERT INTO order_items (order_id, product_id, size, pot_color, quantity, unit_price)
          VALUES (
            ${orderId}::uuid,
            ${item.productId}::uuid,
            ${item.size},
            ${item.potColor},
            ${item.quantity},
            ${item.unitPrice}
          )
        `,
      ),
    ]
    await neonSql.transaction(queries)

    res.status(201).json({
      orderId,
      razorpayOrderId: razorpayOrder.id,
      amount,
      currency: 'INR',
      keyId,
    })
  }),
)

router.post(
  '/verify',
  asyncHandler(async (req, res) => {
    const { keySecret } = getRazorpayConfig()
    const razorpayOrderId = requireString(req.body?.razorpay_order_id, 'Razorpay order ID', { max: 100 })
    const razorpayPaymentId = requireString(req.body?.razorpay_payment_id, 'Razorpay payment ID', { max: 100 })
    const signature = requireString(req.body?.razorpay_signature, 'Razorpay signature', { max: 128 })
    if (!/^[\da-f]{64}$/i.test(signature)) {
      throw new HttpError(400, 'Razorpay signature is invalid.')
    }

    const [order] = await db
      .select({
        id: orders.id,
        status: orders.status,
        razorpayPaymentId: orders.razorpayPaymentId,
      })
      .from(orders)
      .where(and(eq(orders.razorpayOrderId, razorpayOrderId), eq(orders.userId, req.user.id)))
      .limit(1)
    if (!order) throw new HttpError(404, 'Payment order not found.')

    if (!verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, signature, keySecret)) {
      throw new HttpError(400, 'Razorpay signature verification failed.')
    }

    if (order.status === 'pending') {
      const updated = await neonSql`
        WITH paid_order AS (
          UPDATE orders
          SET status = 'paid', razorpay_payment_id = ${razorpayPaymentId}
          WHERE id = ${order.id}::uuid
            AND user_id = ${req.user.id}::uuid
            AND razorpay_order_id = ${razorpayOrderId}
            AND status = 'pending'
            AND razorpay_payment_id IS NULL
          RETURNING id
        ),
        cleared_cart AS (
          DELETE FROM cart_items
          WHERE user_id = ${req.user.id}::uuid
            AND EXISTS (SELECT 1 FROM paid_order)
          RETURNING id
        )
        SELECT id FROM paid_order
      `

      if (!updated.length) {
        const [latest] = await db
          .select({
            status: orders.status,
            razorpayPaymentId: orders.razorpayPaymentId,
          })
          .from(orders)
          .where(eq(orders.id, order.id))
          .limit(1)
        if (latest?.razorpayPaymentId !== razorpayPaymentId || latest.status === 'pending') {
          throw new HttpError(409, 'This order could not be confirmed with that payment.')
        }
      }
    } else if (order.razorpayPaymentId !== razorpayPaymentId) {
      throw new HttpError(409, 'This order has already been confirmed with a different payment.')
    }

    const confirmedOrder = await getUserOrder(req.user.id, order.id)
    res.json({ order: confirmedOrder })
  }),
)

router.get(
  '/my-orders',
  asyncHandler(async (req, res) => {
    const records = await db
      .select({
        id: orders.id,
        totalAmount: orders.totalAmount,
        status: orders.status,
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

export default router
