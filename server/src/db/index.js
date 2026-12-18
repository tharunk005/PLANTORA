import 'dotenv/config'
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema.js'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required. Copy server/.env.example to server/.env and configure Neon.')
}

export const neonSql = neon(process.env.DATABASE_URL)

export const db = drizzle(neonSql, { schema })
