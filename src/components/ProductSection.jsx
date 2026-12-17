
import { useEffect, useState } from 'react'
import { Heart, ShoppingBag, Star, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { collection, getDocs, query, where, limit } from 'firebase/firestore'
import toast from 'react-hot-toast'

import { db } from '../firebase/firebase.config'
import { useCart } from '../context/CartContext'
import { optimizeImage } from '../utils/optimizeImage'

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
    <section id="shop" className="container-width py-12 sm:py-16 md:py-20">

      {/* Section Heading */}
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:mb-10 sm:flex-row sm:items-center">

        <div>
          <p className="text-[10px] font-semibold tracking-[0.25em] text-brand-gold sm:text-xs sm:tracking-[0.3em]">
            CUSTOMER FAVORITES
          </p>

          <h2 className="mt-3 text-2xl font-semibold text-brand-black sm:text-3xl md:text-4xl">
            Best Selling Products
          </h2>

          <p className="mt-3 text-xs text-gray-500 sm:text-sm">
            Discover our most loved bags.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-brand-black sm:text-sm">
          <ShoppingBag size={18} />
          Premium Collection
        </div>
      </div>

      {/* Products */}
      {loading ? (
        <p className="py-12 text-center text-gray-500">
          Loading products...
        </p>
      ) : products.length === 0 ? (
        <p className="py-12 text-center text-gray-500">
          No featured products available yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9 md:grid-cols-4 md:gap-6">

          {products.map((product) => (
            <div key={product.id} className="group min-w-0">

              {/* Product Image */}
              <div className="relative overflow-hidden bg-brand-cream">

                <Link to={`/product/${product.id}`}>
                  <img
                    src={optimizeImage(product.image)}
                    alt={product.name}
                    loading="lazy"
                    className="h-40 w-full object-cover transition duration-700 group-hover:scale-105 sm:h-60 md:h-80"
                  />
                </Link>

                {product.isNew && (
                  <span className="absolute left-2 top-2 bg-brand-black px-2 py-1 text-[8px] font-semibold tracking-widest text-white sm:left-3 sm:top-3 sm:px-3 sm:text-[9px]">
                    NEW
                  </span>
                )}

                {/* Wishlist */}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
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
                  disabled={Number(product.stock) <= 0}
                  className="absolute bottom-0 left-0 w-full translate-y-full bg-brand-black py-3 text-[10px] font-semibold tracking-widest text-white transition duration-300 group-hover:translate-y-0 hover:bg-brand-gold disabled:cursor-not-allowed disabled:bg-gray-500 max-md:static max-md:block max-md:translate-y-0 sm:text-xs"
                >
                  {Number(product.stock) <= 0 ? 'OUT OF STOCK' : 'ADD TO CART'}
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

                {/* Rating */}
                <div className="mt-2 flex flex-wrap items-center gap-1">
                  <Star
                    size={12}
                    fill="#B89B72"
                    className="shrink-0 text-brand-gold"
                  />

                  <span className="text-[10px] font-semibold sm:text-xs">
                    {product.rating || 4.5}
                  </span>

                  <span className="text-[9px] text-gray-400 sm:text-xs">
                    ({product.reviews || 0} Reviews)
                  </span>
                </div>

                {/* Price */}
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 sm:mt-3">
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
      )}

      {/* View All */}
      <div className="mt-9 text-center sm:mt-12">
        <Link
          to="/shop"
          className="inline-flex w-full items-center justify-center gap-3 border border-brand-black px-6 py-4 text-[10px] font-semibold tracking-widest transition hover:bg-brand-black hover:text-white sm:w-auto sm:px-8 sm:text-xs"
        >
          VIEW ALL PRODUCTS
          <ArrowRight size={16} />
        </Link>
      </div>

    </section>
  )
}

export default ProductSection
