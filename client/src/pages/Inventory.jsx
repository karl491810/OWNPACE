import { useRef, useState } from 'react'
import { formatPrice, requestProducts } from '../products'
import '../styles/Inventory.css'

const categories = ['Tops', 'Outerwear', 'Bottoms', 'Accessories']
const emptyForm = { name: '', sku: '', category: '', price: '', stock: '' }

function Inventory({ products, loading, loadError, onRetry, onSave, onRemove }) {
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const nameInput = useRef(null)

  function resetForm() {
    setEditingId(null)
    setForm(emptyForm)
  }

  function edit(product) {
    setEditingId(product._id)
    setForm(product)
    setDeleting(null)
    setNotice('')
    setError('')
    nameInput.current.focus()
  }

  function change(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    const { name, sku, category, price, stock } = form
    try {
      const product = await requestProducts(editingId ? `/${editingId}` : '', {
        method: editingId ? 'PUT' : 'POST',
        product: { name, sku, category, price: Number(price), stock: Number(stock) },
      })
      onSave(product)
      setNotice(`${product.name} ${editingId ? 'updated' : 'added'}.`)
      resetForm()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await requestProducts(`/${deleting._id}`, { method: 'DELETE' })
      onRemove(deleting._id)
      if (deleting._id === editingId) resetForm()
      setNotice(`${deleting.name} deleted.`)
      setDeleting(null)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section id="inventory" className="inventory">
      <div className="inventory-content">
        <div className="inventory-heading">
          <h2>Product inventory</h2>
          <p>Manage the products and stock shown in the OWNPACE catalog.</p>
        </div>

        {loadError && (
          <div className="inventory-error" role="alert">
            {loadError} <button type="button" onClick={onRetry}>Try again</button>
          </div>
        )}
        {notice && <p className="inventory-notice" role="status">{notice}</p>}
        {error && <p className="inventory-error" role="alert">{error}</p>}

        <div className="inventory-layout">
          <form className="inventory-panel product-form" onSubmit={save}>
            <h3>{editingId ? 'Edit product' : 'Add a product'}</h3>
            <fieldset disabled={busy || loading || Boolean(loadError) || Boolean(deleting)}>
              <label>Product name
                <input name="name" value={form.name} onChange={change} placeholder="Everyday Box Tee"
                  maxLength={80} required ref={nameInput} />
              </label>
              <label>SKU
                <input name="sku" value={form.sku} onChange={change} placeholder="OP-TEE-001"
                  pattern="[A-Za-z0-9][A-Za-z0-9\\-]{2,23}" title="3–24 letters, digits, or hyphens" required />
              </label>
              <div className="category-field">
                <label htmlFor="product-category">Category</label>
                <select id="product-category" name="category" value={form.category} onChange={change} required>
                  <option value="">Choose category</option>
                  {categories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </div>
              <div className="inventory-fields">
                <label>Price (₱)
                  <input type="number" name="price" value={form.price} onChange={change}
                    min="0.01" max="999999.99" step="0.01" placeholder="0.00" required />
                </label>
                <label>Stock
                  <input type="number" name="stock" value={form.stock} onChange={change}
                    min="0" max="999999" step="1" placeholder="0" required />
                </label>
              </div>
              <div className="inventory-actions">
                <button className="primary" type="submit">{editingId ? 'Save changes' : 'Add product'}</button>
                {editingId && <button type="button" onClick={resetForm}>Cancel</button>}
              </div>
            </fieldset>
          </form>

          <div className="inventory-panel inventory-list">
            <div className="inventory-list-heading">
              <h3>Products</h3>
              <span>{products.length} {products.length === 1 ? 'product' : 'products'}</span>
            </div>
            {deleting && (
              <div className="inventory-confirm">
                <p>Delete <strong>{deleting.name}</strong> from the catalog?</p>
                <div className="inventory-actions">
                  <button className="danger" type="button" onClick={remove} disabled={busy}>Confirm delete</button>
                  <button type="button" onClick={() => setDeleting(null)} disabled={busy}>Keep product</button>
                </div>
              </div>
            )}
            {loading && <p className="inventory-empty" role="status">Loading inventory…</p>}
            {!loading && !loadError && !products.length && <p className="inventory-empty">Add your first product to start the catalog.</p>}
            {products.length > 0 && (
              <div className="inventory-table">
                <table aria-label="Products">
                  <thead><tr><th scope="col">Product</th><th scope="col">Price</th><th scope="col">Stock</th><th scope="col">Actions</th></tr></thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product._id}>
                        <th scope="row">
                          <strong>{product.name}</strong>
                          <span>{product.sku} · {product.category}</span>
                        </th>
                        <td>{formatPrice(product.price)}</td>
                        <td>{product.stock}</td>
                        <td>
                          <div className="inventory-actions row-actions">
                            <button type="button" onClick={() => edit(product)} disabled={busy || Boolean(deleting)}
                              aria-label={`Edit ${product.name}`}>Edit</button>
                            <button type="button" onClick={() => {
                              setDeleting(product)
                              setNotice('')
                              setError('')
                            }} disabled={busy || Boolean(deleting)}
                              aria-label={`Delete ${product.name}`}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Inventory
