
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle,
  Package,
  ShoppingBag,
  Home,
  Truck,
} from 'lucide-react'

import { useCart } from '../context/CartContext'

function OrderSuccess() {
  const navigate = useNavigate()
  const { clearCart } = useCart()

  const [order] = useState(() => {
    try {
      const savedOrder = localStorage.getItem(
        'naher-bags-last-order',
      )

      return savedOrder ? JSON.parse(savedOrder) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (order) {
      clearCart()
    }
  }, [order, clearCart])

  if (!order) {
    return (
      <section className="container-width flex min-h-[65vh] flex-col items-center justify-center px-3 py-12 text-center sm:py-16">
        <Package
          size={48}
          className="text-brand-gold sm:h-[55px] sm:w-[55px]"
        />

        <h1 className="mt-5 text-xl font-bold sm:text-2xl">
          No Order Found
        </h1>

        <p className="mt-3 max-w-sm text-sm leading-6 text-gray-500">
          Please place an order before visiting this page.
        </p>

        <button
          onClick={() => navigate('/shop')}
          className="mt-6 bg-brand-black px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-gold"
        >
          Go to Shop
        </button>
      </section>
    )
  }

  return (
    <section className="container-width flex min-h-[75vh] items-center justify-center px-2 py-8 sm:px-4 sm:py-16">
      <div className="w-full max-w-2xl border border-gray-100 bg-white p-4 text-center shadow-sm sm:p-8 md:p-10">

        {/* Success Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 sm:h-24 sm:w-24">
          <CheckCircle
            size={46}
            className="text-green-600 sm:h-[55px] sm:w-[55px]"
          />
        </div>

        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-gold sm:mt-7 sm:text-sm sm:tracking-[3px]">
          Thank You for Shopping
        </p>

        <h1 className="mt-3 text-2xl font-bold leading-tight text-brand-black sm:text-3xl">
          Order Placed Successfully!
        </h1>

        <p className="mx-auto mt-4 max-w-md text-xs leading-6 text-gray-500 sm:text-sm sm:leading-7">
          Thank you for choosing Naher Bags. Your order has
          been received successfully. We will contact you
          to confirm your order.
        </p>

        {/* Order Information */}
        <div className="mt-7 bg-brand-cream p-4 text-left sm:mt-8 sm:p-6">

          <div className="flex flex-col gap-1 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <span className="text-xs text-gray-500 sm:text-sm">
              Order ID
            </span>

            <span className="break-all text-sm font-bold text-brand-black sm:text-right">
              {order.orderId}
            </span>
          </div>

          <div className="flex flex-col gap-1 border-b border-gray-200 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <span className="text-xs text-gray-500 sm:text-sm">
              Customer Name
            </span>

            <span className="break-words text-sm font-semibold sm:text-right">
              {order.customer.name}
            </span>
          </div>

          <div className="flex flex-col gap-1 border-b border-gray-200 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <span className="text-xs text-gray-500 sm:text-sm">
              Payment Method
            </span>

            <span className="text-sm font-semibold sm:text-right">
              {order.paymentMethod}
            </span>
          </div>

          <div className="flex flex-col gap-1 border-b border-gray-200 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <span className="text-xs text-gray-500 sm:text-sm">
              Order Status
            </span>

            <span className="text-sm font-semibold text-orange-600 sm:text-right">
              {order.status}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4">
            <span className="text-sm font-bold">
              Total Amount
            </span>

            <span className="shrink-0 text-lg font-bold text-brand-black sm:text-xl">
              ৳{order.total.toLocaleString('en-BD')}
            </span>
          </div>

        </div>

        {/* Delivery Information */}
        <div className="mt-5 flex items-start justify-center gap-2 text-xs leading-6 text-gray-500 sm:mt-6 sm:items-center sm:gap-3 sm:text-sm">
          <Truck
            size={19}
            className="mt-1 shrink-0 text-brand-gold sm:mt-0"
          />

          <span>
            We will contact you before delivery.
          </span>
        </div>

        {/* Buttons */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-2">

          <button
            onClick={() => navigate('/shop')}
            className="flex w-full items-center justify-center gap-2 bg-brand-black px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-gold sm:py-4"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </button>

          <button
            onClick={() => navigate('/')}
            className="flex w-full items-center justify-center gap-2 border border-gray-300 px-4 py-3.5 text-sm font-semibold text-brand-black transition hover:border-brand-gold hover:text-brand-gold sm:py-4"
          >
            <Home size={18} />
            Back to Home
          </button>

        </div>

      </div>
    </section>
  )
}

export default OrderSuccess
