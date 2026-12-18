import 'dotenv/config'
import jwt from 'jsonwebtoken'
import { eq } from 'drizzle-orm'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'
import { authCookieName, authCookieOptions, clearAuthCookie } from '../lib/cookies.js'
import { HttpError } from '../lib/errors.js'

const issuer = 'plantora-api'
const audience = 'plantora-web'
const tokenLifetime = '7d'

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret === 'change_this_to_a_long_random_secret' || secret.length < 32) {
    throw new Error('JWT_SECRET must be set to a unique secret of at least 32 characters.')
  }
  return secret
}

export function setAuthCookie(res, user) {
  const token = jwt.sign({ sub: user.id }, getJwtSecret(), {
    expiresIn: tokenLifetime,
    issuer,
    audience,
  })
  res.cookie(authCookieName, token, authCookieOptions)
}

export async function optionalAuth(req, res, next) {
  const token = req.cookies[authCookieName]
  if (!token) {
    req.user = null
    return next()
  }

  let payload
  try {
    payload = jwt.verify(token, getJwtSecret(), { issuer, audience })
  } catch {
    clearAuthCookie(res)
    req.user = null
    return next()
  }

  if (!payload || typeof payload === 'string' || typeof payload.sub !== 'string') {
    clearAuthCookie(res)
    req.user = null
    return next()
  }

  try {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        avatarUrl: users.avatarUrl,
        role: users.role,
        phone: users.phone,
      })
      .from(users)
      .where(eq(users.id, payload.sub))
      .limit(1)

    req.user = user ?? null
    if (!user) clearAuthCookie(res)
    return next()
  } catch (error) {
    return next(error)
  }
}

export function requireAuth(req, res, next) {
  if (!req.user) return next(new HttpError(401, 'Sign in to continue.'))
  return next()
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return next(new HttpError(403, 'Administrator access is required.'))
  }
  return next()
}
