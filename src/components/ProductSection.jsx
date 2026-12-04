
import { useEffect, useState } from 'react'
import { Heart, ShoppingBag, Star, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { collection, getDocs, query, where, limit } from 'firebase/firestore'
import toast from 'react-hot-toast'

import { db } from '../firebase/firebase.config'
import { useCart } from '../context/CartContext'

function ProductSection() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [wishlist, setWishlist] = useState([])

  const { addToCart } = useCart()

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const productsQuery = query(
          collection(db, 'products'),
          where('isFeatured', '==', true),
          limit(8)
        )

        const snapshot = await getDocs(productsQuery)

        const productList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }))

        setProducts(productList)
      } catch (error) {
        console.error('Home products loading error:', error)
        toast.error('Could not load products.')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  const handleAddToCart = (product) => {
    addToCart(product)
    toast.success(`${product.name} added to cart!`)
  }

  const toggleWishlist = (productId) => {
    setWishlist((previous) => {
      if (previous.includes(productId)) {
        toast.success('Removed from wishlist')
        return previous.filter((id) => id !== productId)
      }

      toast.success('Added to wishlist')
      return [...previous, productId]
    })
  }

  return (
    <section id="shop" className="container-width py-20">

      <div className="mb-10 flex flex-col items-center justify-between gap-5 sm:flex-row">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-brand-gold">
            CUSTOMER FAVORITES
          </p>

          <h2 className="mt-3 text-3xl font-semibold text-brand-black md:text-4xl">
            Best Selling Products
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            Discover our most loved bags.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-brand-black">
          <ShoppingBag size={18} />
          Premium Collection
        </div>
      </div>

      {loading ? (
        <p className="py-12 text-center text-gray-500">
          Loading products...
        </p>
      ) : products.length === 0 ? (
        <p className="py-12 text-center text-gray-500">
          No featured products available yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-6">

          {products.map((product) => (
            <div key={product.id} className="group">

              <div className="relative overflow-hidden bg-brand-cream">

                <Link to={`/product/${product.id}`}>
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="h-52 w-full object-cover transition duration-700 group-hover:scale-105 md:h-80"
                  />
                </Link>

                {product.isNew && (
                  <span className="absolute left-3 top-3 bg-brand-black px-3 py-1 text-[9px] font-semibold tracking-widest text-white">
                    NEW
                  </span>
                )}

                <button
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow transition hover:bg-brand-gold hover:text-white"
                >
                  <Heart
                    size={17}
                    fill={wishlist.includes(product.id) ? 'currentColor' : 'none'}
                    className={wishlist.includes(product.id) ? 'text-red-500' : ''}
                  />
                </button>

                <button
                  onClick={() => handleAddToCart(product)}
                  className="absolute bottom-0 left-0 w-full translate-y-full bg-brand-black py-3 text-xs font-semibold tracking-widest text-white transition duration-300 group-hover:translate-y-0 hover:bg-brand-gold max-md:static max-md:translate-y-0"
                >
                  ADD TO CART
                </button>

              </div>

              <div className="pt-4">

                <p className="text-[10px] uppercase tracking-widest text-gray-400">
                  {product.category}
                </p>

                <Link to={`/product/${product.id}`}>
                  <h3 className="mt-2 text-sm font-semibold text-brand-black hover:text-brand-gold md:text-base">
                    {product.name}
                  </h3>
                </Link>

                <div className="mt-2 flex items-center gap-1">
                  <Star
                    size={13}
                    fill="#B89B72"
                    className="text-brand-gold"
                  />

                  <span className="text-xs font-semibold">
                    {product.rating || 4.5}
                  </span>

                  <span className="text-xs text-gray-400">
                    ({product.reviews || 0} Reviews)
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-base font-bold text-brand-black">
                    ৳{Number(product.price || 0).toLocaleString('en-BD')}
                  </span>

                  {Number(product.oldPrice) > 0 && (
                    <span className="text-xs text-gray-400 line-through">
                      ৳{Number(product.oldPrice).toLocaleString('en-BD')}
                    </span>
                  )}
                </div>

              </div>
            </div>
          ))}

        </div>
      )}

      <div className="mt-12 text-center">
        <Link
          to="/shop"
          className="inline-flex items-center gap-3 border border-brand-black px-8 py-4 text-xs font-semibold tracking-widest transition hover:bg-brand-black hover:text-white"
        >
          VIEW ALL PRODUCTS
          <ArrowRight size={16} />
        </Link>
      </div>

    </section>
  )
}

export default ProductSection
