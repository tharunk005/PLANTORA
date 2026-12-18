import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'

export const userRoleEnum = pgEnum('user_role', ['user', 'admin'])
export const plantSizeEnum = pgEnum('plant_size', ['XS', 'S', 'M', 'L', 'XL', 'XXL'])
export const orderStatusEnum = pgEnum('order_status', [
  'pending',
  'paid',
  'processing',
  'shipped',
  'delivered',
])

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    passwordHash: text('password_hash'),
    avatarUrl: text('avatar_url'),
    role: userRoleEnum('role').notNull().default('user'),
    phone: text('phone'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('users_email_unique').on(table.email)],
)

export const addresses = pgTable(
  'addresses',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    line1: text('line1').notNull(),
    city: text('city').notNull(),
    state: text('state').notNull(),
    pincode: text('pincode').notNull(),
    isDefault: boolean('is_default').notNull().default(false),
  },
  (table) => [index('addresses_user_id_idx').on(table.userId)],
)

export const products = pgTable(
  'products',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    basePrice: integer('base_price').notNull().default(499),
    imageUrl: text('image_url').notNull(),
    petFriendly: boolean('pet_friendly').notNull().default(false),
    careTips: jsonb('care_tips').notNull().default([]),
    stock: integer('stock').notNull().default(0),
    backdropHex: text('backdrop_hex').notNull(),
  },
  (table) => [uniqueIndex('products_slug_unique').on(table.slug)],
)

export const cartItems = pgTable(
  'cart_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    sessionId: text('session_id'),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    size: plantSizeEnum('size').notNull(),
    potColor: text('pot_color').notNull(),
    quantity: integer('quantity').notNull(),
    unitPrice: integer('unit_price').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'cart_items_exactly_one_owner_check',
      sql`(${table.userId} IS NOT NULL) <> (${table.sessionId} IS NOT NULL)`,
    ),
    check('cart_items_quantity_positive_check', sql`${table.quantity} > 0`),
    uniqueIndex('cart_items_user_variant_unique')
      .on(table.userId, table.productId, table.size, table.potColor)
      .where(sql`${table.userId} IS NOT NULL`),
    uniqueIndex('cart_items_session_variant_unique')
      .on(table.sessionId, table.productId, table.size, table.potColor)
      .where(sql`${table.sessionId} IS NOT NULL`),
    index('cart_items_user_id_idx').on(table.userId),
    index('cart_items_session_id_idx').on(table.sessionId),
  ],
)

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    addressId: uuid('address_id').references(() => addresses.id, { onDelete: 'set null' }),
    totalAmount: integer('total_amount').notNull(),
    status: orderStatusEnum('status').notNull().default('pending'),
    razorpayOrderId: text('razorpay_order_id'),
    razorpayPaymentId: text('razorpay_payment_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('orders_user_id_created_at_idx').on(table.userId, table.createdAt),
    uniqueIndex('orders_razorpay_order_id_unique')
      .on(table.razorpayOrderId)
      .where(sql`${table.razorpayOrderId} IS NOT NULL`),
  ],
)

export const orderItems = pgTable(
  'order_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'restrict' }),
    size: plantSizeEnum('size').notNull(),
    potColor: text('pot_color').notNull(),
    quantity: integer('quantity').notNull(),
    unitPrice: integer('unit_price').notNull(),
  },
  (table) => [index('order_items_order_id_idx').on(table.orderId)],
)

export const newsletterSubscribers = pgTable(
  'newsletter_subscribers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: text('email').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('newsletter_subscribers_email_unique').on(table.email)],
)
