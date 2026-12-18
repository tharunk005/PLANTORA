import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Minus, PackageCheck, Plus, ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useCart } from '../context/hooks.js'
import { getProductPrice, potColors, sizes } from '../data/products.js'
import { apiRequest, normalizeProduct } from '../lib/api.js'

function defaultOtherColors(plantList) {
  return Object.fromEntries(plantList.map((plant) => [plant.id, potColors[0].name]))
}

function formatPrice(price) {
  return `₹${price.toLocaleString('en-IN')}`
}

function ProductDetail() {
  const { slug } = useParams()
  const { addToCart: addCartItem } = useCart()
  const [plant, setPlant] = useState(null)
  const [allPlants, setAllPlants] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [selectedSize, setSelectedSize] = useState('XS')
  const [selectedColor, setSelectedColor] = useState(potColors[0].name)
  const [quantity, setQuantity] = useState(1)
  const [addedToCart, setAddedToCart] = useState(false)
  const [cartError, setCartError] = useState('')
  const [otherColors, setOtherColors] = useState({})
  const feedbackTimer = useRef(0)
  const size = sizes.find((item) => item.id === selectedSize) ?? sizes[0]
  const price = plant ? getProductPrice(plant, size) : 0
  const otherPlants = allPlants.filter((item) => item.slug !== slug)

  useEffect(() => {
    let active = true

    Promise.all([
      apiRequest(`/api/products/${encodeURIComponent(slug)}`),
      apiRequest('/api/products'),
    ])
      .then(([detailResponse, listResponse]) => {
        const detailPlant = normalizeProduct(detailResponse.product)
        const plantList = listResponse.products.map(normalizeProduct)
        if (!active) return
        setPlant(detailPlant)
        setAllPlants(plantList)
        setOtherColors(defaultOtherColors(plantList))
      })
      .catch((error) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load this plant.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [slug])

  useEffect(
    () => () => {
      window.clearTimeout(feedbackTimer.current)
    },
    [],
  )

  const addToCart = async () => {
    setCartError('')
    try {
      await addCartItem(plant, size, selectedColor, quantity)
      setAddedToCart(true)
    } catch (error) {
      setCartError(error instanceof Error ? error.message : 'Unable to add this plant to your cart.')
      return
    }

    window.clearTimeout(feedbackTimer.current)
    feedbackTimer.current = window.setTimeout(() => setAddedToCart(false), 1800)
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#F3EFE6] px-5 pt-36 pb-20 text-[#1B2A22] sm:px-8 md:px-10">
        <p className="mx-auto max-w-[1360px] font-display text-3xl">Gathering the details…</p>
      </main>
    )
  }

  if (!plant) {
    return (
      <main className="min-h-[65vh] bg-[#F3EFE6] px-5 pt-36 pb-20 text-[#1B2A22] sm:px-8 md:px-10">
        <div className="mx-auto max-w-[1360px]">
          <Link className="font-sans text-[10px] font-medium tracking-[0.16em]" to="/catalog">
            ALL PLANTS
          </Link>
          <p aria-live="polite" className="mt-8 font-sans text-sm text-[#8A3D32]">
            {loadError || 'Plant not found.'}
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#F3EFE6] px-5 pt-[12.5rem] pb-20 text-[#1B2A22] sm:px-8 md:px-10">
      <div className="mx-auto max-w-[1360px]">
        <Link
          className="mb-6 inline-flex font-sans text-[10px] font-medium tracking-[0.16em] transition-opacity hover:opacity-60"
          to="/catalog"
        >
          ALL PLANTS
        </Link>

        <section aria-label={`${plant.name} product details`} className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <div
              className="aspect-[4/5] overflow-hidden rounded-[1.4rem]"
              style={{ backgroundColor: plant.detailBackdrop }}
            >
              <img
                alt={plant.name}
                className="h-full w-full object-contain p-8 sm:p-10"
                src={plant.image}
              />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 pt-5">
              <div className="flex items-center gap-3">
                <PackageCheck aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.4} />
                <div>
                  <p className="font-sans text-xs font-medium">Free Shipping</p>
                  <p className="mt-1 font-sans text-[10px] text-[#1B2A22]/60">Delivered with care</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.4} />
                <div>
                  <p className="font-sans text-xs font-medium">30-Day Guarantee</p>
                  <p className="mt-1 font-sans text-[10px] text-[#1B2A22]/60">A little time to settle in</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:pt-3">
            <div className="flex items-start justify-between gap-5">
              <h1 className="font-display text-5xl font-medium leading-[0.95] tracking-[-0.035em] sm:text-6xl">
                {plant.name}
              </h1>
              <p aria-live="polite" className="shrink-0 pt-2 font-sans text-base">
                {formatPrice(price)}
              </p>
            </div>
            <p className="mt-5 max-w-xl font-sans text-sm leading-7 text-[#1B2A22]/75">{plant.description}</p>

            <fieldset className="mt-8">
              <legend className="mb-3 font-sans text-[10px] font-semibold tracking-[0.16em]">PLANT SIZE</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {sizes.map((option) => {
                  const optionPrice = getProductPrice(plant, option)
                  const selected = selectedSize === option.id

                  return (
                    <button
                      aria-pressed={selected}
                      className={`flex min-h-[68px] flex-col justify-between rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-[#1B2A22] bg-white/45'
                          : 'border-[#1B2A22]/15 hover:border-[#1B2A22]/45'
                      }`}
                      key={option.id}
                      onClick={() => setSelectedSize(option.id)}
                      type="button"
                    >
                      <span className="font-sans text-xs font-medium">{option.label}</span>
                      <span className="mt-2 font-sans text-xs text-[#1B2A22]/70">
                        {formatPrice(optionPrice)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <div className="mt-6">
              <p className="mb-3 font-sans text-[10px] font-semibold tracking-[0.16em]">POT COLOR</p>
              <div className="flex flex-wrap items-center gap-2.5">
                {potColors.map((color) => (
                  <button
                    aria-label={`Choose ${color.name} pot`}
                    aria-pressed={selectedColor === color.name}
                    className="size-7 rounded-full border border-[#1B2A22]/15 transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A22]"
                    key={color.name}
                    onClick={() => setSelectedColor(color.name)}
                    style={{
                      backgroundColor: color.hex,
                      boxShadow:
                        selectedColor === color.name
                          ? '0 0 0 2px #F3EFE6, 0 0 0 3px #1B2A22'
                          : undefined,
                    }}
                    title={color.name}
                    type="button"
                  />
                ))}
                <span className="ml-1 font-sans text-xs text-[#1B2A22]/70">{selectedColor}</span>
              </div>
            </div>

            {cartError && (
              <p aria-live="polite" className="mt-3 font-sans text-xs text-[#8A3D32]">
                {cartError}
              </p>
            )}

            <div className="mt-7 grid grid-cols-[auto_minmax(0,1fr)] gap-3">
              <div className="flex h-12 items-center rounded-full border border-[#1B2A22]/35 px-2">
                <button
                  aria-label="Decrease quantity"
                  className="inline-flex size-8 items-center justify-center rounded-full transition-opacity hover:opacity-60 disabled:cursor-not-allowed disabled:opacity-35"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  type="button"
                >
                  <Minus aria-hidden="true" size={14} strokeWidth={1.6} />
                </button>
                <output aria-live="polite" className="min-w-7 text-center font-sans text-sm">
                  {quantity}
                </output>
                <button
                  aria-label="Increase quantity"
                  className="inline-flex size-8 items-center justify-center rounded-full transition-opacity hover:opacity-60"
                  onClick={() => setQuantity((current) => current + 1)}
                  type="button"
                >
                  <Plus aria-hidden="true" size={14} strokeWidth={1.6} />
                </button>
              </div>

              <button
                aria-live="polite"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1B2A22] px-5 font-sans text-[10px] font-semibold tracking-[0.16em] text-[#F3EFE6] transition-opacity hover:opacity-90"
                onClick={addToCart}
                type="button"
              >
                {addedToCart && <Check aria-hidden="true" size={15} />}
                {addedToCart ? 'ADDED TO CART' : 'ADD TO CART'}
              </button>
            </div>

            <details className="group mt-8 border-t border-[#1B2A22]/15">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-sans text-xs font-semibold tracking-[0.14em] [&::-webkit-details-marker]:hidden">
                WHAT&apos;S INCLUDED
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180"
                  strokeWidth={1.6}
                />
              </summary>
              <div className="pb-6 font-sans text-xs leading-6 text-[#1B2A22]/75">
                <ul className="space-y-2">
                  <li>Healthy, nursery-grown plant potted in premium, well-draining botanical soil.</li>
                  <li>A minimalist matte ceramic pot in your selected finish: {selectedColor}.</li>
                </ul>

                <h2 className="mt-6 font-sans text-[10px] font-semibold tracking-[0.16em] text-[#1B2A22]">
                  EXPERT CARE TIPS
                </h2>
                <dl className="mt-3 space-y-3">
                  {plant.care.map((tip) => (
                    <div className="grid gap-1 sm:grid-cols-[145px_minmax(0,1fr)] sm:gap-4" key={tip.title}>
                      <dt className="font-medium text-[#1B2A22]">{tip.title}</dt>
                      <dd>{tip.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </details>
          </div>
        </section>

        <section aria-label="Other products" className="mt-20 border-t border-[#1B2A22]/15 pt-10">
          <h2 className="mb-7 font-display text-4xl font-medium tracking-[-0.025em] sm:text-5xl">
            Other Products
          </h2>
          <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-7">
            {otherPlants.map((otherPlant) => {
              const otherColor =
                potColors.find((color) => color.name === otherColors[otherPlant.id]) ?? potColors[0]

              return (
                <article className="min-w-0" key={otherPlant.id}>
                  <div
                    className="aspect-[4/5] overflow-hidden rounded-[1.25rem]"
                    style={{ backgroundColor: otherPlant.backdrop }}
                  >
                    <Link
                      aria-label={`View ${otherPlant.name}`}
                      className="block h-full w-full"
                      to={`/product/${otherPlant.slug}`}
                    >
                      <img
                        alt={otherPlant.name}
                        className="h-full w-full object-contain p-7 transition-transform duration-500 hover:scale-[1.03] sm:p-9"
                        loading="lazy"
                        src={otherPlant.image}
                      />
                    </Link>
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-2xl font-medium leading-none">
                      <Link className="transition-opacity hover:opacity-70" to={`/product/${otherPlant.slug}`}>
                        {otherPlant.name}
                      </Link>
                    </h3>
                    <p className="shrink-0 font-sans text-sm">{formatPrice(otherPlant.basePrice)}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="font-sans text-[11px] text-[#1B2A22]/75">{otherColor.name}</p>
                    <div aria-label={`${otherPlant.name} pot colors`} className="flex items-center gap-1.5">
                      {potColors.map((color) => (
                        <button
                          aria-label={`${otherPlant.name}: ${color.name}`}
                          aria-pressed={otherColor.name === color.name}
                          className="size-4 rounded-full border border-[#1B2A22]/15 transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A22]"
                          key={color.name}
                          onClick={() =>
                            setOtherColors((current) => ({ ...current, [otherPlant.id]: color.name }))
                          }
                          style={{
                            backgroundColor: color.hex,
                            boxShadow:
                              otherColor.name === color.name
                                ? '0 0 0 1px #F3EFE6, 0 0 0 2px #1B2A22'
                                : undefined,
                          }}
                          title={color.name}
                          type="button"
                        />
                      ))}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}

export default ProductDetail
