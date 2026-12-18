import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/hooks.js'
import { apiRequest } from '../lib/api.js'

const tabs = [
  { id: 'profile', label: 'Profile Info' },
  { id: 'addresses', label: 'Saved Addresses' },
  { id: 'orders', label: 'Order History' },
]

const emptyAddress = {
  fullName: '',
  phone: '',
  line1: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: false,
}

const orderStatusStyles = {
  pending: 'bg-[#D8C7B6]/45 text-[#5D4636]',
  paid: 'bg-[#DFC8C4]/55 text-[#704942]',
  processing: 'bg-[#DFC8C4]/55 text-[#704942]',
  shipped: 'bg-[#B8C8B8]/55 text-[#294535]',
  delivered: 'bg-[#DCE0D5] text-[#294535]',
}

function formatPrice(price) {
  return `₹${price.toLocaleString('en-IN')}`
}

function Account() {
  const { user, updateUser } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedTab = searchParams.get('tab')
  const initialTab = tabs.some((tab) => tab.id === requestedTab) ? requestedTab : 'profile'
  const [activeTab, setActiveTab] = useState(initialTab)
  const [profile, setProfile] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '' })
  const [addresses, setAddresses] = useState([])
  const [orders, setOrders] = useState([])
  const [addressForm, setAddressForm] = useState(emptyAddress)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    const endpoint =
      activeTab === 'orders'
        ? '/api/orders/my-orders'
        : `/api/account/${activeTab === 'profile' ? 'profile' : activeTab}`

    apiRequest(endpoint)
      .then((response) => {
        if (!active) return
        if (activeTab === 'profile') {
          setProfile(response.profile)
        } else if (activeTab === 'addresses') {
          setAddresses(response.addresses)
        } else {
          setOrders(response.orders)
        }
        setError('')
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load account details.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [activeTab])

  const chooseTab = (tabId) => {
    setActiveTab(tabId)
    setSearchParams({ tab: tabId }, { replace: true })
    setIsLoading(true)
    setError('')
    setNotice('')
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    setError('')
    setNotice('')
    try {
      const response = await apiRequest('/api/account/profile', {
        method: 'PUT',
        body: { name: profile.name, phone: profile.phone || null },
      })
      setProfile(response.profile)
      updateUser(response.profile)
      setNotice('Your profile has been updated.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to update your profile.')
    } finally {
      setIsSaving(false)
    }
  }

  const addAddress = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    setError('')
    setNotice('')
    try {
      const response = await apiRequest('/api/account/addresses', {
        method: 'POST',
        body: addressForm,
      })
      setAddresses((current) => [...current, response.address])
      setAddressForm(emptyAddress)
      setNotice('Your address has been saved.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save this address.')
    } finally {
      setIsSaving(false)
    }
  }

  const deleteAddress = async (addressId) => {
    setError('')
    setNotice('')
    try {
      await apiRequest(`/api/account/addresses/${encodeURIComponent(addressId)}`, { method: 'DELETE' })
      const response = await apiRequest('/api/account/addresses')
      setAddresses(response.addresses)
      setNotice('Your address has been removed.')
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to remove this address.')
    }
  }

  return (
    <main className="min-h-[75vh] bg-[#F3EFE6] px-5 pt-36 pb-20 text-[#1B2A22] sm:px-8 md:px-10">
      <div className="mx-auto max-w-[1280px]">
        <p className="font-sans text-[10px] font-medium tracking-[0.18em] text-[#1B2A22]/55">YOUR PLANTORA</p>
        <h1 className="mt-4 font-display text-5xl font-medium sm:text-6xl">My Account</h1>

        <div className="mt-10 grid gap-10 md:grid-cols-[220px_minmax(0,1fr)] md:gap-16">
          <nav aria-label="Account sections" className="flex gap-2 overflow-x-auto md:flex-col md:gap-0">
            {tabs.map((tab) => (
              <button
                aria-current={activeTab === tab.id ? 'page' : undefined}
                className={`shrink-0 border-b px-1 py-3 text-left font-sans text-xs transition-colors md:border-b-0 md:border-l md:px-4 ${
                  activeTab === tab.id
                    ? 'border-[#1B2A22] font-medium text-[#1B2A22]'
                    : 'border-transparent text-[#1B2A22]/55 hover:text-[#1B2A22]'
                }`}
                key={tab.id}
                onClick={() => chooseTab(tab.id)}
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <section aria-live="polite" className="min-h-64 border-t border-[#1B2A22]/15 pt-6 md:border-t-0 md:pt-0">
            {isLoading ? (
              <p className="font-display text-2xl">Loading your account…</p>
            ) : (
              <>
                {error && <p className="mb-5 font-sans text-xs text-[#8A3D32]">{error}</p>}
                {notice && <p className="mb-5 font-sans text-xs text-[#1B2A22]/70">{notice}</p>}

                {activeTab === 'profile' && (
                  <div>
                    <h2 className="font-display text-3xl">Profile Info</h2>
                    <form className="mt-6 max-w-xl space-y-4" onSubmit={saveProfile}>
                      <label className="block font-sans text-xs">
                        Name
                        <input
                          autoComplete="name"
                          className="mt-2 h-11 w-full rounded-lg border border-[#1B2A22]/20 bg-white/25 px-3 outline-none focus:border-[#1B2A22]/60"
                          onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
                          required
                          value={profile.name}
                        />
                      </label>
                      <label className="block font-sans text-xs">
                        Email
                        <input
                          className="mt-2 h-11 w-full rounded-lg border border-[#1B2A22]/10 bg-[#1B2A22]/[0.03] px-3 text-[#1B2A22]/60"
                          readOnly
                          value={profile.email}
                        />
                      </label>
                      <label className="block font-sans text-xs">
                        Phone
                        <input
                          autoComplete="tel"
                          className="mt-2 h-11 w-full rounded-lg border border-[#1B2A22]/20 bg-white/25 px-3 outline-none focus:border-[#1B2A22]/60"
                          onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))}
                          value={profile.phone ?? ''}
                        />
                      </label>
                      <button
                        className="rounded-full bg-[#1B2A22] px-6 py-3 font-sans text-[10px] font-semibold tracking-[0.15em] text-[#F3EFE6] disabled:opacity-50"
                        disabled={isSaving}
                        type="submit"
                      >
                        {isSaving ? 'SAVING' : 'SAVE PROFILE'}
                      </button>
                    </form>
                  </div>
                )}

                {activeTab === 'addresses' && (
                  <div>
                    <h2 className="font-display text-3xl">Saved Addresses</h2>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {addresses.map((address) => (
                        <article className="rounded-xl border border-[#1B2A22]/15 p-4" key={address.id}>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-sans text-sm font-medium">{address.fullName}</p>
                              <p className="mt-2 font-sans text-xs leading-5 text-[#1B2A22]/70">
                                {address.line1}<br />
                                {address.city}, {address.state} {address.pincode}<br />
                                {address.phone}
                              </p>
                            </div>
                            <button
                              aria-label={`Remove address for ${address.fullName}`}
                              className="inline-flex size-8 shrink-0 items-center justify-center text-[#1B2A22]/55 hover:text-[#8A3D32]"
                              onClick={() => deleteAddress(address.id)}
                              type="button"
                            >
                              <Trash2 aria-hidden="true" size={15} />
                            </button>
                          </div>
                          {address.isDefault && (
                            <span className="mt-3 inline-block font-sans text-[9px] font-medium tracking-[0.12em]">
                              DEFAULT ADDRESS
                            </span>
                          )}
                        </article>
                      ))}
                    </div>
                    {addresses.length === 0 && (
                      <p className="mt-5 font-sans text-sm text-[#1B2A22]/60">You haven&apos;t saved an address yet.</p>
                    )}

                    <form className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-2" onSubmit={addAddress}>
                      <h3 className="font-display text-2xl sm:col-span-2">Add an address</h3>
                      {[
                        ['fullName', 'Full name', 'name'],
                        ['phone', 'Phone', 'tel'],
                        ['line1', 'Address line', 'street-address'],
                        ['city', 'City', 'address-level2'],
                        ['state', 'State', 'address-level1'],
                        ['pincode', 'Pincode', 'postal-code'],
                      ].map(([field, label, autoComplete]) => (
                        <label className="font-sans text-xs" htmlFor={`address-${field}`} key={field}>
                          {label}
                          <input
                            autoComplete={autoComplete}
                            className="mt-2 h-11 w-full rounded-lg border border-[#1B2A22]/20 bg-white/25 px-3 outline-none focus:border-[#1B2A22]/60"
                            id={`address-${field}`}
                            onChange={(event) =>
                              setAddressForm((current) => ({ ...current, [field]: event.target.value }))
                            }
                            required
                            value={addressForm[field]}
                          />
                        </label>
                      ))}
                      <label className="flex items-center gap-2 font-sans text-xs sm:col-span-2">
                        <input
                          checked={addressForm.isDefault}
                          className="accent-[#1B2A22]"
                          onChange={(event) =>
                            setAddressForm((current) => ({ ...current, isDefault: event.target.checked }))
                          }
                          type="checkbox"
                        />
                        Make this my default address
                      </label>
                      <button
                        className="w-fit rounded-full border border-[#1B2A22]/35 px-5 py-3 font-sans text-[10px] font-semibold tracking-[0.15em] disabled:opacity-50 sm:col-span-2"
                        disabled={isSaving}
                        type="submit"
                      >
                        {isSaving ? 'SAVING' : 'SAVE ADDRESS'}
                      </button>
                    </form>
                  </div>
                )}

                {activeTab === 'orders' && (
                  <div>
                    <h2 className="font-display text-3xl">Order History</h2>
                    {orders.length ? (
                      <div className="mt-5 space-y-4">
                        {orders.map((order) => (
                          <article className="rounded-xl border border-[#1B2A22]/15 p-4 sm:p-5" key={order.id}>
                            <div className="flex flex-wrap items-baseline justify-between gap-3">
                              <p className="font-sans text-xs font-medium">ORDER {order.id}</p>
                              <span
                                className={`rounded-full px-3 py-1 font-sans text-[10px] capitalize ${
                                  orderStatusStyles[order.status] ?? 'bg-[#1B2A22]/10 text-[#1B2A22]'
                                }`}
                              >
                                {order.status}
                              </span>
                            </div>
                            <p className="mt-2 font-sans text-[11px] text-[#1B2A22]/60">
                              {new Date(order.createdAt).toLocaleDateString('en-IN')}
                            </p>
                            <ul className="mt-4 space-y-2 border-t border-[#1B2A22]/10 pt-3">
                              {order.items.map((item) => (
                                <li className="flex justify-between gap-3 font-sans text-xs" key={item.id}>
                                  <span>{item.name} · {item.size} · Qty {item.quantity}</span>
                                  <span className="shrink-0">{formatPrice(item.unitPrice * item.quantity)}</span>
                                </li>
                              ))}
                            </ul>
                            <p className="mt-4 text-right font-sans text-sm font-medium">
                              Total {formatPrice(order.totalAmount)}
                            </p>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-5 font-sans text-sm text-[#1B2A22]/60">Your orders will appear here after checkout.</p>
                    )}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}

export default Account
