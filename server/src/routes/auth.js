import { OAuth2Client } from 'google-auth-library'
import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { Router } from 'express'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'
import { optionalAuth, setAuthCookie } from '../middleware/auth.js'
import { clearAuthCookie, sessionCookieName } from '../lib/cookies.js'
import { asyncHandler, HttpError } from '../lib/errors.js'
import { normalizeEmail, publicUser, requirePassword, requireString } from '../lib/validation.js'
import { mergeGuestCart } from '../services/cart.js'

const router = Router()
const googleClient = new OAuth2Client()

router.post(
  '/signup',
  asyncHandler(async (req, res) => {
    const name = requireString(req.body?.name, 'Name', { max: 120 })
    const email = normalizeEmail(req.body?.email)
    const password = requirePassword(req.body?.password)
    const passwordHash = await bcrypt.hash(password, 12)

    let user
    try {
      ;[user] = await db
        .insert(users)
        .values({ name, email, passwordHash })
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
          avatarUrl: users.avatarUrl,
          role: users.role,
          phone: users.phone,
        })
    } catch (error) {
      if (error?.code === '23505') throw new HttpError(409, 'An account with this email already exists.')
      throw error
    }

    setAuthCookie(res, user)
    res.status(201).json({ user: publicUser(user) })
  }),
)

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body?.email)
    const password = requirePassword(req.body?.password, { allowShort: true })
    const [record] = await db.select().from(users).where(eq(users.email, email)).limit(1)
    const passwordMatches = record?.passwordHash
      ? await bcrypt.compare(password, record.passwordHash)
      : false

    if (!record || !passwordMatches) {
      throw new HttpError(401, 'Email or password is incorrect.')
    }

    await mergeGuestCart(req.cookies[sessionCookieName], record.id)
    setAuthCookie(res, record)
    res.json({
      user: publicUser(record),
      cartMerged: Boolean(req.cookies[sessionCookieName]),
    })
  }),
)

router.post(
  '/google',
  asyncHandler(async (req, res) => {
    const { credential } = req.body ?? {}
    if (typeof credential !== 'string' || credential.length > 10_000) {
      throw new HttpError(400, 'A valid Google ID token is required.')
    }

    const clientId = process.env.GOOGLE_CLIENT_ID
    if (!clientId) throw new HttpError(503, 'Google sign-in is not configured on this server.')

    let payload
    try {
      const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: clientId })
      payload = ticket.getPayload()
    } catch {
      throw new HttpError(401, 'Google sign-in could not be verified.')
    }

    if (!payload?.email || payload.email_verified !== true) {
      throw new HttpError(401, 'Google must verify your email address before signing in.')
    }

    const email = normalizeEmail(payload.email)
    const name = requireString(payload.name || email.split('@')[0], 'Google profile name', { max: 120 })
    const avatarUrl = typeof payload.picture === 'string' ? payload.picture.slice(0, 2048) : null
    const [user] = await db
      .insert(users)
      .values({ name, email, avatarUrl })
      .onConflictDoUpdate({
        target: users.email,
        set: { name, avatarUrl },
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        avatarUrl: users.avatarUrl,
        role: users.role,
        phone: users.phone,
      })

    await mergeGuestCart(req.cookies[sessionCookieName], user.id)
    setAuthCookie(res, user)
    res.json({
      user: publicUser(user),
      cartMerged: Boolean(req.cookies[sessionCookieName]),
    })
  }),
)

router.get(
  '/me',
  optionalAuth,
  (req, res) => {
    res.json({ user: publicUser(req.user) })
  },
)

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    clearAuthCookie(res)
    res.json({ message: 'Signed out.' })
  }),
)

export default router
