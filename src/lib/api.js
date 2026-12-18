const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest(path, options = {}) {
  const { body, headers: suppliedHeaders, ...requestOptions } = options
  const headers = new Headers(suppliedHeaders)
  const request = {
    ...requestOptions,
    credentials: 'include',
    headers,
  }

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
    request.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(`${apiBaseUrl}${path}`, request)
  } catch (error) {
    throw new ApiError(
      error instanceof Error ? `Cannot reach the Plantora API: ${error.message}` : 'Cannot reach the Plantora API.',
    )
  }

  const responseText = await response.text()
  let payload = null
  if (responseText) {
    try {
      payload = JSON.parse(responseText)
    } catch {
      if (response.ok) throw new ApiError('The API returned an invalid response.', response.status)
      payload = { error: responseText.slice(0, 300) }
    }
  }

  if (!response.ok) {
    throw new ApiError(payload?.error || payload?.message || `Request failed with status ${response.status}.`, response.status)
  }

  return payload
}

export function normalizeProduct(product) {
  if (!product?.id || !product.slug || !product.imageUrl || !product.backdropHex) {
    throw new ApiError('The API returned incomplete plant data.')
  }

  return {
    ...product,
    image: product.imageUrl,
    backdrop: product.backdropHex,
    detailBackdrop: `${product.backdropHex}40`,
    care: Array.isArray(product.careTips) ? product.careTips : [],
  }
}
