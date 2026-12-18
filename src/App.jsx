import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import CartDrawer from './components/CartDrawer.jsx'
import Footer from './components/Footer.jsx'
import Hero from './components/Hero.jsx'
import Navbar from './components/Navbar.jsx'
import ProductsSlider from './components/ProductsSlider.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { useAuth } from './context/hooks.js'
import Account from './pages/Account.jsx'
import Catalog from './pages/Catalog.jsx'
import Login from './pages/Login.jsx'
import ProductDetail from './pages/ProductDetail.jsx'

const Admin = lazy(() => import('./pages/Admin.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))

function HomePage() {
  const transitionRef = useRef(null)
  const [productsActive, setProductsActive] = useState(false)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: transitionRef,
    offset: ['start start', 'end end'],
  })

  useEffect(() => {
    const updateProductsActive = (progress) => {
      const active = progress >= 2 / 3
      setProductsActive((current) => (current === active ? current : active))
    }

    updateProductsActive(scrollYProgress.get())
    return scrollYProgress.on('change', updateProductsActive)
  }, [scrollYProgress])

  const scrollHeroScale = useTransform(scrollYProgress, [0, 1], [1, 0.94])
  const scrollHeroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.82])
  const scrollOverlayOpacity = useTransform(scrollYProgress, [0, 1], [0, 0.45])
  const scrollProductsScale = useTransform(scrollYProgress, [0, 1], [0.92, 1])
  const scrollProductsOpacity = useTransform(scrollYProgress, [0, 1], [0, 1])
  const scrollProductsClipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ['inset(12% 16% 12% 16% round 28px)', 'inset(0% 0% 0% 0% round 0px)'],
  )
  const heroScale = reduceMotion ? 1 : scrollHeroScale
  const heroOpacity = reduceMotion ? (productsActive ? 0 : 1) : scrollHeroOpacity
  const overlayOpacity = reduceMotion ? 0 : scrollOverlayOpacity
  const productsScale = reduceMotion ? 1 : scrollProductsScale
  const productsOpacity = reduceMotion ? (productsActive ? 1 : 0) : scrollProductsOpacity
  const productsClipPath = reduceMotion ? 'inset(0% 0% 0% 0% round 0px)' : scrollProductsClipPath

  return (
    <main className="relative min-h-screen font-sans">
      <section ref={transitionRef} className="relative h-[220vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <motion.div
            className="absolute inset-0 z-0"
            style={{ scale: heroScale, opacity: heroOpacity }}
          >
            <Hero />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[3] bg-[#1B2A22]"
              style={{ opacity: overlayOpacity }}
            />
          </motion.div>

          <motion.div
            className="absolute inset-0 z-10 h-full w-full"
            style={{
              clipPath: productsClipPath,
              opacity: productsOpacity,
              scale: productsScale,
            }}
          >
            <ProductsSlider isActive={productsActive} reduceMotion={reduceMotion} />
          </motion.div>
        </div>
        <div
          id="products"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 h-px w-px"
          style={{ top: 'calc(100% - 100vh)' }}
        />
      </section>

      <section id="shop" className="min-h-screen bg-[#F3EFE6]" />
    </main>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname])

  return null
}

function RequireUser({ children }) {
  const { user, isLoading } = useAuth()
  if (isLoading) {
    return <main className="min-h-[65vh] bg-[#F3EFE6] px-5 pt-36 text-[#1B2A22]">Checking your account…</main>
  }
  return user ? children : <Navigate replace to="/login" />
}

function RequireAdmin({ children }) {
  const { user, isLoading } = useAuth()
  if (isLoading) {
    return <main className="min-h-[65vh] bg-[#F3EFE6] px-5 pt-36 text-[#1B2A22]">Checking your account…</main>
  }
  if (!user) return <Navigate replace to="/login" />
  return user.role === 'admin' ? children : <Navigate replace to="/account" />
}

function AppRoutes() {
  const { pathname } = useLocation()

  return (
    <>
      <ScrollToTop />
      <Navbar />
      <Suspense fallback={<main className="min-h-[65vh] bg-[#F3EFE6] px-5 pt-36 text-[#1B2A22]">Loading page…</main>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/product/:slug" element={<ProductDetail key={pathname} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/account" element={<RequireUser><Account /></RequireUser>} />
          <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Footer />
      <CartDrawer />
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
