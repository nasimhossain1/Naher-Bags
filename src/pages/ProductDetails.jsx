
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
  Minus,
  Plus,
  ArrowLeft,
  Check,
} from 'lucide-react'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from 'firebase/firestore'
import toast from 'react-hot-toast'

import { db } from '../firebase/firebase.config'
import { useCart } from '../context/CartContext'
import { optimizeImage } from '../utils/optimizeImage'

function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [variants, setVariants] = useState([])
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    const fetchProduct = async () => {
      try {
        setLoading(true)
        setProduct(null)
        setVariants([])
        setQuantity(1)
        setSelectedImage(0)

        const productRef = doc(db, 'products', id)
        const productSnapshot = await getDoc(productRef)

        if (!productSnapshot.exists()) {
          if (active) setProduct(null)
          return
        }

        const currentProduct = {
          id: productSnapshot.id,
          ...productSnapshot.data(),
        }

        if (!active) return

        setProduct(currentProduct)

        // Load other colors belonging to the same product group.
        if (currentProduct.variantGroupId) {
          const variantsQuery = query(
            collection(db, 'products'),
            where(
              'variantGroupId',
              '==',
              currentProduct.variantGroupId
            )
          )

          const variantsSnapshot = await getDocs(variantsQuery)

          if (!active) return

          const relatedVariants = variantsSnapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))

          setVariants(relatedVariants)
        } else {
          setVariants([currentProduct])
        }
      } catch (error) {
        console.error('Product details loading error:', error)

        if (active) {
          toast.error('Could not load product details.')
          setProduct(null)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchProduct()

    return () => {
      active = false
    }
  }, [id])

  const productImages = useMemo(() => {
    if (!product) return []

    const images = Array.isArray(product.images)
      ? product.images
      : []

    return [...new Set(
      [product.image, ...images].filter(
        (image) => typeof image === 'string' && image.trim()
      )
    )]
  }, [product])

  const price = Number(product?.price || 0)
  const oldPrice = Number(product?.oldPrice || 0)
  const stock = Math.max(0, Number(product?.stock) || 0)
  const inStock = stock > 0

  const discount = oldPrice > price
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0

  const handleVariantSelect = (variant) => {
    if (!variant || variant.id === id) return

    setQuantity(1)
    setSelectedImage(0)

    navigate(`/product/${variant.id}`)
  }

  const handleAddToCart = () => {
    if (!inStock) {
      toast.error('This product is out of stock')
      return
    }

    if (quantity > stock) {
      toast.error('Not enough stock available')
      return
    }

    addToCart(product, quantity)
    toast.success('Product added to cart!')
  }

  const handleBuyNow = () => {
    if (!inStock) {
      toast.error('This product is out of stock')
      return
    }

    if (quantity > stock) {
      toast.error('Not enough stock available')
      return
    }

    addToCart(product, quantity)
    navigate('/cart')
  }

  if (loading) {
    return (
      <div className="container-width py-20 text-center sm:py-24">
        <p className="text-sm text-gray-500">
          Loading product details...
        </p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container-width py-20 text-center sm:py-24">
        <h2 className="text-xl font-bold sm:text-2xl">
          Product Not Found
        </h2>

        <button
          onClick={() => navigate('/shop')}
          className="mt-5 bg-brand-black px-6 py-3 text-sm text-white transition hover:bg-brand-gold"
        >
          Back to Shop
        </button>
      </div>
    )
  }

  const mainImage = productImages[selectedImage] || product.image

  return (
    <section className="container-width py-6 sm:py-10 md:py-12">

      {/* Back Button */}
      <button
        onClick={() => navigate('/shop')}
        className="mb-5 flex items-center gap-2 text-xs text-gray-600 transition hover:text-brand-gold sm:mb-8 sm:text-sm"
      >
        <ArrowLeft size={17} />
        Back to Shop
      </button>

      <div className="grid grid-cols-1 gap-7 sm:gap-10 md:grid-cols-2">

        {/* Product Gallery */}
        <div className="min-w-0 md:sticky md:top-24 md:self-start">

          <div className="relative h-[320px] overflow-hidden bg-brand-cream sm:h-[450px] md:h-[480px]">

            {mainImage && (
              <img
                key={mainImage}
                src={optimizeImage(mainImage, 1200)}
                alt={`${product.name} - Image ${selectedImage + 1}`}
                className={`h-full w-full object-cover transition ${
                  !inStock ? 'opacity-60' : ''
                }`}
              />
            )}

            <span
              className={`absolute left-3 top-3 px-3 py-2 text-xs font-semibold sm:left-4 sm:top-4 sm:px-4 sm:text-sm ${
                inStock
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {inStock ? 'In Stock' : 'Out of Stock'}
            </span>

            {discount > 0 && (
              <span className="absolute right-3 top-3 bg-red-500 px-3 py-2 text-xs font-semibold text-white sm:right-4 sm:top-4 sm:text-sm">
                {discount}% OFF
              </span>
            )}
          </div>

          {/* Gallery Thumbnails */}
          {productImages.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
              {productImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View product image ${index + 1}`}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden border-2 transition sm:h-24 sm:w-24 ${
                    selectedImage === index
                      ? 'border-brand-gold'
                      : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img
                    src={optimizeImage(image, 200)}
                    alt={`${product.name} view ${index + 1}`}
                    className="h-full w-full object-cover"
                  />

                  {selectedImage === index && (
                    <span className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-gold text-white">
                      <Check size={12} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

        </div>

        {/* Product Information */}
        <div className="min-w-0">

          <p className="text-xs uppercase tracking-widest text-brand-gold sm:text-sm">
            {product.category}
          </p>

          <h1 className="mt-2 text-2xl font-semibold leading-snug text-brand-black sm:mt-3 sm:text-3xl">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="mt-3 flex items-center gap-2 sm:mt-4">
            <Star
              size={17}
              className="fill-yellow-400 text-yellow-400"
            />

            <span className="text-sm">
              {product.rating || 4.5}
            </span>

            <span className="text-xs text-gray-400 sm:text-sm">
              Customer Rating
            </span>
          </div>

          {/* Price */}
          <div className="mt-5 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3">

            <span className="text-2xl font-bold text-brand-black sm:text-3xl">
              ৳{price.toLocaleString('en-BD')}
            </span>

            {oldPrice > price && (
              <>
                <span className="text-base text-gray-400 line-through sm:text-lg">
                  ৳{oldPrice.toLocaleString('en-BD')}
                </span>

                <span className="bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-600 sm:px-3 sm:text-sm">
                  {discount}% OFF
                </span>
              </>
            )}

          </div>

          {/* Description */}
          <p className="mt-5 text-sm leading-7 text-gray-600 sm:mt-6">
            {product.description ||
              'Discover the quality and style of this Naher Bags product.'}
          </p>

          {/* Color Variants */}
          {variants.length > 1 && (
            <div className="mt-6 border-t border-gray-100 pt-5">

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  Available Colors
                </p>

                <span className="text-xs text-gray-500">
                  {product.color || 'Selected Color'}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-3">

                {variants.map((variant) => {
                  const isSelected = variant.id === product.id
                  const variantImage =
                    variant.image ||
                    (Array.isArray(variant.images)
                      ? variant.images[0]
                      : '')

                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleVariantSelect(variant)}
                      title={variant.color || variant.name}
                      aria-label={`Select ${variant.color || 'color'} color`}
                      aria-pressed={isSelected}
                      className={`group relative h-[76px] w-[76px] overflow-hidden border-2 transition sm:h-[88px] sm:w-[88px] ${
                        isSelected
                          ? 'border-brand-gold'
                          : 'border-gray-200 hover:border-brand-gold'
                      }`}
                    >
                      {variantImage ? (
                        <img
                          src={optimizeImage(variantImage, 200)}
                          alt={variant.color || variant.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center bg-gray-100 text-xs text-gray-500">
                          No image
                        </span>
                      )}

                      {isSelected && (
                        <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-gold text-white">
                          <Check size={12} />
                        </span>
                      )}

                    </button>
                  )
                })}

              </div>

              <p className="mt-2 text-xs text-gray-500">
                Selected: {product.color || 'Not specified'}
              </p>

            </div>
          )}

          {/* Product Information */}
          <div className="mt-5 space-y-3 border-y border-gray-100 py-4 text-xs sm:mt-6 sm:py-5 sm:text-sm">

            <p>
              <strong>Color:</strong> {product.color || 'Not specified'}
            </p>

            <p>
              <strong>Material:</strong> {product.material || 'Not specified'}
            </p>

            <p>
              <strong>Height:</strong>{' '}
              {product.height || 'Not specified'}
            </p>

            <p>
              <strong>Length:</strong>{' '}
              {product.length || 'Not specified'}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <strong>Availability:</strong>

              <span
                className={`font-semibold ${
                  inStock ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {inStock ? `${stock} items in stock` : 'Out of stock'}
              </span>
            </div>

          </div>

          {/* Quantity */}
          <div className="mt-5 sm:mt-6">

            <p className="mb-3 text-sm font-semibold">
              Quantity
            </p>

            <div className="flex w-fit items-center border border-gray-300">

              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1 || !inStock}
                aria-label="Decrease quantity"
                className="p-3 transition hover:bg-gray-100 disabled:opacity-40"
              >
                <Minus size={16} />
              </button>

              <span className="min-w-12 text-center text-sm">
                {quantity}
              </span>

              <button
                onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                disabled={!inStock || quantity >= stock}
                aria-label="Increase quantity"
                className="p-3 transition hover:bg-gray-100 disabled:opacity-40"
              >
                <Plus size={16} />
              </button>

            </div>
          </div>

          {/* Buttons */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-2">

            <button
              onClick={handleAddToCart}
              disabled={!inStock}
              className="flex items-center justify-center gap-2 bg-brand-black px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-gold disabled:cursor-not-allowed disabled:opacity-50 sm:py-4"
            >
              <ShoppingBag size={18} />
              {inStock ? 'Add to Cart' : 'Out of Stock'}
            </button>

            <button
              onClick={handleBuyNow}
              disabled={!inStock}
              className="bg-brand-gold px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-black disabled:cursor-not-allowed disabled:opacity-50 sm:py-4"
            >
              Buy Now
            </button>

          </div>

          {/* Delivery Information */}
          <div className="mt-7 space-y-4 border-t border-gray-100 pt-5 sm:mt-8 sm:pt-6">

            <div className="flex items-center gap-3">
              <Truck className="shrink-0 text-brand-gold" size={21} />

              <span className="text-xs leading-6 text-gray-600 sm:text-sm">
                Delivery available across Bangladesh
              </span>
            </div>

            <div className="flex items-center gap-3">
              <ShieldCheck className="shrink-0 text-brand-gold" size={21} />

              <span className="text-xs leading-6 text-gray-600 sm:text-sm">
                Quality products and customer support
              </span>
            </div>

          </div>

        </div>
      </div>
    </section>
  )
}

export default ProductDetails
