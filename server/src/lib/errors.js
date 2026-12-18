export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  const status = Number.isInteger(error.status) ? error.status : 500
  if (status >= 500) {
    console.error(`${req.method} ${req.originalUrl}:`, error.message)
  }

  const message =
    status >= 500 && process.env.NODE_ENV === 'production'
      ? 'An unexpected server error occurred.'
      : error.message || 'An unexpected server error occurred.'

  res.status(status).json({ error: message })
}
