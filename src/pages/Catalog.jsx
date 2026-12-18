import { useEffect, useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTheme } from '../context/hooks.js'
import { getProductPrice, potColors, sizes } from '../data/products.js'
import { apiRequest, normalizeProduct } from '../lib/api.js'

const priceOptions = [
  { label: 'Under ₹1,000', value: 1000 },
  { label: 'Under ₹2,000', value: 2000 },
  { label: 'Under ₹4,000', value: 4000 },
  { label: 'Under ₹5,000', value: 5000 },
]

function formatPrice(price) {
  return `₹${price.toLocaleString('en-IN')}`
}

function defaultProductColors(plantList) {
  return Object.fromEntries(plantList.map((product) => [product.id, 'Matte Cream']))
}

function FilterSection({ title, children }) {
  return (
    <details className="group border-b border-[#1B2A22]/15 py-4" open>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-sans text-xs font-semibold tracking-[0.12em] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180"
          strokeWidth={1.6}
        />
      </summary>
      <div className="pt-4">{children}</div>
    </details>
  )
}

function Catalog() {
  const { theme } = useTheme()
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [selectedSize, setSelectedSize] = useState('XS')
  const [selectedPets, setSelectedPets] = useState([])
  const [selectedPrices, setSelectedPrices] = useState([])
  const [selectedFilterColor, setSelectedFilterColor] = useState(null)
  const [productColors, setProductColors] = useState({})
  const [sortBy, setSortBy] = useState('featured')
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)

  useEffect(() => {
    let active = true
    apiRequest('/api/products')
      .then((response) => {
        const plantList = response.products.map(normalizeProduct)
        if (!active) return
        setProducts(plantList)
        setProductColors(defaultProductColors(plantList))
        setLoadError('')
      })
      .catch((error) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load plants.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const selectedTier = sizes.find((size) => size.id === selectedSize) ?? sizes[0]
  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      if (selectedPets.length > 0 && !selectedPets.includes(product.petFriendly)) return false
      if (
        selectedPrices.length > 0 &&
        !selectedPrices.some((price) => getProductPrice(product, selectedTier) < price)
      ) {
        return false
      }
      return true
    })

    if (sortBy !== 'featured') {
      const direction = sortBy === 'price-low' ? 1 : -1
      filtered.sort(
        (first, second) =>
          direction * (getProductPrice(first, selectedTier) - getProductPrice(second, selectedTier)),
      )
    }

    return filtered
  }, [products, selectedPets, selectedPrices, selectedTier, sortBy])

  const toggleValue = (setValues, value) => {
    setValues((current) =>
      current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value],
    )
  }

  const selectFilterColor = (colorName) => {
    const nextColor = selectedFilterColor === colorName ? null : colorName
    setSelectedFilterColor(nextColor)
    if (nextColor) {
      setProductColors(Object.fromEntries(products.map((product) => [product.id, nextColor])))
    } else {
      setProductColors(defaultProductColors(products))
    }
  }

  const selectProductColor = (productId, colorName) => {
    setSelectedFilterColor(null)
    setProductColors((current) => ({ ...current, [productId]: colorName }))
  }

  const clearFilters = () => {
    setSelectedSize('XS')
    setSelectedPets([])
    setSelectedPrices([])
    setSelectedFilterColor(null)
    setProductColors(defaultProductColors(products))
  }

  return (
    <main className="min-h-screen bg-[#F3EFE6] px-5 pt-[12.5rem] pb-20 text-[#1B2A22] sm:px-8 md:px-10">
      <div className="mx-auto max-w-[1480px]">
        <header className="mb-9 flex flex-wrap items-end justify-between gap-5 border-b border-[#1B2A22]/15 pb-6 md:mb-12">
          <h1 className="font-display text-5xl font-medium leading-none tracking-[-0.035em] sm:text-6xl">
            Indoor Plants
          </h1>

          <label className="flex items-center gap-3 font-sans text-[10px] font-medium tracking-[0.15em] sm:text-xs">
            <span className="whitespace-nowrap">SORT BY</span>
            <select
              aria-label="Sort products"
              className="min-w-28 cursor-pointer appearance-none bg-transparent py-2 pr-5 font-sans text-xs tracking-wide outline-none"
              onChange={(event) => setSortBy(event.target.value)}
              style={{
                backgroundImage:
                  `url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27${theme === 'dark' ? '%23F3EFE6' : '%231B2A22'}%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E")`,
                backgroundPosition: 'right center',
                backgroundRepeat: 'no-repeat',
              }}
              value={sortBy}
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </label>
        </header>

        <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] xl:gap-16">
          <aside aria-label="Product filters">
            <div className="flex items-center justify-between border-b border-[#1B2A22]/15 pb-4">
              <h2 className="font-sans text-xs font-semibold tracking-[0.16em]">FILTERS</h2>
              <button
                className="font-sans text-[10px] tracking-wide underline decoration-[#1B2A22]/40 underline-offset-4 transition-opacity hover:opacity-60"
                onClick={clearFilters}
                type="button"
              >
                CLEAR ALL
              </button>
            </div>

            <FilterSection title="PLANT SIZE">
              <fieldset className="space-y-3">
                <legend className="sr-only">Choose a plant size</legend>
                {sizes.map((size) => (
                  <label
                    className="flex cursor-pointer items-center justify-between gap-2 font-sans text-xs"
                    key={size.id}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <input
                        checked={selectedSize === size.id}
                        className="size-3.5 shrink-0 accent-[#1B2A22]"
                        name="plant-size"
                        onChange={() => setSelectedSize(size.id)}
                        type="radio"
                        value={size.id}
                      />
                      <span className="truncate">{size.label}</span>
                    </span>
                    <span className="shrink-0 text-[#1B2A22]/70">{formatPrice(size.price)}</span>
                  </label>
                ))}
              </fieldset>
            </FilterSection>

            <FilterSection title="POT COLOR">
              <div className="grid grid-cols-5 gap-x-3 gap-y-3">
                {potColors.map((color) => (
                  <button
                    aria-label={`Set all pots to ${color.name}`}
                    aria-pressed={selectedFilterColor === color.name}
                    className="size-7 rounded-full border border-[#1B2A22]/15 transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A22]"
                    key={color.name}
                    onClick={() => selectFilterColor(color.name)}
                    style={{
                      backgroundColor: color.hex,
                      boxShadow:
                        selectedFilterColor === color.name
                          ? '0 0 0 2px #F3EFE6, 0 0 0 3px #1B2A22'
                          : undefined,
                    }}
                    title={color.name}
                    type="button"
                  />
                ))}
              </div>
              {selectedFilterColor && (
                <p className="mt-3 font-sans text-[11px] text-[#1B2A22]/70">{selectedFilterColor}</p>
              )}
            </FilterSection>

            <FilterSection title="PET-FRIENDLY">
              <fieldset className="space-y-3">
                <legend className="sr-only">Filter by pet-friendly status</legend>
                {[
                  { label: 'Yes', value: true },
                  { label: 'No', value: false },
                ].map((option) => (
                  <label className="flex cursor-pointer items-center gap-2.5 font-sans text-xs" key={option.label}>
                    <input
                      checked={selectedPets.includes(option.value)}
                      className="size-3.5 accent-[#1B2A22]"
                      onChange={() => toggleValue(setSelectedPets, option.value)}
                      type="checkbox"
                    />
                    {option.label}
                  </label>
                ))}
              </fieldset>
            </FilterSection>

            <FilterSection title="PRICE">
              <fieldset className="space-y-3">
                <legend className="sr-only">Filter by price</legend>
                {priceOptions.map((option) => (
                  <label className="flex cursor-pointer items-center gap-2.5 font-sans text-xs" key={option.value}>
                    <input
                      checked={selectedPrices.includes(option.value)}
                      className="size-3.5 accent-[#1B2A22]"
                      onChange={() => toggleValue(setSelectedPrices, option.value)}
                      type="checkbox"
                    />
                    {option.label}
                  </label>
                ))}
              </fieldset>
            </FilterSection>

            <button
              className="mt-6 w-full rounded-full border border-[#1B2A22]/50 px-4 py-3 font-sans text-[10px] font-semibold tracking-[0.16em] transition-colors hover:bg-[#1B2A22] hover:text-[#F3EFE6]"
              onClick={clearFilters}
              type="button"
            >
              CLEAR FILTERS
            </button>

            <button
              aria-expanded={sizeGuideOpen}
              className="mt-3 w-full rounded-full bg-[#1B2A22]/[0.07] px-4 py-3 font-sans text-[10px] font-semibold tracking-[0.16em] transition-colors hover:bg-[#1B2A22]/[0.12]"
              onClick={() => setSizeGuideOpen((open) => !open)}
              type="button"
            >
              SIZE GUIDE
            </button>
            {sizeGuideOpen && (
              <p className="mt-3 font-sans text-xs leading-relaxed text-[#1B2A22]/70">
                Our plant size guide is coming soon.
              </p>
            )}
          </aside>

          <section aria-label="Plant products">
            <p aria-live="polite" className="mb-4 font-sans text-xs text-[#1B2A22]/60">
              {isLoading ? 'Loading plants…' : `${visibleProducts.length} ${visibleProducts.length === 1 ? 'plant' : 'plants'}`}
            </p>
            {loadError ? (
              <p aria-live="polite" className="border-t border-[#1B2A22]/15 py-10 font-sans text-sm text-[#8A3D32]">
                {loadError}
              </p>
            ) : isLoading ? (
              <p className="border-t border-[#1B2A22]/15 py-10 font-display text-2xl">Gathering the collection…</p>
            ) : visibleProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-7">
                {visibleProducts.map((product) => {
                  const selectedColor =
                    potColors.find((color) => color.name === productColors[product.id]) ?? potColors[0]
                  const price = getProductPrice(product, selectedTier)

                  return (
                    <article className="min-w-0" key={product.id}>
                      <div
                        className="aspect-[4/5] overflow-hidden rounded-[1.25rem]"
                        style={{ backgroundColor: product.backdrop }}
                      >
                        <Link
                          aria-label={`View ${product.name}`}
                          className="block h-full w-full"
                          to={`/product/${product.slug}`}
                        >
                          <img
                            alt={product.name}
                            className="h-full w-full object-contain p-7 transition-transform duration-500 hover:scale-[1.03] sm:p-9"
                            loading="lazy"
                            src={product.image}
                          />
                        </Link>
                      </div>

                      <div className="mt-4 flex items-baseline justify-between gap-3">
                        <h2 className="font-display text-2xl font-medium leading-none">
                          <Link className="transition-opacity hover:opacity-70" to={`/product/${product.slug}`}>
                            {product.name}
                          </Link>
                        </h2>
                        <p className="shrink-0 font-sans text-sm">{formatPrice(price)}</p>
                      </div>
                      <p className="mt-2 font-sans text-[10px] tracking-[0.1em] text-[#1B2A22]/65">
                        PET-FRIENDLY: {product.petFriendly ? 'YES' : 'NO'}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="font-sans text-[11px] text-[#1B2A22]/75">{selectedColor.name}</p>
                        <div aria-label={`${product.name} pot colors`} className="flex items-center gap-1.5">
                          {potColors.map((color) => (
                            <button
                              aria-label={`${product.name}: ${color.name}`}
                              aria-pressed={selectedColor.name === color.name}
                              className="size-4 rounded-full border border-[#1B2A22]/15 transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A22]"
                              key={color.name}
                              onClick={() => selectProductColor(product.id, color.name)}
                              style={{
                                backgroundColor: color.hex,
                                boxShadow:
                                  selectedColor.name === color.name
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
            ) : (
              <p className="border-t border-[#1B2A22]/15 py-10 font-display text-2xl">
                No plants match these filters.
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}

export default Catalog
