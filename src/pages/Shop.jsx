
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  ShoppingBag,
  Star,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { collection, getDocs } from 'firebase/firestore'
import toast from 'react-hot-toast'

import { db } from '../firebase/firebase.config'
import { useCart } from '../context/CartContext'
import { optimizeImage } from '../utils/optimizeImage'

function Shop() {
  const navigate = useNavigate()
  const { addToCart } = useCart()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState('featured')

  useEffect(() => {
    let active = true

    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'products'))

        const productList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }))

        if (active) {
          setProducts(productList)
        }
      } catch (error) {
        console.error('Shop products loading error:', error)

        if (active) {
          toast.error('Could not load products.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchProducts()

    return () => {
      active = false
    }
  }, [])

  const categories = useMemo(() => {
    return [
      'All',
      ...new Set(products.map((product) => product.category).filter(Boolean)),
    ]
  }, [products])

  const filteredProducts = useMemo(() => {
    let result = [...products]

    if (searchTerm.trim()) {
      result = result.filter((product) =>
        (product.name || '')
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      )
    }

    if (selectedCategory !== 'All') {
      result = result.filter(
        (product) => product.category === selectedCategory
      )
    }

    switch (sortBy) {
      case 'newest':
        result.sort(
          (a, b) =>
            new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        )
        break

      case 'price-low':
        result.sort((a, b) => Number(a.price) - Number(b.price))
        break

      case 'price-high':
        result.sort((a, b) => Number(b.price) - Number(a.price))
        break

      case 'rating':
        result.sort(
          (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
        )
        break

      case 'featured':
      default:
        result.sort(
          (a, b) => Number(b.isFeatured) - Number(a.isFeatured)
        )
        break
    }

    return result
  }, [products, searchTerm, selectedCategory, sortBy])

  const handleAddToCart = (e, product) => {
    e.stopPropagation()

    if (Number(product.stock || 0) < 1) {
      toast.error('This product is out of stock')
      return
    }

    addToCart(product, 1)
    toast.success('Product added to cart!')
  }

  return (
    <section className="container-width min-h-screen py-8 sm:py-12">

      {/* Page Heading */}
      <div className="mb-8 text-center sm:mb-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-brand-gold sm:text-sm sm:tracking-[4px]">
          Explore Our Collection
        </p>

        <h1 className="mt-3 text-2xl font-bold text-brand-black sm:text-3xl md:text-4xl">
          Shop All Bags
        </h1>

        <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-gray-500 sm:text-sm">
          Find the perfect bag for your everyday style.
        </p>
      </div>

      {/* Search and Sort */}
      <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:gap-4 md:flex-row md:items-center md:justify-between">

        <div className="relative w-full md:max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 sm:left-4"
            size={19}
          />

          <input
            type="text"
            placeholder="Search your favourite bag..."
            aria-label="Search products"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-brand-gold sm:pl-12 sm:pr-4"
          />
        </div>

        <div className="flex w-full items-center gap-2 sm:gap-3 md:w-auto">
          <SlidersHorizontal
            size={19}
            className="shrink-0 text-brand-gold"
          />

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full border border-gray-200 bg-white px-3 py-3 text-xs outline-none focus:border-brand-gold sm:w-auto sm:px-4 sm:text-sm"
          >
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Categories */}
      <div className="mb-6 flex flex-wrap gap-2 sm:mb-8 sm:gap-3">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={selectedCategory === category}
            onClick={() => setSelectedCategory(category)}
            className={`border px-3 py-2 text-xs transition sm:px-5 sm:text-sm ${
              selectedCategory === category
                ? 'border-brand-black bg-brand-black text-white'
                : 'border-gray-200 bg-white text-gray-600 hover:border-brand-gold hover:text-brand-gold'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Product Count */}
      <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-3 sm:mb-6 sm:pb-4">
        <p className="text-xs text-gray-500 sm:text-sm">
          Showing{' '}
          <span className="font-semibold text-brand-black">
            {filteredProducts.length}
          </span>{' '}
          products
        </p>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="py-20 text-center text-sm text-gray-500" aria-live="polite">
          Loading products...
        </div>
      ) : filteredProducts.length > 0 ? (

        /* Product Grid */
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">

          {filteredProducts.map((product, index) => {
            const inStock = Number(product.stock || 0) > 0

            return (
              <article
                key={product.id}
                className="group overflow-hidden border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >

                {/* Product Image */}
                <button
                  type="button"
                  onClick={() => navigate(`/product/${product.id}`)}
                  aria-label={`View ${product.name}`}
                  className="relative block h-40 w-full overflow-hidden bg-brand-cream text-left sm:h-60 lg:h-64 xl:h-72"
                >
                  <img
                    src={optimizeImage(product.image, 600)}
                    alt={product.name || 'Naher Bags product'}
                    width="600"
                    height="720"
                    loading={index === 0 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                    decoding="async"
                    className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                      !inStock ? 'opacity-60' : ''
                    }`}
                  />

                  {Number(product.oldPrice) > Number(product.price) && (
                    <span className="absolute left-2 top-2 bg-red-500 px-2 py-1 text-[9px] font-semibold text-white sm:left-3 sm:top-3 sm:px-3 sm:text-xs">
                      SALE
                    </span>
                  )}

                  {product.isNew && (
                    <span className="absolute right-2 top-2 bg-brand-gold px-2 py-1 text-[9px] font-semibold text-white sm:right-3 sm:top-3 sm:px-3 sm:text-xs">
                      NEW
                    </span>
                  )}

                  <span
                    className={`absolute bottom-2 left-2 rounded-full px-2 py-1 text-[9px] font-semibold sm:bottom-3 sm:left-3 sm:px-3 sm:text-xs ${
                      inStock
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                </button>

                {/* Product Information */}
                <div className="p-2.5 sm:p-4">

                  <p className="truncate text-[9px] uppercase tracking-wider text-brand-gold sm:text-xs">
                    {product.category}
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate(`/product/${product.id}`)}
                    className="mt-1.5 block w-full truncate text-left text-xs font-semibold text-brand-black hover:text-brand-gold sm:mt-2 sm:text-base"
                  >
                    {product.name}
                  </button>

                  <div className="mt-1.5 flex items-center gap-1 sm:mt-2">
                    <Star
                      size={13}
                      className="fill-yellow-400 text-yellow-400 sm:h-[15px] sm:w-[15px]"
                    />

                    <span className="text-[10px] text-gray-500 sm:text-sm">
                      {product.rating || 4.5}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-3 sm:gap-2">
                    <span className="text-sm font-bold text-brand-black sm:text-lg">
                      ৳{Number(product.price || 0).toLocaleString('en-BD')}
                    </span>

                    {Number(product.oldPrice) > Number(product.price) && (
                      <span className="text-[10px] text-gray-400 line-through sm:text-sm">
                        ৳{Number(product.oldPrice).toLocaleString('en-BD')}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleAddToCart(e, product)}
                    disabled={!inStock}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 bg-brand-black px-2 py-2.5 text-[10px] font-semibold text-white transition hover:bg-brand-gold disabled:cursor-not-allowed disabled:bg-gray-400 sm:mt-4 sm:gap-2 sm:px-4 sm:py-3 sm:text-sm"
                  >
                    <ShoppingBag size={14} className="sm:h-[17px] sm:w-[17px]" />

                    {inStock ? 'Add to Cart' : 'Out of Stock'}
                  </button>
                </div>

              </article>
            )
          })}

        </div>
      ) : (

        /* No Products */
        <div className="py-16 text-center sm:py-20">
          <ShoppingBag
            size={40}
            className="mx-auto text-gray-300 sm:h-[45px] sm:w-[45px]"
          />

          <h3 className="mt-4 text-lg font-semibold text-brand-black sm:text-xl">
            No Products Found
          </h3>

          <p className="mt-2 px-4 text-xs text-gray-500 sm:text-sm">
            Try another search or select a different category.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearchTerm('')
              setSelectedCategory('All')
            }}
            className="mt-5 bg-brand-black px-6 py-3 text-xs font-semibold text-white hover:bg-brand-gold sm:text-sm"
          >
            Clear Filters
          </button>
        </div>
      )}

    </section>
  )
}

export default Shop
