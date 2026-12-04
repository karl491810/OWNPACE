import { useEffect, useState } from 'react'
import Header from './navbar/Header'
import Footer from './navbar/Footer'
import Home from './pages/Home'
import Inventory from './pages/Inventory'
import About from './pages/About'
import { requestCategories, requestProducts, sortProducts } from './products'

import './styles/App.css'

function App() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      requestProducts('', { signal: controller.signal }),
      requestCategories(controller.signal),
    ])
      .then(([items, categories]) => {
        setProducts(sortProducts(items))
        setCategories(categories)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(error.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [loadAttempt])

  function retry() {
    setLoadError('')
    setLoading(true)
    setLoadAttempt((attempt) => attempt + 1)
  }

  function saveProduct(product) {
    setProducts((current) => sortProducts([...current.filter((item) => item._id !== product._id), product]))
  }

  function removeProduct(id) {
    setProducts((current) => current.filter((product) => product._id !== id))
  }

  return (
    <>
      <Header />
      <main>
        <Home products={products} loading={loading} loadError={loadError} />
        <Inventory products={products} categories={categories} loading={loading} loadError={loadError}
          onRetry={retry} onSave={saveProduct} onRemove={removeProduct} />
        <About />
      </main>
      <Footer />
    </>
  )
}

export default App
