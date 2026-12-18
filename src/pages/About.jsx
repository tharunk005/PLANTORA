import { Link } from 'react-router-dom'
import { useTheme } from '../context/hooks.js'

const plantHighlights = [
  {
    number: '01',
    title: 'Low-Light Companions',
    description: 'Resilient greens suited for apartments and shady corners.',
  },
  {
    number: '02',
    title: 'Sculptural Favorites',
    description: 'Statement foliage like Monstera Deliciosa, grown for calm, airy rooms.',
  },
  {
    number: '03',
    title: 'Simple Care',
    description: 'Every plant arrives with straightforward watering and light notes, so beginners can grow with confidence.',
  },
]

function About() {
  const { theme } = useTheme()

  return (
    <main
      className="theme-page min-h-[75vh] px-5 pt-32 pb-24 sm:px-8 md:px-10 md:pt-40"
      style={{
        '--page-color': theme === 'dark' ? '#141B16' : '#F3EFE6',
        '--surface-color': theme === 'dark' ? '#1C251F' : '#FAF8F4',
        '--ink-color': theme === 'dark' ? '#F3EFE6' : '#1B2A22',
        '--muted-color': theme === 'dark' ? '#BDC8BE' : '#667269',
        '--line-color': theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(27,42,34,0.1)',
      }}
    >
      <div className="mx-auto max-w-6xl">
        <section aria-labelledby="about-heading" className="max-w-3xl">
          <p className="font-sans text-[10px] font-semibold tracking-[0.2em] text-[var(--muted-color)]">
            ABOUT PLANTORA
          </p>
          <h1 className="mt-4 font-display text-5xl font-medium leading-[0.98] tracking-[-0.035em] sm:text-6xl md:text-7xl" id="about-heading">
            Bringing calm home.
          </h1>
          <div className="mt-8 space-y-5 font-sans text-sm leading-7 text-[var(--muted-color)] sm:text-base">
            <p>
              Plantora began with a simple thought: living spaces feel quieter and more grounded when thoughtful greenery has a place in them. A well-chosen plant can soften a corner and make home feel more settled.
            </p>
            <p>
              We pair indoor plants with honest, uncomplicated care guidance and clean, timeless ceramic planters. With clear notes on light and watering, it is easier to find the right plant and help it thrive.
            </p>
          </div>
        </section>

        <section aria-labelledby="plants-heading" className="mt-20">
          <div className="mb-8">
            <p className="font-sans text-[10px] font-semibold tracking-[0.18em] text-[var(--muted-color)]">
              GROW AT YOUR OWN PACE
            </p>
            <h2 className="mt-3 font-display text-3xl font-medium sm:text-4xl" id="plants-heading">
              Our plants
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {plantHighlights.map((highlight) => (
              <article
                className="rounded-2xl border border-[var(--line-color)] bg-[var(--surface-color)] p-6 sm:p-7"
                key={highlight.number}
              >
                <p className="font-mono text-xs text-[var(--muted-color)]">{highlight.number}</p>
                <h3 className="mt-8 font-display text-2xl font-medium">{highlight.title}</h3>
                <p className="mt-3 font-sans text-sm leading-6 text-[var(--muted-color)]">
                  {highlight.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-12">
          <Link
            className="theme-badge inline-flex items-center justify-center rounded-full px-7 py-3.5 font-sans text-[10px] font-semibold tracking-[0.14em] transition-opacity hover:opacity-85"
            to="/catalog"
          >
            Explore the Collection
          </Link>
        </div>
      </div>
    </main>
  )
}

export default About
