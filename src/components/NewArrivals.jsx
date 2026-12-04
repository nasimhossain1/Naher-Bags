
import { useEffect, useState } from 'react'
import { ArrowRight, Heart, ShoppingBag } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { collection, getDocs, query, where, limit } from 'firebase/firestore'
import toast from 'react-hot-toast'

import { db } from '../firebase/firebase.config'
import { useCart } from '../context/CartContext'

function NewArrivals() {
  const [newProducts, setNewProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [wishlist, setWishlist] = useState([])

  const { addToCart } = useCart()
  const navigate = useNavigate()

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
      <section className="container-width py-20">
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
    <section className="container-width py-20">

      <div className="mb-10 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-brand-gold">
            JUST ARRIVED
          </p>

          <h2 className="mt-3 text-3xl font-semibold text-brand-black md:text-4xl">
            New Arrivals
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            Explore the latest additions to our collection.
          </p>
        </div>

        <Link
          to="/shop"
          className="hidden items-center gap-2 text-sm font-semibold text-brand-black transition hover:text-brand-gold sm:flex"
        >
          VIEW ALL <ArrowRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-7">

        {newProducts.map((product) => (
          <div key={product.id} className="group">

            <div className="relative overflow-hidden bg-brand-cream">

              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                onClick={() => navigate(`/product/${product.id}`)}
                className="h-56 w-full cursor-pointer object-cover transition duration-700 group-hover:scale-105 md:h-96"
              />

              <span className="absolute left-3 top-3 bg-brand-gold px-3 py-1 text-[10px] font-semibold tracking-widest text-white">
                NEW
              </span>

              <button
                onClick={() => toggleWishlist(product.id)}
                aria-label="Add to wishlist"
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
                disabled={Number(product.stock) < 1}
                className="absolute bottom-0 left-0 flex w-full items-center justify-center gap-2 bg-brand-black py-3 text-xs font-semibold tracking-widest text-white transition hover:bg-brand-gold disabled:opacity-50"
              >
                <ShoppingBag size={15} />
                {Number(product.stock) > 0 ? 'ADD TO CART' : 'OUT OF STOCK'}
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

              <p className="mt-2 font-bold text-brand-black">
                ৳{Number(product.price || 0).toLocaleString('en-BD')}
              </p>

            </div>

          </div>
        ))}

      </div>
    </section>
  )
}

export default NewArrivals
