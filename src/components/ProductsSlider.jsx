import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { Link } from 'react-router-dom'

const accents = [
  { side: 'left', x: '7%', y: '44%', size: 58, rotation: -22, duration: 3.2 },
  { side: 'right', x: '7%', y: '42%', size: 72, rotation: 18, duration: 3.8 },
  { side: 'left', x: '23%', y: '20%', size: 46, rotation: 34, duration: 4.1 },
  { side: 'right', x: '22%', y: '21%', size: 56, rotation: -32, duration: 4.5 },
  { side: 'right', x: '12%', y: '70%', size: 80, rotation: 12, duration: 5 },
]

function ProductShowcase({ plant, revealProgress, stageIndex }) {
  const reduceMotion = useReducedMotion()
  const stageStart = stageIndex / 5
  const stageEnd = (stageIndex + 1) / 5
  const revealScale = useTransform(revealProgress, [stageStart, stageEnd], [0.92, 1])
  const revealOpacity = useTransform(revealProgress, [stageStart, stageEnd], [0, 1])
  const reducedMotionOpacity = useTransform(revealProgress, (progress) =>
    progress >= stageEnd ? 1 : 0,
  )
  const revealClipPath = useTransform(
    revealProgress,
    [stageStart, stageEnd],
    ['inset(12% 16% 12% 16% round 28px)', 'inset(0% 0% 0% 0% round 0px)'],
  )
  const stageDuration = stageEnd - stageStart
  const activeStart = reduceMotion ? stageEnd : stageStart + stageDuration / 2
  const activeEnd =
    stageIndex < 3
      ? reduceMotion
        ? stageEnd + stageDuration
        : stageEnd + stageDuration / 2
      : 1.01
  const pointerEvents = useTransform(revealProgress, (progress) =>
    progress >= activeStart && progress < activeEnd ? 'auto' : 'none',
  )
  const visibility = useTransform(revealProgress, (progress) =>
    progress <= stageStart ? 'hidden' : 'visible',
  )
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const smoothX = useSpring(mouseX, { damping: 22, mass: 0.6, stiffness: 140 })
  const smoothY = useSpring(mouseY, { damping: 22, mass: 0.6, stiffness: 140 })
  const imageX = useTransform(smoothX, (value) => value * 8)
  const imageY = useTransform(smoothY, (value) => value * 8)
  const imageRotateX = useTransform(smoothY, (value) => value * -3)
  const imageRotateY = useTransform(smoothX, (value) => value * 4)
  const imageTransform = useMotionTemplate`perspective(900px) translateX(${imageX}px) translateY(${imageY}px) rotateX(${imageRotateX}deg) rotateY(${imageRotateY}deg)`

  const handlePointerMove = (event) => {
    if (
      reduceMotion ||
      event.pointerType === 'touch' ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      mouseX.set(0)
      mouseY.set(0)
      return
    }

    const bounds = event.currentTarget.getBoundingClientRect()
    const normalize = (position, start, size) =>
      size > 0 ? Math.max(-1, Math.min(1, (position - start - size / 2) / (size / 2))) : 0

    mouseX.set(normalize(event.clientX, bounds.left, bounds.width))
    mouseY.set(normalize(event.clientY, bounds.top, bounds.height))
  }

  const resetPointer = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  const revealStyle = {
    scale: reduceMotion ? 1 : revealScale,
    opacity: reduceMotion ? reducedMotionOpacity : revealOpacity,
    clipPath: reduceMotion ? 'inset(0% 0% 0% 0% round 0px)' : revealClipPath,
    visibility,
  }

  return (
    <motion.section
      aria-label={`${plant.name} plant`}
      className="absolute inset-0 overflow-hidden"
      onPointerLeave={resetPointer}
      onPointerMove={handlePointerMove}
      style={{ pointerEvents, zIndex: stageIndex + 1 }}
    >
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0, visibility: 'hidden' }}
        style={{ ...revealStyle, backgroundColor: plant.backdrop }}
      >
        <div aria-hidden="true" className="absolute inset-0 bg-black/0 dark:bg-black/30" />

        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[48%] z-[1] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[clamp(4rem,16vw,16rem)] font-semibold uppercase leading-none tracking-[-0.045em] text-[#F8F5EF] opacity-[0.95]"
        >
          {plant.name}
        </div>

        <div
          aria-hidden="true"
          className="absolute bottom-[8%] left-1/2 z-[2] h-12 w-[min(48vw,380px)] -translate-x-1/2 rounded-[50%] blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(27,42,34,0.22) 0%, rgba(27,42,34,0.07) 42%, transparent 72%)',
          }}
        />

        {accents.map((accent, index) => {
          const src = plant.accents[index % plant.accents.length]

          return (
            <motion.div
              aria-hidden="true"
              animate={
                reduceMotion
                  ? undefined
                  : { y: [-6, 6], rotate: [accent.rotation - 3, accent.rotation + 3] }
              }
              className="absolute z-[3]"
              key={`${plant.name}-accent-${index}`}
              style={{
                [accent.side]: accent.x,
                top: accent.y,
                width: accent.size,
                height: accent.size,
              }}
              transition={{
                duration: accent.duration,
                ease: 'easeInOut',
                repeat: Infinity,
                repeatType: 'reverse',
              }}
            >
              <img alt="" className="h-full w-full object-contain" src={src} />
            </motion.div>
          )
        })}

        <div className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center">
          <div className="absolute bottom-[9%] left-1/2 -translate-x-1/2">
            <motion.img
              alt={plant.name}
              className="block h-[72vh] max-h-[700px] w-auto max-w-[90vw] object-contain object-bottom md:h-[78vh]"
              src={plant.image}
              style={{
                transform: imageTransform,
                transformStyle: 'preserve-3d',
              }}
            />
          </div>
        </div>

        <Link
          className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#1B2A22] transition-opacity hover:opacity-60"
          to="/catalog"
        >
          SHOP NOW
        </Link>
      </motion.div>
    </motion.section>
  )
}

export default ProductShowcase