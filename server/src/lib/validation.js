import { HttpError } from './errors.js'

export function requireString(value, field, { max = 255, min = 1 } = {}) {
  if (typeof value !== 'string') throw new HttpError(400, `${field} is required.`)
  const normalized = value.trim()
  if (normalized.length < min || normalized.length > max) {
    throw new HttpError(400, `${field} must be between ${min} and ${max} characters.`)
  }
  return normalized
}

export function normalizeEmail(value) {
  const email = requireString(value, 'Email', { max: 254 }).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'Enter a valid email address.')
  }
  return email
}

export function requirePassword(value, { allowShort = false } = {}) {
  if (typeof value !== 'string' || value.length === 0) {
    throw new HttpError(400, 'Password is required.')
  }
  if (!allowShort && value.length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters.')
  }
  if (Buffer.byteLength(value, 'utf8') > 72) {
    throw new HttpError(400, 'Password must be no more than 72 bytes.')
  }
  return value
}

export function requireInteger(value, field, { min = 1, max = 99 } = {}) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new HttpError(400, `${field} must be a whole number between ${min} and ${max}.`)
  }
  return value
}

export function requireUuid(value, field = 'ID') {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
    throw new HttpError(400, `${field} is invalid.`)
  }
  return value
}

export function publicUser(user) {
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role,
    phone: user.phone,
  }
}
