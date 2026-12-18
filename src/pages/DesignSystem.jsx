import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Check, Leaf, Moon, RotateCw, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import Footer from '../components/Footer.jsx'
import { useTheme } from '../context/hooks.js'
import { products } from '../data/products.js'

const brandTokens = [
  { name: 'Plantora cream', hex: '#F3EFE6', token: '--page', usage: 'Primary light canvas' },
  { name: 'Forest charcoal', hex: '#1B2A22', token: '--ink', usage: 'Headlines and core text' },
  { name: 'Night page', hex: '#141B16', token: '--dark-page', usage: 'Dark theme canvas' },
  { name: 'Night surface', hex: '#202A23', token: '--dark-surface', usage: 'Dark theme cards' },
  { name: 'Muted sage', hex: '#667269', token: '--muted', usage: 'Secondary light text' },
  { name: 'Soft botanical', hex: '#BDC8BE', token: '--dark-muted', usage: 'Secondary dark text' },
]

const plantBackdrops = [
  { name: 'Terracotta sand', hex: '#D8C7B6' },
  { name: 'Dusty rose', hex: '#DFC8C4' },
  { name: 'Botanical sage', hex: '#B8C8B8' },
  { name: 'Lavender mist', hex: '#CFCAD8' },
]

const categories = ['All', 'Indoor', 'Low Light', 'Ceramic Pots']

const leafHidden = 'inset(48% 48% 48% 48% round 50% 0 50% 0)'
const leafVisible = 'inset(0% 0% 0% 0% round 38% 0 38% 0)'
const cardClasses = 'border border-black/5 dark:border-white/10 bg-[var(--surface-color)]'
const cardStyle = {
  padding: '28px',
  borderRadius: '20px',
  backgroundColor: 'var(--surface-color)',
  border: '1px solid var(--card-border-color)',
}
const responsiveGridRules = `
  @media (max-width: 767.98px) {
    .plantora-design-system-grid {
      grid-template-columns: minmax(0, 1fr) !important;
    }
  }
`

function SectionHeading({ index, title, description, id }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between" style={{ marginBottom: '32px' }}>
      <div>
        <p className="mb-2 font-sans text-[10px] font-semibold tracking-[0.18em] text-[var(--muted-color)]">
          {index}
        </p>
        <h2 className="font-display text-3xl font-medium leading-tight tracking-[-0.025em] sm:text-4xl" id={id}>
          {title}
        </h2>
      </div>
      {description && (
        <p className="max-w-md font-sans text-sm leading-6 text-[var(--muted-color)]">
          {description}
        </p>
      )}
    </div>
  )
}

function ColorTokenCard({ color }) {
  return (
    <article className={cardClasses} style={cardStyle}>
      <div
        aria-label={`${color.name}, ${color.hex}`}
        className="mb-5 rounded-xl border border-black/10 dark:border-white/15"
        role="img"
        style={{ backgroundColor: color.hex, height: '96px', width: '100%' }}
      />
      <div>
        <h3 className="font-display text-xl font-medium leading-tight">{color.name}</h3>
        <p className="mt-1 font-mono text-xs tracking-wide text-[var(--muted-color)]">{color.hex}</p>
        {color.usage && (
          <p className="mt-2 min-h-5 font-sans text-xs leading-5 text-[var(--muted-color)]">{color.usage}</p>
        )}
        {color.token && (
          <span className="mt-3 inline-flex rounded-full border border-[var(--line-color)] px-2.5 py-1 font-mono text-[10px] text-[var(--ink-color)]">
            {color.token}
          </span>
        )}
      </div>
    </article>
  )
}

function ReplayButton({ onClick }) {
  return (
    <button
      className="inline-flex items-center gap-2 rounded-full border border-[var(--line-color)] px-3 py-2 font-sans text-xs font-medium text-[var(--ink-color)] transition-colors hover:bg-[var(--page-color)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#667269]"
      onClick={onClick}
      type="button"
    >
      <RotateCw aria-hidden="true" size={13} />
      Replay
    </button>
  )
}

