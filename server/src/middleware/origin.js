export function getAllowedOrigins() {
  const configuredOrigins = process.env.CLIENT_URL?.split(',').map((origin) => origin.trim()).filter(Boolean)
  if (!configuredOrigins?.length) throw new Error('CLIENT_URL must contain at least one frontend origin.')

  const allowedOrigins = new Set(configuredOrigins.map((origin) => new URL(origin).origin))
  if (process.env.NODE_ENV !== 'production') {
    for (const origin of [...allowedOrigins]) {
      const url = new URL(origin)
      if (url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') continue
      url.hostname = url.hostname === 'localhost' ? '127.0.0.1' : 'localhost'
      allowedOrigins.add(url.origin)
    }
  }

  return allowedOrigins
}

export function requireTrustedOrigin(allowedOrigins) {
  return (req, res, next) => {
    const origin = req.get('origin')
    if (origin && !allowedOrigins.has(origin)) {
      return res.status(403).json({ error: 'Request origin is not allowed.' })
    }
    return next()
  }
}
