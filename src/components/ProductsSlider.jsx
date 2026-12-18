import { useCallback, useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'

const plants = [
  {
    name: 'Cactus',
    backdrop: '#D8C7B6',
    text: '#1B2A22',
    image: '/plants/cactus.png',
    accents: ['/plants/accents/pebble.png'],
  },
  {
    name: 'Echeveria',
    backdrop: '#DFC8C4',
    text: '#1B2A22',
    image: '/plants/echeveria.png',
    accents: ['/plants/accents/succulent-petal.png', '/plants/accents/pebble.png'],
  },
  {
    name: 'Haworthia',
    backdrop: '#B8C8B8',
    text: '#1B2A22',
    image: '/plants/haworthia.png',
    accents: ['/plants/accents/pebble.png'],
  },
  {
    name: 'Grapto',
    backdrop: '#CFCAD8',
    text: '#1B2A22',
    image: '/plants/grapto.png',
    accents: ['/plants/accents/succulent-petal.png', '/plants/accents/pebble.png'],
  },
]

const coverageTimes = [0, 0.031, 0.134, 0.206, 0.278, 0.34, 0.412, 0.485, 0.546, 0.583, 0.62, 0.69, 0.79, 0.85, 0.93, 1]
const coverageValues = [0, 0.006, 0.012, 0.023, 0.047, 0.07, 0.105, 0.158, 0.246, 0.55, 0.825, 0.9, 0.94, 0.956, 0.975, 1]

const sharpAccents = [
  { left: '7%', top: '43%', size: 58, rotation: -22, duration: 3.2, delay: 0, layer: 5 },
  { right: '7%', top: '42%', size: 72, rotation: 18, duration: 3.8, delay: 0.3, layer: 4 },
  { left: '23%', top: '20%', size: 46, rotation: 34, duration: 4.1, delay: 0.8, layer: 7 },
  { right: '22%', top: '21%', size: 56, rotation: -32, duration: 4.5, delay: 0.5, layer: 5 },
  { right: '12%', top: '70%', size: 80, rotation: 12, duration: 5, delay: 1.1, layer: 6 },
]

const cornerAccents = [
  { left: '1%', top: '79%', size: 'clamp(7rem, 17vw, 14rem)', rotation: -28, duration: 4.7, delay: 0.6, layer: 3 },
  { right: '1%', top: '3%', size: 'clamp(7rem, 16vw, 13rem)', rotation: 24, duration: 4.9, delay: 0.2, layer: 3 },
]

function getCoverage(progress) {
  const index = coverageTimes.findIndex((time, point) => point < coverageTimes.length - 1 && progress <= coverageTimes[point + 1])
  if (index === -1) return 1

  const span = coverageTimes[index + 1] - coverageTimes[index]
  const raw = (progress - coverageTimes[index]) / span
  const eased = 3 * raw * raw - 2 * raw * raw * raw
  return coverageValues[index] + (coverageValues[index + 1] - coverageValues[index]) * eased
}

function getDirection(from, to) {
  if (from === plants.length - 1 && to === 0) return 1
  if (from === 0 && to === plants.length - 1) return -1
  return to > from ? 1 : -1
}

function PlantCutout({ plant, parallaxOffset, mouseTilt }) {
  const translateX = useTransform(mouseTilt.x, (value) => value * 8)
  const translateY = useTransform(mouseTilt.y, (value) => value * 8)
  const rotateX = useTransform(mouseTilt.y, (value) => value * -3)
  const rotateY = useTransform(mouseTilt.x, (value) => value * 4)
  const transform = useMotionTemplate`perspective(900px) translateX(calc(${parallaxOffset}vw + ${translateX}px)) translateY(${translateY}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`

  return (
    <div className="pointer-events-none absolute inset-0 z-[6]">
      <div className="absolute bottom-[9%] left-1/2 -translate-x-1/2">
        <motion.img
          alt={plant.name}
          className="block h-[72vh] max-h-[700px] w-auto max-w-[90vw] object-contain object-bottom md:h-[78vh]"
          src={plant.image}
          style={{ transform, transformStyle: 'preserve-3d' }}
        />
      </div>
    </div>
  )
}

function AccentArtwork({ src, plant }) {
  return (
    <img
      alt=""
      className="h-full w-full object-contain"
      src={src}
      style={{ filter: `drop-shadow(0 8px 18px ${plant.text}14)` }}
    />
  )
}

function FloatingAccent({ plant, accent, index, parallax, direction, reduceMotion, mouseTilt, blurred = false }) {
  const src = plant.accents[index % plant.accents.length]
  const offset = direction * (1 - parallax) * 12 * (blurred ? 0.75 : 0.55)
  const mouseDepth = blurred ? 22 : 14 + (index % 3) * 2
  const mouseX = useTransform(mouseTilt.x, (value) => -value * mouseDepth)
  const mouseY = useTransform(mouseTilt.y, (value) => -value * mouseDepth)
  const transform = useMotionTemplate`translate3d(calc(${offset}vw + ${mouseX}px), ${mouseY}px, 0)`

  return (
    <motion.div
      aria-hidden="true"
      className="absolute"
      style={{
        ...(accent.left ? { left: accent.left } : { right: accent.right }),
        top: accent.top,
        transform,
        width: accent.size,
        height: accent.size,
        opacity: blurred ? 0.62 : 0.9,
        zIndex: accent.layer,
      }}
    >
      <motion.div
        className="h-full w-full"
        animate={reduceMotion ? undefined : { y: [-7, 7], rotate: [accent.rotation - 3, accent.rotation + 3] }}
        transition={
          reduceMotion
            ? undefined
            : {
                duration: accent.duration,
                delay: accent.delay,
                ease: 'easeInOut',
                repeat: Infinity,
                repeatType: 'reverse',
              }
        }
        style={{ filter: blurred ? 'blur(9px)' : undefined }}
      >
        <AccentArtwork plant={plant} src={src} />
      </motion.div>
    </motion.div>
  )
}

function SlideScene({ plant, transition, role, disableAccentMotion, mouseTilt, zeroTilt }) {
  const isOutgoing = role === 'outgoing'
  const isIncoming = role === 'incoming'
  const activeTilt = isOutgoing ? zeroTilt : mouseTilt
  const direction = transition?.direction ?? 1
  const parallax = transition?.parallax ?? 1
  const coverage = transition?.coverage ?? 0
  const shift = (depth) => (isIncoming ? direction * (1 - parallax) * 12 * depth : 0)
  const clipPath = isOutgoing
    ? direction > 0
      ? `inset(0 ${coverage * 100}% 0 0)`
      : `inset(0 0 0 ${coverage * 100}%)`
    : undefined

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        backgroundColor: plant.backdrop,
        clipPath,
        transform: isOutgoing ? `translateX(${-direction * coverage * 14}%)` : undefined,
        zIndex: isOutgoing ? 2 : 1,
      }}
    >
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[48%] z-[1] -translate-x-1/2 -translate-y-1/2 font-display text-[clamp(4rem,16vw,16rem)] font-semibold uppercase leading-none tracking-[-0.045em] text-[#F8F5EF] opacity-[0.95] whitespace-nowrap"
        style={{ transform: `translate(-50%, -50%) translateX(${shift(0.4)}vw)` }}
      >
        {plant.name}
      </div>

      <div
        aria-hidden="true"
        className="absolute bottom-[8%] left-1/2 z-[2] h-12 w-[min(48vw,380px)] -translate-x-1/2 rounded-[50%] blur-2xl"
        style={{
          background: `radial-gradient(ellipse at center, ${plant.text}35 0%, ${plant.text}12 42%, transparent 72%)`,
          transform: `translateX(calc(-50% + ${shift(0.3)}vw))`,
        }}
      />

      {sharpAccents.map((accent, index) => (
        <FloatingAccent
          accent={accent}
          direction={direction}
          index={index}
          key={`${plant.name}-sharp-${index}`}
          mouseTilt={activeTilt}
          parallax={parallax}
          plant={plant}
          reduceMotion={disableAccentMotion}
        />
      ))}

      {cornerAccents.map((accent, index) => (
        <FloatingAccent
          accent={accent}
          blurred
          direction={direction}
          index={index + 1}
          key={`${plant.name}-corner-${index}`}
          mouseTilt={activeTilt}
          parallax={parallax}
          plant={plant}
          reduceMotion={disableAccentMotion}
        />
      ))}

      <PlantCutout mouseTilt={activeTilt} parallaxOffset={shift(0.15)} plant={plant} />
    </div>
  )
}

