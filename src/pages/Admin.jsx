import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../lib/api.js'

const orderStatuses = ['pending', 'paid', 'processing', 'shipped', 'delivered']
const statusStyles = {
  pending: 'bg-[#D8C7B6]/45 text-[#5D4636]',
  paid: 'bg-[#DFC8C4]/55 text-[#704942]',
  processing: 'bg-[#DFC8C4]/55 text-[#704942]',
  shipped: 'bg-[#B8C8B8]/55 text-[#294535]',
  delivered: 'bg-[#DCE0D5] text-[#294535]',
}

function formatPrice(price) {
  return `₹${Number(price).toLocaleString('en-IN')}`
}

function Admin() {
  const [stats, setStats] = useState(null)
  const [inventory, setInventory] = useState([])
  const [orders, setOrders] = useState([])
  const [drafts, setDrafts] = useState({})
  const [savingProductId, setSavingProductId] = useState('')
  const [updatingOrderId, setUpdatingOrderId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const fetchDashboard = useCallback(
    () =>
      Promise.all([
        apiRequest('/api/admin/stats'),
        apiRequest('/api/products'),
        apiRequest('/api/admin/orders'),
      ]),
    [],
  )

  useEffect(() => {
    let active = true
    fetchDashboard()
      .then(([statsResponse, productsResponse, ordersResponse]) => {
        if (!active) return
        setStats(statsResponse.stats)
        setInventory(productsResponse.products)
        setDrafts(
          Object.fromEntries(
            productsResponse.products.map((product) => [
              product.id,
              { stock: String(product.stock), basePrice: String(product.basePrice) },
            ]),
          ),
        )
        setOrders(ordersResponse.orders)
        setError('')
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load the admin dashboard.')
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [fetchDashboard])

  const updateOrderStatus = async (orderId, status) => {
    setUpdatingOrderId(orderId)
    setError('')
    setNotice('')
    try {
      const response = await apiRequest(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        body: { status },
      })
      setOrders((current) =>
        current.map((order) => (order.id === orderId ? { ...order, status: response.order.status } : order)),
      )
      setNotice('Order status updated.')
      try {
        const statsResponse = await apiRequest('/api/admin/stats')
        setStats(statsResponse.stats)
      } catch {
        setError('Order status updated, but the summary could not be refreshed.')
      }
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update this order.')
    } finally {
      setUpdatingOrderId('')
    }
  }

  const updateInventoryDraft = (productId, field, value) => {
    setDrafts((current) => ({
      ...current,
      [productId]: { ...current[productId], [field]: value },
    }))
  }

  const saveInventory = async (event, product) => {
    event.preventDefault()
    const draft = drafts[product.id]
    const stock = Number(draft.stock)
    const basePrice = Number(draft.basePrice)
    if (
      draft.stock.trim() === '' ||
      draft.basePrice.trim() === '' ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      !Number.isInteger(basePrice) ||
      basePrice < 1
    ) {
      setError('Stock must be a non-negative whole number and base price must be at least ₹1.')
      return
    }

    setSavingProductId(product.id)
    setError('')
    setNotice('')
    try {
      const response = await apiRequest(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: 'PATCH',
        body: { stock, basePrice },
      })
      setInventory((current) =>
        current.map((item) => (item.id === product.id ? { ...item, ...response.product } : item)),
      )
      setDrafts((current) => ({
        ...current,
        [product.id]: {
          stock: String(response.product.stock),
          basePrice: String(response.product.basePrice),
        },
      }))
      setNotice(`${product.name} inventory updated.`)
      try {
        const statsResponse = await apiRequest('/api/admin/stats')
        setStats(statsResponse.stats)
      } catch {
        setError('Inventory updated, but the summary could not be refreshed.')
      }
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update inventory.')
    } finally {
      setSavingProductId('')
    }
  }

  return (
    <main className="min-h-screen bg-[#F3EFE6] px-5 pt-36 pb-20 text-[#1B2A22] sm:px-8 md:px-10">
      <div className="mx-auto max-w-[1480px]">
        <p className="font-sans text-[10px] font-medium tracking-[0.18em] text-[#1B2A22]/55">
          PLANTORA · ADMIN
        </p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-5xl font-medium sm:text-6xl">Overview</h1>
          <p className="font-sans text-xs text-[#1B2A22]/55">Live store data</p>
        </div>

        {error && (
          <p aria-live="polite" className="mt-5 font-sans text-xs text-[#8A3D32]">
            {error}
          </p>
        )}
        {notice && (
          <p aria-live="polite" className="mt-3 font-sans text-xs text-[#1B2A22]/70">
            {notice}
          </p>
        )}

        {isLoading ? (
          <p className="mt-10 font-display text-2xl">Loading store data…</p>
        ) : (
          <>
            <section aria-label="Store summary" className="mt-9 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: 'Total Revenue', value: formatPrice(stats?.totalRevenue ?? 0) },
                { label: 'Orders', value: stats?.totalOrders ?? 0 },
                { label: 'Customers', value: stats?.totalCustomers ?? 0 },
                { label: 'Active Plants', value: stats?.activePlants ?? 0 },
              ].map((stat) => (
                <article
                  className="rounded-2xl border border-[#1B2A22]/12 bg-white/25 p-5 sm:p-6"
                  key={stat.label}
                >
                  <p className="font-sans text-[10px] font-medium tracking-[0.12em] text-[#1B2A22]/55">
                    {stat.label.toUpperCase()}
                  </p>
                  <p className="mt-4 font-display text-3xl font-medium sm:text-4xl">{stat.value}</p>
                </article>
              ))}
            </section>

            <section className="mt-12">
              <h2 className="font-display text-3xl sm:text-4xl">Inventory</h2>
              <div className="mt-5 overflow-x-auto border-y border-[#1B2A22]/15">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead>
                    <tr className="font-sans text-[10px] font-medium tracking-[0.12em] text-[#1B2A22]/50">
                      <th className="py-4 pr-5">PLANT</th>
                      <th className="py-4 pr-5">STOCK</th>
                      <th className="py-4 pr-5">BASE PRICE</th>
                      <th className="py-4 pr-5">STATUS</th>
                      <th className="py-4">ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map((product) => (
                      <tr className="border-t border-[#1B2A22]/10 font-sans text-sm" key={product.id}>
                        <td className="py-4 pr-5 font-medium">{product.name}</td>
                        <td className="py-4 pr-5">
                          <label className="sr-only" htmlFor={`stock-${product.id}`}>Stock for {product.name}</label>
                          <input
                            className="w-20 rounded border border-[#1B2A22]/20 bg-white/30 px-2 py-1"
                            id={`stock-${product.id}`}
                            min="0"
                            onChange={(event) => updateInventoryDraft(product.id, 'stock', event.target.value)}
                            type="number"
                            value={drafts[product.id]?.stock ?? product.stock}
                          />
                        </td>
                        <td className="py-4 pr-5">
                          <label className="sr-only" htmlFor={`price-${product.id}`}>
                            Base price for {product.name}
                          </label>
                          <input
                            className="w-28 rounded border border-[#1B2A22]/20 bg-white/30 px-2 py-1"
                            id={`price-${product.id}`}
                            min="1"
                            onChange={(event) =>
                              updateInventoryDraft(product.id, 'basePrice', event.target.value)
                            }
                            type="number"
                            value={drafts[product.id]?.basePrice ?? product.basePrice}
                          />
                        </td>
                        <td className="py-4 pr-5">
                          <span
                            className={`rounded-full px-3 py-1 text-[10px] ${
                              product.stock > 0
                                ? 'bg-[#B8C8B8]/50 text-[#294535]'
                                : 'bg-[#D8C7B6]/45 text-[#5D4636]'
                            }`}
                          >
                            {product.stock > 0 ? 'In stock' : 'Out of stock'}
                          </span>
                        </td>
                        <td className="py-4">
                          <button
                            className="rounded-full border border-[#1B2A22]/30 px-4 py-2 text-[10px] font-medium tracking-wide transition-opacity hover:opacity-65 disabled:opacity-40"
                            disabled={Boolean(savingProductId)}
                            onClick={(event) => saveInventory(event, product)}
                            type="button"
                          >
                            {savingProductId === product.id ? 'SAVING' : 'SAVE'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mt-12">
              <h2 className="font-display text-3xl sm:text-4xl">Orders</h2>
              <div className="mt-5 overflow-x-auto border-y border-[#1B2A22]/15">
                <table className="w-full min-w-[1040px] border-collapse text-left">
                  <thead>
                    <tr className="font-sans text-[10px] font-medium tracking-[0.12em] text-[#1B2A22]/50">
                      <th className="py-4 pr-5">ORDER</th>
                      <th className="py-4 pr-5">CUSTOMER</th>
                      <th className="py-4 pr-5">ITEMS</th>
                      <th className="py-4 pr-5">DATE</th>
                      <th className="py-4 pr-5">TOTAL</th>
                      <th className="py-4">STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr className="border-t border-[#1B2A22]/10 font-sans text-sm" key={order.id}>
                        <td className="py-4 pr-5 font-medium">{order.id}</td>
                        <td className="py-4 pr-5">
                          <p>{order.customerName}</p>
                          <p className="mt-1 text-[11px] text-[#1B2A22]/55">{order.customerEmail}</p>
                        </td>
                        <td className="py-4 pr-5">
                          {order.items.map((item) => (
                            <p className="text-xs" key={item.id}>
                              {item.name} · {item.size} · Qty {item.quantity}
                            </p>
                          ))}
                        </td>
                        <td className="py-4 pr-5">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                        <td className="py-4 pr-5">{formatPrice(order.totalAmount)}</td>
                        <td className="py-4">
                          <label className="sr-only" htmlFor={`status-${order.id}`}>
                            Status for order {order.id}
                          </label>
                          <select
                            className={`rounded-full px-3 py-2 font-sans text-[10px] capitalize outline-none ${
                              statusStyles[order.status] ?? 'bg-white/50'
                            }`}
                            disabled={Boolean(updatingOrderId)}
                            id={`status-${order.id}`}
                            onChange={(event) => updateOrderStatus(order.id, event.target.value)}
                            value={order.status}
                          >
                            {orderStatuses.map((status) => (
                              <option key={status} value={status}>{status}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td className="py-6 font-sans text-sm text-[#1B2A22]/60" colSpan="6">
                          No orders have been placed yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  )
}

export default Admin
