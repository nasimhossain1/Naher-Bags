
import { useEffect, useState } from 'react'
import { ArrowRight, Heart, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { collection, getDocs, query, where, limit } from 'firebase/firestore'
import toast from 'react-hot-toast'

import { db } from '../firebase/firebase.config'
import { useCart } from '../context/CartContext'

function NewArrivals() {
  const [newProducts, setNewProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [wishlist, setWishlist] = useState([])

  const { addToCart } = useCart()

  useEffect(() => {
    const fetchNewProducts = async () => {
      try {
        const productsQuery = query(
          collection(db, 'products'),
          where('isNew', '==', true),
          limit(6)
        )

        const snapshot = await getDocs(productsQuery)

        const productList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }))

        setNewProducts(productList)
      } catch (error) {
        console.error('New arrivals loading error:', error)
        toast.error('Could not load new arrivals.')
      } finally {
        setLoading(false)
      }
    }

    fetchNewProducts()
  }, [])

  const handleAddToCart = (product) => {
    if (Number(product.stock) < 1) {
      toast.error('This product is out of stock')
      return
    }

    addToCart(product, 1)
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

  if (loading) {
    return (
      <section className="container-width py-12 sm:py-16 md:py-20">
        <p className="text-center text-gray-500">
          Loading new arrivals...
        </p>
      </section>
    )
  }

  if (newProducts.length === 0) {
    return null
  }

  return (
    <section className="container-width py-12 sm:py-16 md:py-20">

      {/* Section Heading */}
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">

        <div>
          <p className="text-[10px] font-semibold tracking-[0.25em] text-brand-gold sm:text-xs sm:tracking-[0.3em]">
            JUST ARRIVED
          </p>

          <h2 className="mt-3 text-2xl font-semibold text-brand-black sm:text-3xl md:text-4xl">
            New Arrivals
          </h2>

          <p className="mt-3 text-xs text-gray-500 sm:text-sm">
            Explore the latest additions to our collection.
          </p>
        </div>

        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-xs font-semibold text-brand-black transition hover:text-brand-gold sm:text-sm"
        >
          VIEW ALL <ArrowRight size={16} />
        </Link>
      </div>

      {/* New Products Grid */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9 md:grid-cols-3 md:gap-7">

        {newProducts.map((product) => (
          <div key={product.id} className="group min-w-0">

            {/* Product Image */}
            <div className="relative overflow-hidden bg-brand-cream">

              <Link to={`/product/${product.id}`}>
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="h-40 w-full object-cover transition duration-700 group-hover:scale-105 sm:h-60 md:h-96"
                />
              </Link>

              <span className="absolute left-2 top-2 bg-brand-gold px-2 py-1 text-[8px] font-semibold tracking-widest text-white sm:left-3 sm:top-3 sm:px-3 sm:text-[10px]">
                NEW
              </span>

              {/* Wishlist */}
              <button
                onClick={() => toggleWishlist(product.id)}
                aria-label="Add to wishlist"
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow transition hover:bg-brand-gold hover:text-white sm:right-3 sm:top-3 sm:h-9 sm:w-9"
              >
                <Heart
                  size={16}
                  fill={wishlist.includes(product.id) ? 'currentColor' : 'none'}
                  className={wishlist.includes(product.id) ? 'text-red-500' : ''}
                />
              </button>

              {/* Add to Cart */}
              <button
                onClick={() => handleAddToCart(product)}
                disabled={Number(product.stock) < 1}
                className="absolute bottom-0 left-0 flex w-full items-center justify-center gap-2 bg-brand-black py-3 text-[9px] font-semibold tracking-widest text-white transition hover:bg-brand-gold disabled:cursor-not-allowed disabled:bg-gray-500 sm:text-xs"
              >
                <ShoppingBag size={14} />
                {Number(product.stock) > 0 ? 'ADD TO CART' : 'OUT OF STOCK'}
              </button>

            </div>

            {/* Product Information */}
            <div className="min-w-0 pt-3 sm:pt-4">

              <p className="truncate text-[9px] uppercase tracking-widest text-gray-400 sm:text-[10px]">
                {product.category}
              </p>

              <Link to={`/product/${product.id}`}>
                <h3 className="mt-2 line-clamp-2 min-h-9 text-xs font-semibold leading-5 text-brand-black hover:text-brand-gold sm:text-sm md:text-base">
                  {product.name}
                </h3>
              </Link>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-brand-black sm:text-base">
                  ৳{Number(product.price || 0).toLocaleString('en-BD')}
                </span>

                {Number(product.oldPrice) > 0 && (
                  <span className="text-[10px] text-gray-400 line-through sm:text-xs">
                    ৳{Number(product.oldPrice).toLocaleString('en-BD')}
                  </span>
                )}
              </div>

            </div>
          </div>
        ))}

      </div>

    </section>
  )
}

export default NewArrivals
