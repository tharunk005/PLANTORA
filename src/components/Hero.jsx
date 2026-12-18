import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

const INTRO_SESSION_KEY = 'plantora-hero-intro-seen'

function getIntroStatus() {
  try {
    if (window.sessionStorage.getItem(INTRO_SESSION_KEY) === 'true') return 'done'
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done'
    return 'waiting'
  } catch (error) {
    console.warn('Plantora could not initialize the hero intro.', error)
    return 'done'
  }
}

function LeafIntro({ isPlaying, onComplete }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50">
      <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        <defs>
          <mask id="plantora-leaf-cutout" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
            <rect fill="white" height="100" width="100" />
            <motion.path
              d="M50 19 C36 25 26 38 27 51 C28 65 39 76 50 82 C61 76 72 65 73 51 C74 38 64 25 50 19 Z"
              fill="black"
              initial={false}
              animate={isPlaying ? { scale: 8 } : { scale: [1, 1.035, 1] }}
              onAnimationComplete={onComplete}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              transition={
                isPlaying
                  ? { duration: 2.25, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 1.2, ease: 'easeInOut', repeat: Infinity }
              }
            />
          </mask>
        </defs>
        <rect fill="#C9DAC7" height="100" mask="url(#plantora-leaf-cutout)" width="100" />
      </svg>
    </div>
  )
}

function Hero() {
  const headline = 'Bring calm home'
  const videoRef = useRef(null)
  const [introStatus, setIntroStatus] = useState(getIntroStatus)
  const introActive = introStatus !== 'done'

  const beginIntro = useCallback(() => {
    if (introStatus !== 'waiting') return

    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, 'true')
    } catch (error) {
      console.warn('Plantora could not save the hero intro session state.', error)
    }

    setIntroStatus('playing')
  }, [introStatus])

  const finishIntro = useCallback(() => {
    setIntroStatus((currentStatus) => (currentStatus === 'playing' ? 'done' : currentStatus))
  }, [])

  const skipIntro = useCallback(() => {
    console.warn('Plantora skipped the hero intro because the hero video failed to load.')
    setIntroStatus('done')
  }, [])

  useLayoutEffect(() => {
    if (!introActive) return undefined

    const root = document.documentElement
    const body = document.body
    const previousRootOverflow = root.style.overflow
    const previousBodyOverflow = body.style.overflow
    root.classList.add('hero-intro-active')
    root.style.overflow = 'hidden'
    body.style.overflow = 'hidden'

    return () => {
      root.classList.remove('hero-intro-active')
      root.style.overflow = previousRootOverflow
      body.style.overflow = previousBodyOverflow
    }
  }, [introActive])

  useEffect(() => {
    if (introStatus === 'waiting' && videoRef.current?.readyState >= 2) beginIntro()
  }, [beginIntro, introStatus])

  return (
    <section
      aria-label="Plantora hero"
      className="relative isolate h-screen min-h-screen w-full bg-[#e8ebe5] dark:bg-[#141b16]"
    >
      <video
        aria-hidden="true"
        autoPlay
        className="absolute inset-0 h-full w-full object-cover"
        loop
        muted
        onError={skipIntro}
        onLoadedData={beginIntro}
        playsInline
        ref={videoRef}
      >
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 top-0 z-[1] h-32 bg-gradient-to-b from-black/55 via-black/20 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-80 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
      />
      <h1
        aria-label={headline}
        className="hero-intro-entrance absolute bottom-6 left-6 z-[3] flex w-[min(90vw,58%)] items-baseline justify-start whitespace-pre font-normal leading-none text-[#F3EFE6] text-[clamp(1.6rem,4.2vw,4rem)] md:bottom-10 md:left-10"
        style={{ fontFamily: '"Roboto Flex", sans-serif' }}
      >
        {headline.split('').map((char, index, characters) => {
          const position = index / (characters.length - 1)
          const weight = Math.round(100 + 800 * Math.pow(Math.sin(position * Math.PI), 2))
          const width = Math.round(25 + 125 * Math.pow(Math.sin(position * Math.PI), 2))

          return (
            <span
              aria-hidden="true"
              key={`${char}-${index}`}
              style={{ fontVariationSettings: `'wght' ${weight}, 'wdth' ${width}` }}
            >
              {char}
            </span>
          )
        })}
      </h1>
      {introActive && <LeafIntro isPlaying={introStatus === 'playing'} onComplete={finishIntro} />}
    </section>
  )
}

export default Hero
