import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Moon, Sun, UserRound } from 'lucide-react'
import { useAuth, useCart, useTheme } from '../context/hooks.js'

const links = [
  { label: 'Catalog', to: '/catalog' },
  { label: 'About', to: '/about' },
]

function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { itemCount, openCart } = useCart()
  const { theme, toggleTheme } = useTheme()
  const [isNavbarScrolled, setIsNavbarScrolled] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [userMenuError, setUserMenuError] = useState('')

  useEffect(() => {
    const updateScrollState = () => {
      const scrollPosition = window.scrollY
      setIsNavbarScrolled((current) => {
        const scrolled = scrollPosition >= 20
        return current === scrolled ? current : scrolled
      })
    }

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)

    return () => {
      window.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [pathname])

  const useDarkText = pathname !== '/' || isNavbarScrolled
  const scrollHomeToTop = () => {
    if (pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const signOut = async () => {
    setUserMenuError('')
    try {
      await logout()
      setIsUserMenuOpen(false)
      navigate('/')
    } catch (error) {
      setUserMenuError(error instanceof Error ? error.message : 'Unable to sign out.')
    }
  }

  return (
    <nav
      aria-label="Main navigation"
      className={`fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b px-4 pt-4 pb-3 transition-all duration-300 sm:px-6 md:px-10 ${
        isNavbarScrolled ? 'backdrop-blur-md border-black/5 dark:border-white/10' : 'border-transparent'
      } ${
        useDarkText ? 'text-[var(--ink-color)]' : 'text-[#F3EFE6]'
      }`}
      style={{
        backgroundColor: isNavbarScrolled
          ? theme === 'dark'
            ? 'rgba(20, 27, 22, 0.8)'
            : 'rgba(243, 239, 230, 0.8)'
          : 'transparent',
        borderColor: isNavbarScrolled
          ? theme === 'dark'
            ? 'rgba(255, 255, 255, 0.1)'
            : 'rgba(0, 0, 0, 0.05)'
          : 'transparent',
      }}
    >
      <Link
        className="w-fit whitespace-nowrap font-display text-xl font-medium tracking-[0.14em] transition-opacity duration-300 hover:opacity-70 sm:text-2xl md:text-3xl"
        onClick={scrollHomeToTop}
        to="/"
      >
        PLANTORA
      </Link>

      <div className="flex items-center gap-2 sm:gap-4 md:gap-8">
        {links.map(({ label, to }) => (
          <Link
            className="whitespace-nowrap font-sans text-[11px] font-normal tracking-wide transition-opacity duration-300 hover:opacity-70 sm:text-xs md:text-sm"
            key={label}
            to={to}
          >
            {label}
          </Link>
        ))}
        <button
          aria-label={`Open cart${itemCount ? `, ${itemCount} items` : ''}`}
          className="relative whitespace-nowrap font-sans text-[11px] font-normal tracking-wide transition-opacity duration-300 hover:opacity-70 sm:text-xs md:text-sm"
          onClick={openCart}
          type="button"
        >
          Cart
          {itemCount > 0 && (
            <span
              className="theme-badge absolute -right-3 -top-2 inline-flex min-w-4 items-center justify-center rounded-full px-1 py-0.5 font-sans text-[8px] leading-none"
            >
              {itemCount}
            </span>
          )}
        </button>
        <div className="relative">
          {user ? (
            <>
              <button
                aria-expanded={isUserMenuOpen}
                aria-label="Open account menu"
                className="inline-flex size-8 shrink-0 items-center justify-center transition-opacity duration-300 hover:opacity-70 sm:size-10"
                onClick={() => {
                  setUserMenuError('')
                  setIsUserMenuOpen((open) => !open)
                }}
                type="button"
              >
                <UserRound aria-hidden="true" size={19} strokeWidth={1.6} />
              </button>
              {isUserMenuOpen && (
                <div className="absolute top-full right-0 mt-2 w-60 rounded-xl border border-[#1B2A22]/12 bg-[#F3EFE6] p-4 text-[#1B2A22] shadow-lg">
                  <p className="truncate font-sans text-xs font-medium">{user.name}</p>
                  <p className="mt-1 truncate font-sans text-[10px] text-[#1B2A22]/55">{user.email}</p>
                  {user.preview && (
                    <p className="mt-2 font-sans text-[9px] uppercase tracking-wide text-[#1B2A22]/45">
                      Preview {user.role} account
                    </p>
                  )}
                  <div className="mt-3 border-t border-[#1B2A22]/12 pt-2">
                    <Link
                      className="block py-2 font-sans text-xs transition-opacity hover:opacity-60"
                      onClick={() => setIsUserMenuOpen(false)}
                      to="/account"
                    >
                      My Account
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        className="block py-2 font-sans text-xs transition-opacity hover:opacity-60"
                        onClick={() => setIsUserMenuOpen(false)}
                        to="/admin"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      className="block py-2 font-sans text-xs transition-opacity hover:opacity-60"
                      onClick={signOut}
                      type="button"
                    >
                      Sign Out
                    </button>
                    {userMenuError && (
                      <p aria-live="polite" className="mt-1 font-sans text-[10px] text-[#8A3D32]">
                        {userMenuError}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <button
              aria-label="Sign in"
              className="inline-flex size-8 shrink-0 items-center justify-center transition-opacity duration-300 hover:opacity-70 sm:size-10"
              onClick={() => navigate('/login')}
              type="button"
            >
              <UserRound aria-hidden="true" size={19} strokeWidth={1.6} />
            </button>
          )}
        </div>
        <button
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          aria-pressed={theme === 'dark'}
          className="inline-flex size-8 shrink-0 items-center justify-center transition-opacity duration-300 hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:size-10"
          onClick={toggleTheme}
          type="button"
        >
          {theme === 'light' ? (
            <Moon aria-hidden="true" size={19} strokeWidth={1.7} />
          ) : (
            <Sun aria-hidden="true" size={19} strokeWidth={1.7} />
          )}
        </button>
      </div>
    </nav>
  )
}

export default Navbar