function ProductsSlider({ isActive = true, reduceMotion: appReduceMotion = false }) {
  const systemReduceMotion = useReducedMotion()
  const reduceMotion = Boolean(appReduceMotion || systemReduceMotion)
  const disableAccentMotion = reduceMotion || !isActive
  const [activeIndex, setActiveIndex] = useState(0)
  const [transition, setTransition] = useState(null)
  const activeIndexRef = useRef(0)
  const transitionActiveRef = useRef(false)
  const animationFrameRef = useRef(0)
  const pauseUntilRef = useRef(0)
  const touchStartXRef = useRef(null)
  const mouseTargetX = useMotionValue(0)
  const mouseTargetY = useMotionValue(0)
  const smoothMouseX = useSpring(mouseTargetX, { damping: 22, mass: 0.6, stiffness: 140 })
  const smoothMouseY = useSpring(mouseTargetY, { damping: 22, mass: 0.6, stiffness: 140 })
  const zeroTiltX = useMotionValue(0)
  const zeroTiltY = useMotionValue(0)
  const zeroTilt = { x: zeroTiltX, y: zeroTiltY }
  const mouseTilt = reduceMotion ? zeroTilt : { x: smoothMouseX, y: smoothMouseY }

  const pauseAutoplay = useCallback(() => {
    pauseUntilRef.current = Date.now() + 6000
  }, [])

  const resetTilt = useCallback(() => {
    mouseTargetX.set(0)
    mouseTargetY.set(0)
  }, [mouseTargetX, mouseTargetY])

  const handlePointerMove = useCallback(
    (event) => {
      pauseAutoplay()
      if (
        reduceMotion ||
        event.pointerType === 'touch' ||
        !window.matchMedia('(hover: hover) and (pointer: fine)').matches
      ) {
        resetTilt()
        return
      }

      const bounds = event.currentTarget.getBoundingClientRect()
      const normalize = (position, start, size) =>
        size > 0 ? Math.max(-1, Math.min(1, (position - start - size / 2) / (size / 2))) : 0

      mouseTargetX.set(normalize(event.clientX, bounds.left, bounds.width))
      mouseTargetY.set(normalize(event.clientY, bounds.top, bounds.height))
    },
    [mouseTargetX, mouseTargetY, pauseAutoplay, reduceMotion, resetTilt],
  )

  const changeSlide = useCallback(
    (target, userTriggered = true) => {
      if (userTriggered) pauseAutoplay()
      if (transitionActiveRef.current || target === activeIndexRef.current) return

      const from = activeIndexRef.current
      const direction = getDirection(from, target)
      activeIndexRef.current = target
      setActiveIndex(target)

      if (reduceMotion) {
        setTransition(null)
        return
      }

      transitionActiveRef.current = true
      const startedAt = performance.now()

      const animate = (now) => {
        const progress = Math.min((now - startedAt) / 970, 1)
        const coverage = getCoverage(progress)
        const normalizedParallax = Math.min(1, Math.max(0, (progress - 0.5) / 0.42))
        const parallax = 1 - (1 - normalizedParallax) ** 2

        setTransition({ from, to: target, direction, coverage, parallax })

        if (progress < 1) {
          animationFrameRef.current = requestAnimationFrame(animate)
        } else {
          transitionActiveRef.current = false
          animationFrameRef.current = 0
          resetTilt()
          setTransition(null)
        }
      }

      setTransition({ from, to: target, direction, coverage: 0, parallax: 0 })
      animationFrameRef.current = requestAnimationFrame(animate)
    },
    [pauseAutoplay, reduceMotion, resetTilt],
  )

  const goNext = useCallback(() => {
    changeSlide((activeIndexRef.current + 1) % plants.length)
  }, [changeSlide])

  const goPrevious = useCallback(() => {
    changeSlide((activeIndexRef.current - 1 + plants.length) % plants.length)
  }, [changeSlide])

  useEffect(() => {
    if (reduceMotion || !isActive) return undefined

    const interval = window.setInterval(() => {
      if (Date.now() >= pauseUntilRef.current && !transitionActiveRef.current) {
        changeSlide((activeIndexRef.current + 1) % plants.length, false)
      }
    }, 3500)

    return () => window.clearInterval(interval)
  }, [changeSlide, isActive, reduceMotion])

  useEffect(() => {
    if (!isActive) return undefined

    const handleKeyDown = (event) => {
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      ) {
        return
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        goNext()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goPrevious()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goNext, goPrevious, isActive])

  useEffect(
    () => () => {
      cancelAnimationFrame(animationFrameRef.current)
    },
    [],
  )

  useEffect(() => {
    if (!reduceMotion) return

    resetTilt()
  }, [reduceMotion, resetTilt])

  const outgoingPlant = transition ? plants[transition.from] : plants[activeIndex]
  const incomingPlant = transition ? plants[transition.to] : null

  return (
    <section
      aria-label="Plant collection"
      className="relative h-full w-full overflow-hidden"
      onPointerDown={pauseAutoplay}
      onPointerLeave={resetTilt}
      onPointerMove={handlePointerMove}
      onTouchEnd={(event) => {
        const startX = touchStartXRef.current
        touchStartXRef.current = null
        if (startX === null) return

        const delta = event.changedTouches[0].clientX - startX
        if (delta > 45) goPrevious()
        else if (delta < -45) goNext()
      }}
      onTouchStart={(event) => {
        resetTilt()
        touchStartXRef.current = event.touches[0].clientX
      }}
      onWheel={pauseAutoplay}
    >
      {transition ? (
        <>
          <SlideScene
            key={`incoming-${transition.to}`}
            plant={incomingPlant}
            disableAccentMotion={disableAccentMotion}
            mouseTilt={mouseTilt}
            zeroTilt={zeroTilt}
            role="incoming"
            transition={transition}
          />
          <SlideScene
            key={`outgoing-${transition.from}`}
            plant={outgoingPlant}
            disableAccentMotion={disableAccentMotion}
            mouseTilt={zeroTilt}
            zeroTilt={zeroTilt}
            role="outgoing"
            transition={transition}
          />
        </>
      ) : (
        <SlideScene
          key={`static-${activeIndex}`}
          plant={outgoingPlant}
          disableAccentMotion={disableAccentMotion}
          mouseTilt={mouseTilt}
          zeroTilt={zeroTilt}
        />
      )}

      <div className="absolute inset-x-0 top-0 z-20 flex justify-center pt-24">
        <nav aria-label="Choose a plant" className="flex items-center gap-3 sm:gap-8">
          {plants.map((plant, index) => (
            <button
              aria-pressed={activeIndex === index}
              className="relative whitespace-nowrap pb-3 font-sans text-sm tracking-wide text-[#1B2A22] transition-opacity hover:opacity-70"
              key={plant.name}
              onClick={() => changeSlide(index)}
              type="button"
            >
              {plant.name}
              {activeIndex === index && (
                <motion.span
                  layoutId="plant-tab-underline"
                  className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#1B2A22]"
                  transition={{
                    layout: {
                      duration: reduceMotion ? 0 : 0.6,
                      ease: [0.65, 0, 0.35, 1],
                    },
                  }}
                />
              )}
            </button>
          ))}
        </nav>
      </div>

      <button
        aria-label="Previous plant"
        className="absolute bottom-8 left-6 z-20 inline-flex h-7 w-7 items-center justify-center text-[#1B2A22] transition-opacity hover:opacity-60 md:left-10"
        onClick={goPrevious}
        type="button"
      >
        <ArrowLeft aria-hidden="true" size={28} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </button>

      <Link
        className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#1B2A22] transition-opacity hover:opacity-60"
        to="/catalog"
      >
        SHOP NOW
      </Link>

      <button
        aria-label="Next plant"
        className="absolute bottom-8 right-6 z-20 inline-flex h-7 w-7 items-center justify-center text-[#1B2A22] transition-opacity hover:opacity-60 md:right-10"
        onClick={goNext}
        type="button"
      >
        <ArrowRight aria-hidden="true" size={28} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </button>
    </section>
  )
}

export default ProductsSlider
