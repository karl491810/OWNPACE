const currency = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

export function formatPrice(price) {
  return currency.format(price)
}

export function sortProducts(products) {
  return [...products].sort((first, second) =>
    first.name.localeCompare(second.name) || first.sku.localeCompare(second.sku),
  )
}

async function request(path, { method = 'GET', product, signal } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    signal,
    ...(product && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    }),
  })
  if (response.status === 204) return
  const result = await response.json().catch(() => null)
  if (!response.ok || result === null) {
    throw new Error(result?.message || 'Could not reach the inventory. Try again.')
  }
  return result
}

export function requestProducts(path = '', options) {
  return request(`/products${path}`, options)
}

export function requestCategories(signal) {
  return request('/categories', { signal })
}

export function requestDatabase(signal) {
  return request('/database', { signal })
}
