import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth, useCart } from '../context/hooks.js'
import { apiRequest } from '../lib/api.js'

const addressFields = [
  ['fullName', 'Full name', 'name'],
  ['phone', 'Phone', 'tel'],
  ['line1', 'Address line', 'street-address'],
  ['city', 'City', 'address-level2'],
  ['state', 'State', 'address-level1'],
  ['pincode', 'Pincode', 'postal-code'],
]

let razorpayScriptPromise

function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve()
  if (razorpayScriptPromise) return razorpayScriptPromise

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      razorpayScriptPromise = null
      reject(new Error('Razorpay Checkout could not load. Check your connection and try again.'))
    }
    document.head.appendChild(script)
  })

  return razorpayScriptPromise
}

function formatPrice(price) {
  return `₹${Number(price).toLocaleString('en-IN')}`
}

function Checkout() {
  const navigate = useNavigate()
  const { user, isLoading: isAuthLoading } = useAuth()
  const userId = user?.id
  const { items, subtotal, isCartLoading, cartError, refreshCart } = useCart()
  const [addresses, setAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [isNewAddress, setIsNewAddress] = useState(false)
  const [addressForm, setAddressForm] = useState({
    fullName: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  })
  const [isRazorpayReady, setIsRazorpayReady] = useState(false)
  const [isCreatingOrder, setIsCreatingOrder] = useState(false)
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false)
  const [pendingPayment, setPendingPayment] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    loadRazorpayScript()
      .then(() => {
        if (active) setIsRazorpayReady(true)
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load payment checkout.')
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!userId) return undefined

    let active = true
    apiRequest('/api/account/addresses')
      .then((response) => {
        if (!active) return
        setAddresses(response.addresses)
        const preferred = response.addresses.find((address) => address.isDefault) ?? response.addresses[0]
        setSelectedAddressId(preferred?.id ?? '')
        setIsNewAddress(response.addresses.length === 0)
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load saved addresses.')
      })

    return () => {
      active = false
    }
  }, [userId])

  const verifyPayment = async (payment) => {
    setIsVerifyingPayment(true)
    setError('')
    try {
      const response = await apiRequest('/api/orders/verify', {
        method: 'POST',
        body: {
          razorpay_order_id: payment.razorpay_order_id,
          razorpay_payment_id: payment.razorpay_payment_id,
          razorpay_signature: payment.razorpay_signature,
        },
      })
      if (!response.order) throw new Error('Payment could not be matched to an order.')
      setPendingPayment(null)
      await refreshCart()
      navigate('/account?tab=orders', { replace: true })
    } catch (verifyError) {
      setPendingPayment(payment)
      setError(
        verifyError instanceof Error
          ? `Payment confirmation needs another attempt: ${verifyError.message}`
          : 'Payment confirmation needs another attempt.',
      )
    } finally {
      setIsVerifyingPayment(false)
    }
  }

  const beginPayment = async (event) => {
    event.preventDefault()
    if (!user) {
      setError('Sign in before placing your order.')
      return
    }
    if (items.length === 0) {
      setError('Your cart is empty.')
      return
    }
    if (!isRazorpayReady || !window.Razorpay) {
      setError('Razorpay Checkout is not ready yet. Please try again in a moment.')
      return
    }
    if (isNewAddress && addressFields.some(([field]) => !addressForm[field].trim())) {
      setError('Complete every shipping address field before continuing.')
      return
    }

    setIsCreatingOrder(true)
    setError('')
    try {
      let addressId = selectedAddressId
      if (isNewAddress) {
        const response = await apiRequest('/api/account/addresses', {
          method: 'POST',
          body: addressForm,
        })
        addressId = response.address.id
        setAddresses((current) => [...current, response.address])
        setSelectedAddressId(addressId)
        setIsNewAddress(false)
      }
      if (!addressId) throw new Error('Choose or add a shipping address.')

      const order = await apiRequest('/api/orders/create', {
        method: 'POST',
        body: { addressId },
      })
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'Plantora',
        description: 'Indoor ornamental plants',
        order_id: order.razorpayOrderId,
        theme: { color: '#1B2A22' },
        handler: verifyPayment,
        modal: {
          ondismiss: () => setError('Payment was not completed. Your cart is still saved.'),
        },
      })
      checkout.on('payment.failed', (event) => {
        setError(event.error?.description || 'Payment was not completed. Please try again.')
      })
      checkout.open()
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : 'Unable to start checkout.')
    } finally {
      setIsCreatingOrder(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F3EFE6] px-5 pt-36 pb-20 text-[#1B2A22] sm:px-8 md:px-10">
      <div className="mx-auto max-w-[1280px]">
        <p className="font-sans text-[10px] font-medium tracking-[0.18em] text-[#1B2A22]/55">
          PLANTORA · CHECKOUT
        </p>
        <h1 className="mt-4 font-display text-5xl font-medium sm:text-6xl">A considered arrival.</h1>

        {(error || cartError) && (
          <p aria-live="polite" className="mt-5 font-sans text-xs leading-5 text-[#8A3D32]">
            {error || cartError}
          </p>
        )}

        {isAuthLoading || isCartLoading ? (
          <p className="mt-10 font-display text-2xl">Preparing your order…</p>
        ) : items.length === 0 ? (
          <div className="mt-10 border-t border-[#1B2A22]/15 pt-6">
            <p className="font-sans text-sm text-[#1B2A22]/70">Your cart is empty.</p>
            <Link className="mt-5 inline-block font-sans text-xs underline underline-offset-4" to="/catalog">
              Explore plants
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-12 border-t border-[#1B2A22]/15 pt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(340px,0.9fr)] lg:gap-20">
            <section>
              <h2 className="font-display text-3xl">Shipping address</h2>
              {!user ? (
                <div className="mt-5 rounded-xl border border-[#1B2A22]/15 bg-white/20 p-5">
                  <p className="font-sans text-sm leading-6">
                    Sign in to choose a saved address and continue to secure payment.
                  </p>
                  <Link
                    className="mt-5 inline-flex rounded-full bg-[#1B2A22] px-6 py-3 font-sans text-[10px] font-semibold tracking-[0.14em] text-[#F3EFE6]"
                    state={{ from: '/checkout' }}
                    to="/login"
                  >
                    SIGN IN TO CONTINUE
                  </Link>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {addresses.map((address) => (
                    <label
                      className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${
                        !isNewAddress && selectedAddressId === address.id
                          ? 'border-[#1B2A22]/60 bg-white/30'
                          : 'border-[#1B2A22]/15'
                      }`}
                      key={address.id}
                    >
                      <input
                        checked={!isNewAddress && selectedAddressId === address.id}
                        className="mt-1 accent-[#1B2A22]"
                        name="shipping-address"
                        onChange={() => {
                          setSelectedAddressId(address.id)
                          setIsNewAddress(false)
                        }}
                        type="radio"
                      />
                      <span className="font-sans text-xs leading-5">
                        <span className="font-medium">{address.fullName}</span>
                        {address.isDefault && <span className="ml-2 text-[9px] tracking-wide">DEFAULT</span>}
                        <br />
                        {address.line1}, {address.city}, {address.state} {address.pincode}
                        <br />
                        {address.phone}
                      </span>
                    </label>
                  ))}

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#1B2A22]/15 p-4 font-sans text-xs">
                    <input
                      checked={isNewAddress}
                      className="accent-[#1B2A22]"
                      name="shipping-address"
                      onChange={() => setIsNewAddress(true)}
                      type="radio"
                    />
                    Add a new shipping address
                  </label>

                  {isNewAddress && (
                    <div className="grid gap-3 rounded-xl border border-[#1B2A22]/15 p-4 sm:grid-cols-2">
                      {addressFields.map(([field, label, autoComplete]) => (
                        <label className="font-sans text-xs" htmlFor={`checkout-${field}`} key={field}>
                          {label}
                          <input
                            autoComplete={autoComplete}
                            className="mt-2 h-11 w-full rounded-lg border border-[#1B2A22]/20 bg-white/25 px-3 outline-none focus:border-[#1B2A22]/60"
                            id={`checkout-${field}`}
                            onChange={(inputEvent) =>
                              setAddressForm((current) => ({
                                ...current,
                                [field]: inputEvent.target.value,
                              }))
                            }
                            required
                            value={addressForm[field]}
                          />
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="h-fit rounded-2xl border border-[#1B2A22]/15 bg-white/20 p-5 sm:p-7">
              <h2 className="font-display text-3xl">Order summary</h2>
              <div className="mt-5 divide-y divide-[#1B2A22]/10 border-y border-[#1B2A22]/10">
                {items.map((item) => (
                  <div className="flex justify-between gap-5 py-4" key={item.id}>
                    <div>
                      <p className="font-display text-xl">{item.product.name}</p>
                      <p className="mt-1 font-sans text-[11px] leading-5 text-[#1B2A22]/60">
                        {item.size.label} · {item.potColor.name} · Qty {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 font-sans text-xs">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="space-y-3 py-5 font-sans text-xs">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>Complimentary</span>
                </div>
                <div className="flex justify-between border-t border-[#1B2A22]/15 pt-4 text-sm font-medium">
                  <span>Total · INR</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
              </div>

              {pendingPayment ? (
                <button
                  className="w-full rounded-full bg-[#1B2A22] px-6 py-4 font-sans text-[10px] font-semibold tracking-[0.15em] text-[#F3EFE6] disabled:opacity-50"
                  disabled={isVerifyingPayment}
                  onClick={() => verifyPayment(pendingPayment)}
                  type="button"
                >
                  {isVerifyingPayment ? 'CONFIRMING PAYMENT' : 'RETRY PAYMENT CONFIRMATION'}
                </button>
              ) : (
                <button
                  className="w-full rounded-full bg-[#1B2A22] px-6 py-4 font-sans text-[10px] font-semibold tracking-[0.15em] text-[#F3EFE6] transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45"
                  disabled={!user || !isRazorpayReady || isCreatingOrder || isVerifyingPayment}
                  onClick={beginPayment}
                  type="button"
                >
                  {isCreatingOrder
                    ? 'PREPARING SECURE CHECKOUT'
                    : isRazorpayReady
                      ? 'PAY WITH RAZORPAY'
                      : 'LOADING SECURE CHECKOUT'}
                </button>
              )}
              <p className="mt-3 text-center font-sans text-[10px] text-[#1B2A22]/55">
                Secure payment in Indian Rupees.
              </p>
            </section>
          </div>
        )}
      </div>
    </main>
  )
}

export default Checkout
