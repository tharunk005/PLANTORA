import { useEffect } from 'react'
import { Minus, Plus, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/hooks.js'

function formatPrice(price) {
  return `₹${price.toLocaleString('en-IN')}`
}

function CartDrawer() {
  const {
    items,
    subtotal,
    isCartOpen,
    isCartLoading,
    cartError,
    closeCart,
    removeFromCart,
    updateQuantity,
  } = useCart()

  const runCartAction = (action) => {
    action().catch(() => undefined)
  }

  useEffect(() => {
    if (!isCartOpen) return undefined

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') closeCart()
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isCartOpen, closeCart])

  if (!isCartOpen) return null

  return (
    <div className="fixed inset-0 z-50">
      <button
        aria-label="Close cart"
        className="cart-backdrop absolute inset-0 cursor-default bg-[#1B2A22]/35"
        onClick={closeCart}
        type="button"
      />
      <aside
        aria-label="Shopping cart"
        aria-modal="true"
        className="absolute inset-y-0 right-0 flex w-full max-w-[500px] flex-col bg-[#F3EFE6] px-5 pt-6 pb-5 text-[#1B2A22] shadow-2xl sm:px-7"
        role="dialog"
      >
        <div className="flex items-center justify-between border-b border-[#1B2A22]/15 pb-5">
          <div>
            <h2 className="font-display text-3xl font-medium">Your Cart</h2>
            <p className="mt-1 font-sans text-xs text-[#1B2A22]/60">
              {items.reduce((count, item) => count + item.quantity, 0)} items
            </p>
          </div>
          <button
            aria-label="Close cart"
            className="inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-[#1B2A22]/5"
            onClick={closeCart}
            type="button"
          >
            <X aria-hidden="true" size={19} strokeWidth={1.5} />
          </button>
        </div>

        {cartError && (
          <p aria-live="polite" className="mt-4 rounded-lg bg-[#8A3D32]/[0.07] p-3 font-sans text-xs text-[#8A3D32]">
            {cartError}
          </p>
        )}

        {isCartLoading ? (
          <div className="flex flex-1 items-center justify-center font-display text-2xl">Loading your cart…</div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="font-display text-3xl">Your cart is quiet for now.</p>
            <p className="mt-3 max-w-xs font-sans text-sm leading-6 text-[#1B2A22]/65">
              Find a little greenery to bring calm indoors.
            </p>
            <Link
              className="mt-6 rounded-full border border-[#1B2A22]/35 px-6 py-3 font-sans text-[10px] font-semibold tracking-[0.15em] transition-colors hover:bg-[#1B2A22] hover:text-[#F3EFE6]"
              onClick={closeCart}
              to="/catalog"
            >
              EXPLORE PLANTS
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto py-5">
              {items.map((item) => (
                <article className="flex gap-4" key={item.id}>
                  <Link
                    aria-label={`View ${item.product.name}`}
                    className="h-28 w-24 shrink-0 overflow-hidden rounded-xl"
                    onClick={closeCart}
                    style={{ backgroundColor: '#EDE8DF' }}
                    to={`/product/${item.product.slug}`}
                  >
                    <img
                      alt={item.product.name}
                      className="h-full w-full object-contain p-2"
                      src={item.product.image}
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-2xl leading-none">{item.product.name}</h3>
                        <p className="mt-2 font-sans text-[11px] text-[#1B2A22]/65">
                          {item.size.label} · {item.potColor.name}
                        </p>
                      </div>
                      <p className="shrink-0 font-sans text-sm">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex h-8 items-center rounded-full border border-[#1B2A22]/20 px-1">
                        <button
                          aria-label={`Decrease ${item.product.name} quantity`}
                          className="inline-flex size-7 items-center justify-center disabled:opacity-30"
                          disabled={item.quantity <= 1}
                          onClick={() => runCartAction(() => updateQuantity(item.id, item.quantity - 1))}
                          type="button"
                        >
                          <Minus aria-hidden="true" size={12} />
                        </button>
                        <span className="min-w-6 text-center font-sans text-xs">{item.quantity}</span>
                        <button
                          aria-label={`Increase ${item.product.name} quantity`}
                          className="inline-flex size-7 items-center justify-center"
                          onClick={() => runCartAction(() => updateQuantity(item.id, item.quantity + 1))}
                          type="button"
                        >
                          <Plus aria-hidden="true" size={12} />
                        </button>
                      </div>
                      <button
                        aria-label={`Remove ${item.product.name} from cart`}
                        className="inline-flex size-8 items-center justify-center text-[#1B2A22]/55 transition-colors hover:text-[#1B2A22]"
                        onClick={() => runCartAction(() => removeFromCart(item.id))}
                        type="button"
                      >
                        <Trash2 aria-hidden="true" size={15} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="border-t border-[#1B2A22]/15 pt-5">
              <div className="flex items-center justify-between font-sans text-sm">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-2 font-sans text-[10px] leading-5 text-[#1B2A22]/55">
                Shipping and taxes are calculated at checkout.
              </p>
              <Link
                className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-[#1B2A22] px-5 font-sans text-[10px] font-semibold tracking-[0.16em] text-[#F3EFE6] transition-opacity hover:opacity-90"
                onClick={closeCart}
                to="/checkout"
              >
                PROCEED TO CHECKOUT
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

export default CartDrawer
