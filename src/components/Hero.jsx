function Hero() {
  return (
    <section
      aria-label="Plantora hero"
      className="relative isolate h-screen min-h-screen w-full bg-[#e8ebe5]"
    >
      <video
        aria-hidden="true"
        autoPlay
        className="absolute inset-0 h-full w-full object-cover"
        loop
        muted
        playsInline
      >
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 top-0 z-[1] h-32 bg-gradient-to-b from-black/55 via-black/20 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-80 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
      />
      <h1
        aria-label="BRING CALM INDOORS."
        className="absolute bottom-6 left-6 z-[2] flex w-[min(90vw,58%)] items-baseline justify-start whitespace-pre font-normal leading-none text-[#F3EFE6] text-[clamp(1.6rem,4.2vw,4rem)] md:bottom-10 md:left-10"
        style={{ fontFamily: '"Roboto Flex", sans-serif' }}
      >
        {'BRING CALM INDOORS.'.split('').map((char, index, characters) => {
          const p = index / (characters.length - 1)
          const t = Math.pow(Math.sin(p * Math.PI), 2)
          const wght = Math.round(100 + 800 * t)
          const wdth = Math.round(25 + 125 * t)

          return (
            <span
              aria-hidden="true"
              key={`${char}-${index}`}
              style={{ fontVariationSettings: `'wght' ${wght}, 'wdth' ${wdth}` }}
            >
              {char}
            </span>
          )
        })}
      </h1>
    </section>
  )
}

export default Hero