function MotionShowcase({ reduceMotion }) {
  const [leafReplay, setLeafReplay] = useState(0)
  const [staggerReplay, setStaggerReplay] = useState(0)
  const featuredProduct = products[0]
  const chips = ['PLANTORA', 'GROW SLOW', 'BOTANICAL LIVING']
  const staggerVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: reduceMotion ? 0 : 0.13 },
    },
  }
  const chipVariants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 10 },
    visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.35 } },
  }

  return (
    <div
      className="plantora-design-system-grid grid"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '28px' }}
    >
      <article className={cardClasses} style={cardStyle}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-sans text-[10px] font-semibold tracking-[0.14em] text-[var(--muted-color)]">01 · ENTRANCE</p>
            <h3 className="mt-2 font-display text-2xl font-medium">Leaf mask / reveal entrance</h3>
          </div>
          <ReplayButton onClick={() => setLeafReplay((value) => value + 1)} />
        </div>
        <div className="relative mt-5 flex h-44 items-center justify-center overflow-hidden rounded-xl bg-[#B8C8B8]">
          <Leaf aria-hidden="true" className="absolute text-[#1B2A22]/20" size={74} strokeWidth={1} />
          <motion.div
            animate={{ clipPath: leafVisible, opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center"
            initial={{ clipPath: leafHidden, opacity: 0.5 }}
            key={leafReplay}
            style={{ backgroundColor: featuredProduct.backdrop }}
            transition={{ duration: reduceMotion ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <img
              alt=""
              className="h-full w-full object-contain p-5"
              src={featuredProduct.image}
            />
          </motion.div>
        </div>
        <p className="mt-4 font-sans text-xs leading-5 text-[var(--muted-color)]">
          A soft botanical mask brings the product into view.
        </p>
      </article>

      <article className={cardClasses} style={cardStyle}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-sans text-[10px] font-semibold tracking-[0.14em] text-[var(--muted-color)]">02 · STAGGER</p>
            <h3 className="mt-2 font-display text-2xl font-medium">Staggered reveal</h3>
          </div>
          <ReplayButton onClick={() => setStaggerReplay((value) => value + 1)} />
        </div>
        <div className="mt-5 flex h-44 flex-col items-center justify-center gap-3 rounded-xl bg-[var(--page-color)] px-4">
          <motion.div
            animate="visible"
            className="flex flex-wrap justify-center gap-2"
            initial="hidden"
            key={staggerReplay}
            variants={staggerVariants}
          >
            {chips.map((chip, index) => (
              <motion.span
                className={`rounded-full border border-[var(--line-color)] px-3 py-2 font-sans text-[9px] font-semibold tracking-[0.12em] ${index === 0 ? 'theme-badge border-transparent' : ''}`}
                key={chip}
                variants={chipVariants}
              >
                {chip}
              </motion.span>
            ))}
          </motion.div>
          <motion.p
            animate={{ opacity: [0, 1], y: reduceMotion ? 0 : [6, 0] }}
            className="font-display text-2xl text-[var(--muted-color)]"
            key={`wordmark-${staggerReplay}`}
            transition={{ delay: reduceMotion ? 0 : 0.35, duration: reduceMotion ? 0 : 0.4 }}
          >
            PLANTORA
          </motion.p>
        </div>
        <p className="mt-4 font-sans text-xs leading-5 text-[var(--muted-color)]">
          Small details arrive in sequence, never all at once.
        </p>
      </article>

      <article
        className={`${cardClasses} transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(27,42,34,0.12)]`}
        style={cardStyle}
      >
        <p className="font-sans text-[10px] font-semibold tracking-[0.14em] text-[var(--muted-color)]">03 · TACTILE</p>
        <h3 className="mt-2 font-display text-2xl font-medium">Card elevation &amp; tactile press</h3>
        <motion.div
          className="mt-5 flex h-44 flex-col items-center justify-center rounded-xl border border-[var(--line-color)] bg-[var(--page-color)] p-5 text-center"
          whileHover={reduceMotion ? undefined : { y: -5 }}
          transition={{ duration: reduceMotion ? 0 : 0.22, ease: 'easeOut' }}
        >
          <span className="font-sans text-[9px] font-semibold tracking-[0.16em] text-[var(--muted-color)]">A QUIETER WAY TO GROW</span>
          <p className="mt-2 font-display text-2xl">Room to flourish.</p>
          <button
            className="theme-badge mt-4 rounded-full px-5 py-2.5 font-sans text-[10px] font-semibold tracking-[0.13em] transition-transform active:scale-95"
            type="button"
          >
            EXPLORE PLANTS
          </button>
        </motion.div>
        <p className="mt-4 font-sans text-xs leading-5 text-[var(--muted-color)]">
          Hover to lift the card; press the action for a tactile response.
        </p>
      </article>
    </div>
  )
}

function ComponentsShowcase() {
  const [activeCategory, setActiveCategory] = useState('All')
  const statuses = [
    { label: 'In Stock', className: 'bg-[#B8C8B8] text-[#1B2A22]' },
    { label: 'Low Stock', className: 'bg-[#D8C7B6] text-[#1B2A22]' },
    { label: 'Delivered', className: 'bg-[#B8C8B8] text-[#1B2A22]' },
    { label: 'Pending', className: 'bg-[#DFC8C4] text-[#1B2A22]' },
  ]

  return (
    <div
      className="plantora-design-system-grid grid"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '28px' }}
    >
      <article className={cardClasses} style={cardStyle}>
        <div>
          <p className="font-sans text-[10px] font-semibold tracking-[0.15em] text-[var(--muted-color)]">A SMALL UI TOOLKIT</p>
          <h3 className="mt-2 font-display text-2xl font-medium">Buttons &amp; patterns</h3>
        </div>

        <div className="mt-6">
          <p className="mb-3 font-sans text-xs font-medium text-[var(--muted-color)]">Buttons &amp; CTAs</p>
          <div className="flex flex-wrap gap-2">
            <button className="theme-badge rounded-full px-4 py-2.5 font-sans text-[10px] font-semibold tracking-[0.1em] transition-transform active:scale-95" type="button">PRIMARY</button>
            <button className="rounded-full border border-[var(--line-color)] px-4 py-2.5 font-sans text-[10px] font-semibold tracking-[0.1em] transition-colors hover:bg-[var(--ink-color)] hover:text-[var(--page-color)]" type="button">SECONDARY</button>
            <button className="rounded-full px-4 py-2.5 font-sans text-[10px] font-semibold tracking-[0.1em] text-[var(--muted-color)] transition-colors hover:bg-[var(--page-color)]" type="button">GHOST</button>
          </div>
        </div>

        <div className="mt-6">
          <p className="mb-3 font-sans text-xs font-medium text-[var(--muted-color)]">Status pills</p>
          <div className="flex flex-wrap gap-2">
            {statuses.map((status) => (
              <span
                className={`rounded-full px-3 py-1.5 font-sans text-[10px] font-medium ${status.className}`}
                key={status.label}
                style={{ color: '#1B2A22' }}
              >
                {status.label}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <p className="mb-3 font-sans text-xs font-medium text-[var(--muted-color)]">Category filters</p>
          <div aria-label="Category filters" className="flex flex-wrap gap-2" role="group">
            {categories.map((category) => (
              <button
                aria-pressed={activeCategory === category}
                className={`rounded-full border px-3 py-2 font-sans text-[10px] transition-colors ${activeCategory === category ? 'theme-badge border-transparent' : 'border-[var(--line-color)] text-[var(--muted-color)] hover:text-[var(--ink-color)]'}`}
                key={category}
                onClick={() => setActiveCategory(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <p className="mb-3 font-sans text-xs font-medium text-[var(--muted-color)]">Initials avatar fallback</p>
          <div className="flex items-center gap-3">
            {[
              { initials: 'AK', color: '#D8C7B6' },
              { initials: 'RM', color: '#DFC8C4' },
              { initials: 'PS', color: '#B8C8B8' },
            ].map((avatar) => (
              <span
                aria-label={`Profile initials ${avatar.initials}`}
                className="flex size-10 items-center justify-center rounded-full border border-black/10 font-sans text-xs font-semibold text-[#1B2A22] dark:border-white/10"
                key={avatar.initials}
                role="img"
                style={{ backgroundColor: avatar.color, color: '#1B2A22' }}
              >
                {avatar.initials}
              </span>
            ))}
            <span className="font-sans text-xs text-[var(--muted-color)]">Used when no profile image is available.</span>
          </div>
        </div>
      </article>

      <article className={`${cardClasses} overflow-hidden`} style={{ ...cardStyle, padding: 0 }}>
        <div className="flex items-center gap-2 bg-[var(--page-color)] px-4 py-3">
          <span className="size-2.5 rounded-full bg-[#C67D63]" />
          <span className="size-2.5 rounded-full bg-[#D8C7B6]" />
          <span className="size-2.5 rounded-full bg-[#8FA38F]" />
          <div className="ml-3 flex-1 rounded-md border border-[var(--line-color)] bg-[var(--surface-color)] px-3 py-1.5 text-center font-sans text-[10px] text-[var(--muted-color)]">
            plantora.in/checkout
          </div>
        </div>

        <div style={cardStyle}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-sans text-[10px] font-semibold tracking-[0.16em] text-[var(--muted-color)]">ORDER CONFIRMED</p>
              <h3 className="mt-2 font-display text-3xl">Thank you.</h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B8C8B8] px-3 py-1.5 font-sans text-[10px] font-medium text-[#1B2A22]">
              <Check aria-hidden="true" size={12} />
              Delivered
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="font-sans text-xs text-[var(--muted-color)]">Order number</span>
            <span className="rounded-md bg-[var(--page-color)] px-2.5 py-1.5 font-mono text-xs tabular-nums">PLT-2026-0842</span>
          </div>

          <div className="mt-6">
            <p className="mb-2 font-sans text-[10px] font-semibold tracking-[0.14em] text-[var(--muted-color)]">INVOICE BREAKDOWN</p>
            <div className="space-y-3 py-2 font-sans text-sm tabular-nums">
              <div className="flex justify-between gap-4">
                <span className="text-[var(--muted-color)]">Base</span>
                <span>₹499.00</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--muted-color)]">GST</span>
                <span>₹89.82</span>
              </div>
              <div className="flex justify-between gap-4 pt-1 font-medium">
                <span>Total</span>
                <span>₹588.82</span>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  )
}

function DesignSystem() {
  const { theme, toggleTheme } = useTheme()
  const reduceMotion = useReducedMotion()
  const sectionDividerStyle = {
    marginTop: '96px',
    paddingTop: '48px',
    borderTop: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(27,42,34,0.1)'}`,
  }

  return (
    <>
      <main
        className="theme-page min-h-screen"
        style={{
          '--page-color': theme === 'dark' ? '#141B16' : '#F3EFE6',
          '--surface-color': theme === 'dark' ? '#1C251F' : '#FAF8F4',
          '--ink-color': theme === 'dark' ? '#F3EFE6' : '#1B2A22',
          '--muted-color': theme === 'dark' ? '#BDC8BE' : '#667269',
          '--line-color': theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(27,42,34,0.05)',
          '--card-border-color': theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
        }}
      >
        <style>{responsiveGridRules}</style>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '56px 40px 112px' }}>
          <div>
          <header style={{ marginBottom: '72px' }}>
            <div className="flex items-center justify-between pb-4">
              <Link
                className="inline-flex items-center gap-2 font-sans text-xs font-medium text-[var(--muted-color)] transition-colors hover:text-[var(--ink-color)]"
                to="/"
              >
                <ArrowLeft aria-hidden="true" size={15} />
                Back to Plantora
              </Link>
              <button
                aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                aria-pressed={theme === 'dark'}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--line-color)] px-3.5 py-2 font-sans text-[10px] font-semibold tracking-[0.12em] transition-colors hover:bg-[var(--surface-color)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#667269]"
                onClick={toggleTheme}
                type="button"
              >
                {theme === 'light' ? <Moon aria-hidden="true" size={14} /> : <Sun aria-hidden="true" size={14} />}
                {theme === 'light' ? 'Dark mode' : 'Light mode'}
              </button>
            </div>

            <div className="pt-12">
              <p className="font-sans text-[10px] font-semibold tracking-[0.2em] text-[var(--muted-color)]">
                PLANTORA · DESIGN SYSTEM
              </p>
              <h1 className="mt-4 mb-4 font-display text-5xl font-normal leading-tight tracking-tight md:text-6xl">
                Quietly considered.
              </h1>
              <p className="mb-12 max-w-2xl font-sans text-base leading-relaxed text-[var(--muted-color)] md:text-lg">
                A practical reference for the colors, type, spacing, and components that shape Plantora.
              </p>
            </div>
          </header>

            <section aria-labelledby="tokens-heading" style={sectionDividerStyle}>
            <SectionHeading
              description="A warm, grounded palette moves from soft daylight to forest-dark surfaces, with botanical tones for considered accents."
              id="tokens-heading"
              index="01 / TOKENS"
              title="Color tokens & surface hierarchy"
            />
            <div
              className="plantora-design-system-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '28px',
                marginBottom: '48px',
              }}
            >
              {brandTokens.map((color) => <ColorTokenCard color={color} key={color.token} />)}
            </div>
            <div className="mt-9">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl font-medium">Featured plant backdrops</h3>
                <p className="font-sans text-xs text-[var(--muted-color)]">A quiet stage for each plant.</p>
              </div>
              <div
                className="plantora-design-system-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '28px',
                }}
              >
                {plantBackdrops.map((color) => <ColorTokenCard color={color} key={color.hex} />)}
              </div>
            </div>
            </section>

            <section aria-labelledby="typography-heading" style={sectionDividerStyle}>
            <SectionHeading
              description="Cormorant Garamond gives the brand its editorial character; Inter keeps details and transactions easy to scan."
              id="typography-heading"
              index="02 / TYPOGRAPHY"
              title="Typography scale"
            />
            <div
              className="plantora-design-system-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '28px',
              }}
            >
              <article className={`${cardClasses} h-full`} style={{ ...cardStyle, height: '100%' }}>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-sans text-[10px] font-semibold tracking-[0.16em] text-[var(--muted-color)]">DISPLAY · CORMORANT GARAMOND</p>
                  <span className="font-mono text-[10px] text-[var(--muted-color)]">400 / 500 / 600</span>
                </div>
                <div className="mt-8 space-y-8">
                  <div>
                    <p className="mb-2 font-sans text-[10px] text-[var(--muted-color)]">DISPLAY HERO · 48PX</p>
                    <p className="font-display text-5xl font-medium leading-none tracking-[-0.03em]">Bring calm home</p>
                  </div>
                  <div>
                    <p className="mb-2 font-sans text-[10px] text-[var(--muted-color)]">SECTION HEADING · 30PX</p>
                    <p className="font-display text-3xl font-medium leading-tight">Explore the Collection</p>
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="mb-2 font-sans text-[10px] text-[var(--muted-color)]">CARD TITLE · 18PX</p>
                      <p className="font-display text-lg font-medium">Monstera Deliciosa</p>
                    </div>
                    <p className="font-display text-2xl font-medium">₹499</p>
                  </div>
                </div>
              </article>

              <article className={`${cardClasses} h-full`} style={{ ...cardStyle, height: '100%' }}>
                <p className="font-sans text-[10px] font-semibold tracking-[0.16em] text-[var(--muted-color)]">BODY &amp; MONO · INTER</p>
                <div className="mt-8">
                  <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted-color)]">
                    MICRO-EYEBROW · 11PX / UPPERCASE
                  </p>
                  <p className="mt-3 max-w-md font-sans text-sm leading-6">
                    Thoughtfully grown indoor plants, selected for their sculptural leaves and the calm they bring to everyday spaces.
                  </p>
                  <p className="mt-2 font-sans text-xs text-[var(--muted-color)]">BODY COPY · 14PX / REGULAR</p>
                </div>
                <div className="mt-8 rounded-xl bg-[var(--page-color)] p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-sans text-xs font-semibold tracking-wide">PLT-2026-0842</p>
                    <p className="font-sans text-[10px] text-[var(--muted-color)]">INVOICE · TABULAR NUMERALS</p>
                  </div>
                  <div className="mt-4 space-y-3 font-sans text-sm tabular-nums">
                    <div className="flex justify-between"><span className="text-[var(--muted-color)]">Subtotal</span><span>₹1,099.00</span></div>
                    <div className="flex justify-between"><span className="text-[var(--muted-color)]">GST</span><span>₹197.82</span></div>
                    <div className="flex justify-between pt-2 font-medium"><span>Total</span><span>₹1,296.82</span></div>
                  </div>
                </div>
              </article>
            </div>
            </section>

            <section aria-labelledby="motion-heading" style={sectionDividerStyle}>
            <SectionHeading
              description="Motion stays gentle and purposeful: reveal, sequence, and tactile feedback support the content without competing with it."
              id="motion-heading"
              index="03 / MOTION"
              title="Motion & micro-interactions"
            />
            <MotionShowcase reduceMotion={reduceMotion} />
            </section>

            <section aria-labelledby="components-heading" style={sectionDividerStyle}>
            <SectionHeading
              description="A small set of repeatable patterns keeps shopping, checkout, and account moments clear and cohesive."
              id="components-heading"
              index="04 / COMPONENTS"
              title="Core UI components & patterns"
            />
            <ComponentsShowcase />
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default DesignSystem
