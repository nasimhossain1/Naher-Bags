
import { useNavigate } from 'react-router-dom'
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ShoppingCart,
  ShieldCheck,
  Truck,
} from 'lucide-react'

import { useCart } from '../context/CartContext'

function Cart() {
  const navigate = useNavigate()

  const {
    cartItems,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
  } = useCart()

  const formatPrice = (price) =>
    `৳${Number(price || 0).toLocaleString('en-BD')}`

  if (cartItems.length === 0) {
    return (
      <section className="container-width flex min-h-[65vh] flex-col items-center justify-center py-12 text-center sm:py-16">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-cream sm:h-24 sm:w-24">
          <ShoppingCart size={36} className="text-brand-gold sm:h-[42px] sm:w-[42px]" />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-brand-black sm:mt-6 sm:text-3xl">
          Your Cart is Empty
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
          Looks like you haven't added any bags to your shopping cart yet.
        </p>

        <button
          onClick={() => navigate('/shop')}
          className="mt-6 flex items-center justify-center gap-2 bg-brand-black px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-gold sm:mt-7 sm:px-8 sm:py-4"
        >
          <ShoppingBag size={18} />
          Continue Shopping
        </button>
      </section>
    )
  }

  return (
    <section className="container-width min-h-screen py-7 sm:py-12">

      {/* Heading */}
      <div className="mb-7 sm:mb-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-brand-gold sm:text-sm sm:tracking-[3px]">
          Your Shopping Bag
        </p>

        <h1 className="mt-2 text-2xl font-bold text-brand-black sm:mt-3 sm:text-3xl md:text-4xl">
          Shopping Cart
        </h1>

        <p className="mt-2 text-xs text-gray-500 sm:mt-3 sm:text-sm">
          You have {cartCount} item(s) in your cart.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-7 sm:gap-10 lg:grid-cols-3">

        {/* Cart Items */}
        <div className="min-w-0 space-y-4 lg:col-span-2 sm:space-y-5">

          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 border border-gray-100 p-3 sm:flex-row sm:gap-5 sm:p-4"
            >

              {/* Image and Product Details */}
              <div className="flex min-w-0 gap-3 sm:gap-4">

                <div className="h-28 w-24 shrink-0 overflow-hidden bg-brand-cream sm:h-36 sm:w-36">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 sm:py-1">

                  <p className="truncate text-[10px] uppercase tracking-wider text-brand-gold sm:text-xs">
                    {item.category}
                  </p>

                  <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold text-brand-black sm:mt-2 sm:text-lg">
                    {item.name}
                  </h3>

                  <p className="mt-2 text-sm font-bold text-brand-black sm:mt-3">
                    {formatPrice(item.price)}
                  </p>

                  <p className="mt-1 text-[10px] text-green-600 sm:text-xs">
                    Available for order
                  </p>

                </div>
              </div>

              {/* Quantity, Remove and Total */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3 sm:mt-0 sm:flex-col sm:items-end sm:justify-between sm:border-0 sm:pt-1">

                {/* Item Total */}
                <div className="sm:text-right">
                  <p className="text-[10px] text-gray-400 sm:text-xs">
                    Item Total
                  </p>

                  <p className="mt-1 text-sm font-bold text-brand-black sm:text-base">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>

                <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">

                  {/* Quantity */}
                  <div className="flex items-center border border-gray-200">

                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                      aria-label="Decrease quantity"
                      className="p-2 transition hover:bg-gray-100 disabled:opacity-30"
                    >
                      <Minus size={14} />
                    </button>

                    <span className="min-w-9 text-center text-xs sm:text-sm">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                      aria-label="Increase quantity"
                      className="p-2 transition hover:bg-gray-100"
                    >
                      <Plus size={14} />
                    </button>

                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="flex items-center gap-1.5 text-xs text-red-500 transition hover:text-red-700 sm:text-sm"
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>

                </div>
              </div>

            </div>
          ))}

          <button
            onClick={() => navigate('/shop')}
            className="flex items-center gap-2 pt-2 text-xs font-semibold text-gray-600 transition hover:text-brand-gold sm:pt-3 sm:text-sm"
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </button>

        </div>

        {/* Order Summary */}
        <div className="border border-gray-200 p-4 sm:p-6 lg:sticky lg:top-24">

          <h2 className="text-lg font-bold text-brand-black sm:text-xl">
            Order Summary
          </h2>

          <div className="mt-5 space-y-4 border-b border-gray-100 pb-5 sm:mt-6">

            <div className="flex justify-between gap-3 text-xs sm:text-sm">
              <span className="text-gray-500">
                Subtotal ({cartCount} items)
              </span>

              <span className="font-semibold text-brand-black">
                {formatPrice(cartTotal)}
              </span>
            </div>

            <div className="flex justify-between gap-3 text-xs sm:text-sm">
              <span className="text-gray-500">
                Delivery Charge
              </span>

              <span className="text-right font-medium text-gray-500">
                Calculated at checkout
              </span>
            </div>

          </div>

          <div className="flex justify-between py-5">
            <span className="text-sm font-bold text-brand-black sm:text-base">
              Total
            </span>

            <span className="text-lg font-bold text-brand-black sm:text-xl">
              {formatPrice(cartTotal)}
            </span>
          </div>

          <p className="mb-5 text-[10px] leading-5 text-gray-400 sm:text-xs">
            Delivery charge will be added during checkout.
          </p>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full bg-brand-black px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-gold sm:py-4"
          >
            Proceed to Checkout
          </button>

          {/* Benefits */}
          <div className="mt-5 space-y-4 border-t border-gray-100 pt-5 sm:mt-6">

            <div className="flex items-center gap-3 text-xs text-gray-500 sm:text-sm">
              <Truck size={19} className="shrink-0 text-brand-gold" />
              Delivery across Bangladesh
            </div>

            <div className="flex items-center gap-3 text-xs text-gray-500 sm:text-sm">
              <ShieldCheck size={19} className="shrink-0 text-brand-gold" />
              Secure shopping experience
            </div>

          </div>

        </div>
      </div>
    </section>
  )
}

export default Cart
