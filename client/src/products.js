const currency = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

export function formatPrice(price) {
  return currency.format(price)
}

export function sortProducts(products) {
  return [...products].sort((first, second) =>
    first.name.localeCompare(second.name) || first.sku.localeCompare(second.sku),
  )
}

export async function requestProducts(path = '', { method = 'GET', product, signal } = {}) {
  const response = await fetch(`/api/products${path}`, {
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
