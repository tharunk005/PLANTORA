import 'dotenv/config'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { errorHandler } from './lib/errors.js'
import { getAllowedOrigins, requireTrustedOrigin } from './middleware/origin.js'
import adminRoutes from './routes/admin.js'
import accountRoutes from './routes/account.js'
import authRoutes from './routes/auth.js'
import cartRoutes from './routes/cart.js'
import newsletterRoutes from './routes/newsletter.js'
import orderRoutes from './routes/orders.js'
import productRoutes from './routes/products.js'

if (!process.env.CLIENT_URL) {
  throw new Error('CLIENT_URL is required. Set it to the frontend origin.')
}

const allowedOrigins = getAllowedOrigins()
const jwtSecret = process.env.JWT_SECRET
if (!jwtSecret || jwtSecret === 'change_this_to_a_long_random_secret' || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be a unique secret of at least 32 characters.')
}

const app = express()
app.set('trust proxy', 1)
app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, origin && allowedOrigins.has(origin) ? origin : false)
    },
    credentials: true,
  }),
)
app.use(cookieParser())
app.use(express.json({ limit: '16kb' }))
app.use('/api', requireTrustedOrigin(allowedOrigins))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/products', productRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/cart', cartRoutes)
app.use('/api/newsletter', newsletterRoutes)
app.use('/api/account', accountRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/admin', adminRoutes)

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' })
})
app.use(errorHandler)

const port = Number(process.env.PORT) || 5000
app.listen(port, () => {
  console.log(`Plantora API listening on port ${port}.`)
})
