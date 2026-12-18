import { createHmac, timingSafeEqual } from 'node:crypto'

export function verifyRazorpaySignature(orderId, paymentId, signature, keySecret) {
  if (typeof signature !== 'string' || !/^[\da-f]{64}$/i.test(signature)) return false

  const expected = createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest()
  const supplied = Buffer.from(signature, 'hex')
  return expected.length === supplied.length && timingSafeEqual(expected, supplied)
}
