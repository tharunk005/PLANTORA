export const authCookieName = 'plantora_token'
export const sessionCookieName = 'plantora_sid'

const isProduction = process.env.NODE_ENV === 'production'

export const authCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/',
  maxAge: 30 * 24 * 60 * 60 * 1000,
}

export function clearAuthCookie(res) {
  const options = { ...authCookieOptions }
  delete options.maxAge
  res.clearCookie(authCookieName, options)
}

export function clearSessionCookie(res) {
  const options = { ...sessionCookieOptions }
  delete options.maxAge
  res.clearCookie(sessionCookieName, options)
}
