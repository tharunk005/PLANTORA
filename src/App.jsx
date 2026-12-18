import { lazy, Suspense, useEffect, useRef } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import CartDrawer from './components/CartDrawer.jsx'
import Footer from './components/Footer.jsx'
import Hero from './components/Hero.jsx'
import Navbar from './components/Navbar.jsx'
import ProductShowcase from './components/ProductsSlider.jsx'
import { featuredPlants } from './data/featuredPlants.js'
import { AuthProvider } from './context/AuthContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { useAuth } from './context/hooks.js'
import About from './pages/About.jsx'
import Account from './pages/Account.jsx'
import Catalog from './pages/Catalog.jsx'
import Login from './pages/Login.jsx'
import ProductDetail from './pages/ProductDetail.jsx'

const Admin = lazy(() => import('./pages/Admin.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const DesignSystem = lazy(() => import('./pages/DesignSystem.jsx'))

function HomePage() {
  const transitionRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: transitionRef,
    offset: ['start start', 'end end'],
  })

  const scrollHeroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.94])
  const scrollHeroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0.82])
  const scrollOverlayOpacity = useTransform(scrollYProgress, [0, 0.2], [0, 0.45])
  const heroScale = reduceMotion ? 1 : scrollHeroScale
  const heroOpacity = reduceMotion ? 1 : scrollHeroOpacity
  const overlayOpacity = reduceMotion ? 0 : scrollOverlayOpacity

  return (
    <main className="relative flex-1 font-sans">
      <section ref={transitionRef} className="relative h-[500vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <motion.div
            className="absolute inset-0 z-0"
            style={{ scale: heroScale, opacity: heroOpacity }}
          >
            <Hero />
            <motion.div
              aria-hidden="true"
              className="hero-transition-shade pointer-events-none absolute inset-0 z-[3] bg-[#1B2A22]"
              style={{ opacity: overlayOpacity }}
            />
          </motion.div>

          {featuredPlants.map((plant, stageIndex) => (
            <ProductShowcase
              key={plant.name}
              plant={plant}
              revealProgress={scrollYProgress}
              stageIndex={stageIndex}
            />
          ))}
        </div>
      </section>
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
    return <main className="theme-page flex-1 px-5 pt-36">Checking your account…</main>
  }
  return user ? children : <Navigate replace to="/login" />
}

function RequireAdmin({ children }) {
  const { user, isLoading } = useAuth()
  if (isLoading) {
    return <main className="theme-page flex-1 px-5 pt-36">Checking your account…</main>
  }
  if (!user) return <Navigate replace to="/login" />
  return user.role === 'admin' ? children : <Navigate replace to="/account" />
}

function AppRoutes() {
  const { pathname } = useLocation()
  const isDesignSystem = pathname === '/design-system'

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      {!isDesignSystem && <Navbar />}
      <Suspense fallback={<main className="theme-page flex-1 px-5 pt-36">Loading page…</main>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<About />} />
          <Route path="/design-system" element={<DesignSystem />} />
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
      {!isDesignSystem && <CartDrawer />}
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
