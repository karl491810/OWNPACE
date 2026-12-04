import { useEffect, useState } from 'react'
import { requestDatabase } from '../products'
import '../styles/Database.css'

function SchemaTable({ schema }) {
  return (
    <section className="db-panel">
      <h3>Schema validation</h3>
      <table>
        <thead><tr><th scope="col">Field</th><th scope="col">BSON type</th><th scope="col">Rules</th></tr></thead>
        <tbody>
          {Object.entries(schema.properties).map(([field, rule]) => (
            <tr key={field}>
              <th scope="row"><code>{field}</code></th>
              <td>{[rule.bsonType].flat().join(' / ')}</td>
              <td>{rule.enum?.join(', ') ?? [
                rule.pattern && 'Uppercase SKU, 3–24 characters',
                rule.maxLength && `${rule.minLength}–${rule.maxLength} characters`,
                rule.maximum !== undefined && `${rule.minimum}–${rule.maximum.toLocaleString('en-PH')}`,
                field === '_id' && 'Primary identifier',
              ].filter(Boolean).join(' · ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function CollectionDetails({ collection }) {
  const { name, schema, documents, indexes, count } = collection
  const fields = Object.keys(schema.properties).filter((field) => name !== 'products' || field !== '_id')
  return (
    <div className="db-details">
      <div className="db-collection-heading">
        <h2>{name}</h2>
        <span>{count} {count === 1 ? 'document' : 'documents'} · {indexes.length} indexes</span>
      </div>
      <div className="db-model">
        <SchemaTable schema={schema} />
        <section className="db-panel db-indexes">
          <h3>Indexes</h3>
          <ul>{indexes.map((index) => (
            <li key={index.name}><code>{index.name}</code><span>{index.unique || index.name === '_id_' ? 'Unique' : 'Standard'}</span></li>
          ))}</ul>
          <h3>Product categories</h3>
          <p><code>products.category</code> stores the name listed in <code>categories.name</code>.</p>
        </section>
      </div>
      <section className="db-panel">
        <h3>Documents</h3>
        <table>
          <thead><tr>{fields.map((field) => <th scope="col" key={field}>{field}</th>)}</tr></thead>
          <tbody>{documents.map((doc) => (
            <tr key={doc._id}>{fields.map((field) => <td key={field}>{doc[field]}</td>)}</tr>
          ))}</tbody>
        </table>
        {!documents.length && <p className="db-empty">This collection is empty.</p>}
        {count > documents.length && <p className="db-empty">Showing {documents.length} of {count} documents.</p>}
      </section>
    </div>
  )
}

export default function Database() {
  const [overview, setOverview] = useState(null)
  const [active, setActive] = useState('products')
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    requestDatabase(controller.signal)
      .then(setOverview)
      .catch((error) => {
        if (!controller.signal.aborted) setError(error.message)
      })
    return () => controller.abort()
  }, [revision])

  return (
    <div className="db-page">
      <header className="db-header">
        <a href="/#inventory">OWNPACE.</a>
        <a href="/#inventory">Back to inventory</a>
      </header>
      <main className="db-main">
        <div className="db-main-heading">
          <div>
            <h1>Database dashboard</h1>
            {overview && <p><strong>MongoDB</strong><span> / </span><code>{overview.database}</code></p>}
          </div>
          <button type="button" onClick={() => { setError(''); setRevision(revision + 1) }}>Refresh</button>
        </div>
        {error && <p className="db-error" role="alert">{error}</p>}
        {!overview && !error && <p role="status">Loading collections…</p>}
        {overview && (
          <div className="db-grid">
            <nav aria-label="Collections" className="db-nav">
              <h2>Collections</h2>
              {overview.collections.map(({ name, count }) => (
                <button type="button" key={name} aria-pressed={active === name} onClick={() => setActive(name)}>
                  <code>{name}</code><span>{count}</span>
                </button>
              ))}
            </nav>
            <CollectionDetails collection={overview.collections.find(({ name }) => name === active)} />
          </div>
        )}
      </main>
    </div>
  )
}
