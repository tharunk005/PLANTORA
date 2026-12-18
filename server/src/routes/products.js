import { asc, eq, sql } from 'drizzle-orm'
import { Router } from 'express'
import { db } from '../db/index.js'
import { products } from '../db/schema.js'
import { asyncHandler, HttpError } from '../lib/errors.js'

const router = Router()

function productDto(product) {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    basePrice: product.basePrice,
    imageUrl: product.imageUrl,
    petFriendly: product.petFriendly,
    careTips: product.careTips,
    stock: product.stock,
    backdropHex: product.backdropHex,
  }
}

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const records = await db
      .select()
      .from(products)
      .orderBy(
        sql`CASE ${products.slug}
          WHEN 'cactus' THEN 0
          WHEN 'echeveria' THEN 1
          WHEN 'haworthia' THEN 2
          WHEN 'grapto' THEN 3
          ELSE 4
        END`,
        asc(products.name),
      )
    res.json({ products: records.map(productDto) })
  }),
)

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const [product] = await db.select().from(products).where(eq(products.slug, req.params.slug)).limit(1)
    if (!product) throw new HttpError(404, 'Plant not found.')
    res.json({ product: productDto(product) })
  }),
)

export default router
