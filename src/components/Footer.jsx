import { useState } from 'react'
import { Link } from 'react-router-dom'
import { products } from '../data/products.js'
import { apiRequest } from '../lib/api.js'

const supportItems = [
  { label: 'Shipping & Returns', message: 'Shipping and returns details are coming soon.' },
  { label: 'Plant Care', message: 'Plant care guidance is coming soon.' },
  { label: 'Contact Us', message: 'Our contact details will be available soon.' },
]

function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [newsletterError, setNewsletterError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [footerNote, setFooterNote] = useState('')

  const subscribe = async (event) => {
    event.preventDefault()
    setNewsletterError('')
    setIsSubmitting(true)
    try {
      await apiRequest('/api/newsletter', { method: 'POST', body: { email } })
      setSubscribed(true)
      setEmail('')
    } catch (error) {
      setNewsletterError(error instanceof Error ? error.message : 'Unable to subscribe right now.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <footer className="border-t border-[#1B2A22]/15 bg-[#F3EFE6] px-5 pt-12 pb-6 text-[#1B2A22] sm:px-8 md:px-10 md:pt-16">
      <div className="mx-auto max-w-[1480px]">
        <div className="grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          <div>
            <Link
              className="font-display text-2xl font-medium tracking-[0.14em] transition-opacity hover:opacity-70"
              to="/"
            >
              PLANTORA
            </Link>
            <p className="mt-4 max-w-xs font-sans text-xs leading-6 text-[#1B2A22]/65">
              Thoughtfully grown greenery for quieter, more considered spaces.
            </p>
          </div>

          <div>
            <h2 className="font-sans text-[10px] font-semibold tracking-[0.16em]">SHOP</h2>
            <ul className="mt-4 space-y-3 font-sans text-xs text-[#1B2A22]/75">
              <li>
                <Link className="transition-opacity hover:opacity-60" to="/catalog">Catalog</Link>
              </li>
              {products.map((plant) => (
                <li key={plant.id}>
                  <Link className="transition-opacity hover:opacity-60" to={`/product/${plant.slug}`}>
                    {plant.name}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  className="transition-opacity hover:opacity-60"
                  onClick={() => setFooterNote('Our size guide is coming soon.')}
                  type="button"
                >
                  Size Guide
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-sans text-[10px] font-semibold tracking-[0.16em]">SUPPORT</h2>
            <ul className="mt-4 space-y-3 font-sans text-xs text-[#1B2A22]/75">
              {supportItems.map((item) => (
                <li key={item.label}>
                  <button
                    className="text-left transition-opacity hover:opacity-60"
                    onClick={() => setFooterNote(item.message)}
                    type="button"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-sans text-[10px] font-semibold tracking-[0.16em]">A NOTE FROM PLANTORA</h2>
            <p className="mt-4 max-w-sm font-sans text-xs leading-6 text-[#1B2A22]/65">
              Occasional notes on slower living, thoughtful plant care, and new arrivals.
            </p>
            <form className="mt-4 flex border-b border-[#1B2A22]/40" onSubmit={subscribe}>
              <label className="sr-only" htmlFor="newsletter-email">Email address</label>
              <input
                className="min-w-0 flex-1 bg-transparent py-3 font-sans text-xs outline-none placeholder:text-[#1B2A22]/45"
                id="newsletter-email"
                onChange={(event) => {
                  setEmail(event.target.value)
                  setSubscribed(false)
                  setNewsletterError('')
                }}
                placeholder="Your email address"
                required
                type="email"
                value={email}
              />
              <button
                className="shrink-0 py-3 pl-3 font-sans text-[10px] font-semibold tracking-[0.14em] transition-opacity hover:opacity-60"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? 'SENDING' : 'SUBSCRIBE'}
              </button>
            </form>
            {subscribed && (
              <p aria-live="polite" className="mt-3 font-sans text-xs text-[#1B2A22]/70">
                Thank you — you&apos;re on the list.
              </p>
            )}
            {newsletterError && (
              <p aria-live="polite" className="mt-3 font-sans text-xs text-[#8A3D32]">
                {newsletterError}
              </p>
            )}
          </div>
        </div>

        {footerNote && (
          <p aria-live="polite" className="border-t border-[#1B2A22]/10 py-4 font-sans text-xs text-[#1B2A22]/65">
            {footerNote}
          </p>
        )}

        <div className="flex flex-col gap-4 border-t border-[#1B2A22]/15 pt-5 font-sans text-[10px] tracking-wide text-[#1B2A22]/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Plantora</p>
          <div className="flex items-center gap-5">
            <a className="transition-opacity hover:opacity-60" href="https://www.instagram.com/" rel="noreferrer" target="_blank">
              Instagram
            </a>
            <a className="transition-opacity hover:opacity-60" href="https://www.pinterest.com/" rel="noreferrer" target="_blank">
              Pinterest
            </a>
          </div>
          <div className="flex items-center gap-5">
            <Link className="transition-opacity hover:opacity-60" to="/about">About</Link>
            <a className="transition-opacity hover:opacity-60" href="#privacy">Privacy</a>
            <a className="transition-opacity hover:opacity-60" href="#terms">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
