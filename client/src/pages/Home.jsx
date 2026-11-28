import '../styles/Home.css'
import { formatPrice } from '../products'

function Home({ products, loading, loadError }) {
  return (
    <>

      <section className="hero" id="home">

        <div className="hero-content">
          <p className="hero-label">NEW COLLECTION 2026</p>

          <h1>BUILT DIFFERENT.</h1>

          <p>
            Streetwear for those who move differently.
          </p>

          <a href="#shop" className="shop-button">
            SHOP NOW
          </a>
        </div>

      </section>

      <section className="featured" id="shop">

        <h2>NEW ARRIVALS</h2>

        {loading && <p>Loading products…</p>}
        {loadError && <p>{loadError}</p>}
        {!loading && !loadError && products.length === 0 && <p>No products are listed yet.</p>}
        <ul className="product-grid" aria-label="Shop products">
          {products.map((product) => (
            <li className="product-card" key={product._id}>
              <span>{product.category}</span>
              <h3>{product.name}</h3>
              <strong>{formatPrice(product.price)}</strong>
              <span>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span>
            </li>
          ))}
        </ul>

      </section>

    </>
  )
}

export default Home
