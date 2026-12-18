import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import test from 'node:test'
import { verifyRazorpaySignature } from '../src/lib/razorpaySignature.js'

const keySecret = 'local-test-secret'
const orderId = 'order_test_123'
const paymentId = 'pay_test_456'

function signatureFor(order, payment) {
  return createHmac('sha256', keySecret).update(`${order}|${payment}`).digest('hex')
}

test('accepts a valid Razorpay order and payment signature', () => {
  assert.equal(verifyRazorpaySignature(orderId, paymentId, signatureFor(orderId, paymentId), keySecret), true)
})

test('rejects altered identifiers and malformed signatures', () => {
  assert.equal(verifyRazorpaySignature(orderId, 'pay_test_other', signatureFor(orderId, paymentId), keySecret), false)
  assert.equal(verifyRazorpaySignature(orderId, paymentId, 'not-a-signature', keySecret), false)
})
