import { Router } from 'express'
import { db } from '../db/index.js'
import { newsletterSubscribers } from '../db/schema.js'
import { asyncHandler } from '../lib/errors.js'
import { normalizeEmail } from '../lib/validation.js'

const router = Router()

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body?.email)
    const inserted = await db
      .insert(newsletterSubscribers)
      .values({ email })
      .onConflictDoNothing({ target: newsletterSubscribers.email })
      .returning({ email: newsletterSubscribers.email })

    res.status(inserted.length ? 201 : 200).json({
      message: 'Thank you for subscribing.',
      alreadySubscribed: inserted.length === 0,
    })
  }),
)

export default router
