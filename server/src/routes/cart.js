import { and, eq } from 'drizzle-orm'
import { Router } from 'express'
import { db, neonSql } from '../db/index.js'
import { cartItems, products } from '../db/schema.js'
import { attachCartOwner } from '../middleware/cartOwner.js'
import { optionalAuth } from '../middleware/auth.js'
import { asyncHandler, HttpError } from '../lib/errors.js'
import { requireInteger, requireUuid } from '../lib/validation.js'
import { cartOwnerCondition, potColorHex, readCart, sizeDetails } from '../services/cart.js'

const router = Router()

router.use(optionalAuth, attachCartOwner)

router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json({ cart: await readCart(req.cartOwner) })
  }),
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const productId = requireUuid(req.body?.productId, 'Product ID')
    const size = req.body?.size
    const potColor = req.body?.potColor
    const quantity = req.body?.quantity === undefined ? 1 : requireInteger(req.body.quantity, 'Quantity')

    if (typeof size !== 'string' || !Object.hasOwn(sizeDetails, size)) {
      throw new HttpError(400, 'Choose a valid plant size.')
    }
    if (typeof potColor !== 'string' || !Object.hasOwn(potColorHex, potColor)) {
      throw new HttpError(400, 'Choose a valid pot color.')
    }

    const [product] = await db
      .select({ id: products.id, stock: products.stock, basePrice: products.basePrice })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1)
    if (!product) throw new HttpError(404, 'Plant not found.')
    if (product.stock < 1) throw new HttpError(409, 'This plant is currently out of stock.')

    const ownerCondition = req.cartOwner.userId
      ? eq(cartItems.userId, req.cartOwner.userId)
      : eq(cartItems.sessionId, req.cartOwner.sessionId)
    const [existing] = await db
      .select({ quantity: cartItems.quantity })
      .from(cartItems)
      .where(
        and(
          ownerCondition,
          eq(cartItems.productId, productId),
          eq(cartItems.size, size),
          eq(cartItems.potColor, potColor),
        ),
      )
      .limit(1)

    if ((existing?.quantity ?? 0) + quantity > product.stock) {
      throw new HttpError(409, `Only ${product.stock} of this plant are currently available.`)
    }

    const unitPrice = product.basePrice + sizeDetails[size].index * 300
    if (req.cartOwner.userId) {
      await neonSql`
        INSERT INTO cart_items (user_id, product_id, size, pot_color, quantity, unit_price)
        VALUES (${req.cartOwner.userId}::uuid, ${productId}::uuid, ${size}, ${potColor}, ${quantity}, ${unitPrice})
        ON CONFLICT (user_id, product_id, size, pot_color)
        WHERE user_id IS NOT NULL
        DO UPDATE SET
          quantity = cart_items.quantity + EXCLUDED.quantity,
          unit_price = EXCLUDED.unit_price
      `
    } else {
      await neonSql`
        INSERT INTO cart_items (session_id, product_id, size, pot_color, quantity, unit_price)
        VALUES (${req.cartOwner.sessionId}, ${productId}::uuid, ${size}, ${potColor}, ${quantity}, ${unitPrice})
        ON CONFLICT (session_id, product_id, size, pot_color)
        WHERE session_id IS NOT NULL
        DO UPDATE SET
          quantity = cart_items.quantity + EXCLUDED.quantity,
          unit_price = EXCLUDED.unit_price
      `
    }

    res.status(201).json({ cart: await readCart(req.cartOwner) })
  }),
)

router.patch(
  '/:itemId',
  asyncHandler(async (req, res) => {
    const itemId = requireUuid(req.params.itemId, 'Cart item ID')
    const quantity = requireInteger(req.body?.quantity, 'Quantity')
    const [current] = await db
      .select({ stock: products.stock })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(cartOwnerCondition(req.cartOwner, itemId))
      .limit(1)

    if (!current) throw new HttpError(404, 'Cart item not found.')
    if (quantity > current.stock) {
      throw new HttpError(409, `Only ${current.stock} of this plant are currently available.`)
    }

    await db
      .update(cartItems)
      .set({ quantity })
      .where(cartOwnerCondition(req.cartOwner, itemId))
    res.json({ cart: await readCart(req.cartOwner) })
  }),
)

router.delete(
  '/:itemId',
  asyncHandler(async (req, res) => {
    const itemId = requireUuid(req.params.itemId, 'Cart item ID')
    const removed = await db
      .delete(cartItems)
      .where(cartOwnerCondition(req.cartOwner, itemId))
      .returning({ id: cartItems.id })
    if (!removed.length) throw new HttpError(404, 'Cart item not found.')
    res.json({ cart: await readCart(req.cartOwner) })
  }),
)

router.delete(
  '/',
  asyncHandler(async (req, res) => {
    const ownerCondition = req.cartOwner.userId
      ? eq(cartItems.userId, req.cartOwner.userId)
      : eq(cartItems.sessionId, req.cartOwner.sessionId)
    await db.delete(cartItems).where(ownerCondition)
    res.json({ cart: await readCart(req.cartOwner) })
  }),
)

export default router
