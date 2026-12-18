import { randomUUID } from 'node:crypto'
import { sessionCookieName, sessionCookieOptions } from '../lib/cookies.js'

export function attachCartOwner(req, res, next) {
  if (req.user) {
    req.cartOwner = { userId: req.user.id }
    return next()
  }

  let sessionId = req.cookies[sessionCookieName]
  if (typeof sessionId !== 'string' || !/^[0-9a-f-]{36}$/i.test(sessionId)) {
    sessionId = randomUUID()
    res.cookie(sessionCookieName, sessionId, sessionCookieOptions)
  }

  req.cartOwner = { sessionId }
  return next()
}
