import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CartContext } from './contexts.js'
import { useAuth } from './hooks.js'
import { apiRequest } from '../lib/api.js'
import { potColors } from '../data/products.js'

const emptyCart = { items: [], subtotal: 0, count: 0 }

function responseCart(response) {
  if (!response?.cart || !Array.isArray(response.cart.items)) {
    throw new Error('The API returned an invalid cart.')
  }
  return response.cart
}

async function fetchCart() {
  return responseCart(await apiRequest('/api/cart'))
}

export function CartProvider({ children }) {
  const { user, isLoading: isAuthLoading } = useAuth()
  const ownerKey = user?.id ?? 'guest'
  const [cartRecord, setCartRecord] = useState({ ownerKey: null, cart: emptyCart })
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isRequestPending, setIsRequestPending] = useState(true)
  const [cartError, setCartError] = useState('')
  const requestVersion = useRef(0)
  const cart = cartRecord.ownerKey === ownerKey ? cartRecord.cart : emptyCart
  const isCartLoading = isAuthLoading || isRequestPending || cartRecord.ownerKey !== ownerKey

  useEffect(() => {
    if (isAuthLoading) return
    let active = true
    const version = ++requestVersion.current
    fetchCart()
      .then((currentCart) => {
        if (!active || version !== requestVersion.current) return
        setCartRecord({ ownerKey, cart: currentCart })
        setCartError('')
      })
      .catch((error) => {
        if (!active || version !== requestVersion.current) return
        setCartError(error instanceof Error ? error.message : 'Unable to load your cart.')
        setCartRecord((current) =>
          current.ownerKey === ownerKey ? current : { ownerKey, cart: emptyCart },
        )
      })
      .finally(() => {
        if (active && version === requestVersion.current) setIsRequestPending(false)
      })

    return () => {
      active = false
      if (requestVersion.current === version) requestVersion.current += 1
    }
  }, [isAuthLoading, ownerKey])

  const refreshCart = useCallback(async () => {
    if (isAuthLoading) return
    const version = ++requestVersion.current
    setIsRequestPending(true)
    try {
      const currentCart = await fetchCart()
      if (version === requestVersion.current) {
        setCartRecord({ ownerKey, cart: currentCart })
        setCartError('')
      }
      return currentCart
    } catch (error) {
      if (version === requestVersion.current) {
        setCartError(error instanceof Error ? error.message : 'Unable to load your cart.')
      }
      throw error
    } finally {
      if (version === requestVersion.current) setIsRequestPending(false)
    }
  }, [isAuthLoading, ownerKey])

  const mutateCart = useCallback(
    async (path, options) => {
      const version = ++requestVersion.current
      setIsRequestPending(true)
      setCartError('')
      try {
        const updatedCart = responseCart(await apiRequest(path, options))
        if (version === requestVersion.current) {
          setCartRecord({ ownerKey, cart: updatedCart })
        }
        return updatedCart
      } catch (error) {
        if (version === requestVersion.current) {
          setCartError(error instanceof Error ? error.message : 'Unable to update your cart.')
        }
        throw error
      } finally {
        if (version === requestVersion.current) setIsRequestPending(false)
      }
    },
    [ownerKey],
  )

  const addToCart = useCallback(
    async (product, size, potColor, quantity) => {
      if (!product?.id || !size?.id || !Number.isInteger(quantity) || quantity < 1) {
        throw new Error('Choose a plant, size, and valid quantity before adding it to your cart.')
      }

      const selectedColor =
        typeof potColor === 'string' ? potColors.find((color) => color.name === potColor) : potColor
      if (!selectedColor?.name || !selectedColor.hex) {
        throw new Error('Choose a valid pot color before adding this plant.')
      }

      const updatedCart = await mutateCart('/api/cart', {
        method: 'POST',
        body: {
          productId: product.id,
          size: size.id,
          potColor: selectedColor.name,
          quantity,
        },
      })
      setIsCartOpen(true)
      return updatedCart
    },
    [mutateCart],
  )

  const removeFromCart = useCallback(
    async (itemId) => mutateCart(`/api/cart/${encodeURIComponent(itemId)}`, { method: 'DELETE' }),
    [mutateCart],
  )

  const updateQuantity = useCallback(
    async (itemId, quantity) => {
      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error('Cart quantity must be a positive whole number.')
      }
      return mutateCart(`/api/cart/${encodeURIComponent(itemId)}`, {
        method: 'PATCH',
        body: { quantity },
      })
    },
    [mutateCart],
  )

  const clearCart = useCallback(
    async () => mutateCart('/api/cart', { method: 'DELETE' }),
    [mutateCart],
  )

  const openCart = useCallback(() => setIsCartOpen(true), [])
  const closeCart = useCallback(() => setIsCartOpen(false), [])
  const clearCartError = useCallback(() => setCartError(''), [])

  const value = useMemo(
    () => ({
      items: cart.items,
      itemCount: cart.count,
      subtotal: cart.subtotal,
      isCartOpen,
      isCartLoading,
      cartError,
      clearCartError,
      refreshCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      openCart,
      closeCart,
    }),
    [
      cart,
      isCartOpen,
      isCartLoading,
      cartError,
      clearCartError,
      refreshCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      openCart,
      closeCart,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
