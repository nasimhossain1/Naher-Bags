
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MapPin,
  User,
  ShoppingBag,
  Truck,
  ShieldCheck,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

function Checkout() {
  const navigate = useNavigate()

  const { cartItems, cartTotal, clearCart } = useCart()
  const { user } = useAuth()

  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    district: '',
    city: '',
    address: '',
    note: '',
  })

  const [deliveryArea, setDeliveryArea] = useState('inside')

  const deliveryCharge = deliveryArea === 'inside' ? 70 : 130
  const grandTotal = cartTotal + deliveryCharge

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!user) {
      toast.error('Please login before placing your order.')
      navigate('/login')
      return
    }

    if (cartItems.length === 0) {
      toast.error('Your cart is empty.')
      navigate('/shop')
      return
    }

    const phoneRegex = /^01[3-9]\d{8}$/

    if (!phoneRegex.test(formData.phone.trim())) {
      toast.error('Enter a valid 11-digit Bangladesh phone number.')
      return
    }

    if (
      !formData.name.trim() ||
      !formData.district.trim() ||
      !formData.city.trim() ||
      !formData.address.trim()
    ) {
      toast.error('Please complete all required delivery information.')
      return
    }

    setLoading(true)

    try {
      const token = await user.getIdToken()

      const products = cartItems.map((item) => ({
        id: item.id || item.firestoreId,
        quantity: Number(item.quantity),
      }))

      if (products.some((item) => !item.id)) {
        throw new Error('A product in your cart has an invalid ID.')
      }

      const response = await fetch(
        '/.netlify/functions/place-order',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            customer: {
              ...formData,
              name: formData.name.trim(),
              phone: formData.phone.trim(),
              email: formData.email.trim() || user.email || '',
              district: formData.district.trim(),
              city: formData.city.trim(),
              address: formData.address.trim(),
              note: formData.note.trim(),
            },
            products,
            deliveryArea,
          }),
        },
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Could not place your order.',
        )
      }

      localStorage.setItem(
        'naher-bags-last-order',
        JSON.stringify(result.order),
      )

      clearCart()

      toast.success('Your order has been placed successfully!')

      navigate('/order-success')
    } catch (error) {
      console.error('Order placement error:', error)

      toast.error(
        error.message || 'Could not place your order. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="container-width flex min-h-[65vh] flex-col items-center justify-center py-12 text-center sm:py-24">
        <ShoppingBag
          size={45}
          className="text-brand-gold sm:h-[50px] sm:w-[50px]"
        />

        <h2 className="mt-5 text-xl font-bold sm:text-2xl">
          Your Cart is Empty
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Add some products before checkout.
        </p>

        <button
          onClick={() => navigate('/shop')}
          className="mt-6 bg-brand-black px-7 py-3 text-sm text-white transition hover:bg-brand-gold"
        >
          Shop Now
        </button>
      </div>
    )
  }

  return (
    <section className="container-width min-h-screen py-7 sm:py-12">

      {/* Page Heading */}
      <div className="mb-7 sm:mb-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-brand-gold sm:text-sm sm:tracking-[3px]">
          Complete Your Purchase
        </p>

        <h1 className="mt-2 text-2xl font-bold text-brand-black sm:mt-3 sm:text-3xl md:text-4xl">
          Checkout
        </h1>

        <p className="mt-2 text-xs leading-6 text-gray-500 sm:mt-3 sm:text-sm">
          Enter your delivery information to place your order.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 items-start gap-6 sm:gap-10 lg:grid-cols-3">

          {/* Customer Information */}
          <div className="min-w-0 space-y-5 sm:space-y-7 lg:col-span-2">

            <div className="border border-gray-200 p-4 sm:p-6">
              <div className="mb-5 flex items-center gap-3 sm:mb-6">
                <User className="shrink-0 text-brand-gold" size={21} />

                <h2 className="text-lg font-bold sm:text-xl">
                  Customer Information
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Full Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    className="w-full min-w-0 border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-brand-gold sm:px-4"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Mobile Number *
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="01XXXXXXXXX"
                    maxLength={11}
                    required
                    className="w-full min-w-0 border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-brand-gold sm:px-4"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Email Address (Optional)
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    className="w-full min-w-0 border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-brand-gold sm:px-4"
                  />
                </div>

              </div>
            </div>

            {/* Delivery Information */}
            <div className="border border-gray-200 p-4 sm:p-6">
              <div className="mb-5 flex items-center gap-3 sm:mb-6">
                <MapPin className="shrink-0 text-brand-gold" size={21} />

                <h2 className="text-lg font-bold sm:text-xl">
                  Delivery Address
                </h2>
              </div>

              <div className="space-y-4 sm:space-y-5">

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Delivery Area *
                  </label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                    <label className={`flex cursor-pointer items-center gap-3 border p-3 transition sm:p-4 ${
                      deliveryArea === 'inside'
                        ? 'border-brand-gold bg-brand-cream'
                        : 'border-gray-200'
                    }`}>
                      <input
                        type="radio"
                        name="deliveryArea"
                        value="inside"
                        checked={deliveryArea === 'inside'}
                        onChange={() => setDeliveryArea('inside')}
                        className="accent-brand-gold"
                      />

                      <span className="text-xs font-medium sm:text-sm">
                        Inside Dhaka — ৳70
                      </span>
                    </label>

                    <label className={`flex cursor-pointer items-center gap-3 border p-3 transition sm:p-4 ${
                      deliveryArea === 'outside'
                        ? 'border-brand-gold bg-brand-cream'
                        : 'border-gray-200'
                    }`}>
                      <input
                        type="radio"
                        name="deliveryArea"
                        value="outside"
                        checked={deliveryArea === 'outside'}
                        onChange={() => setDeliveryArea('outside')}
                        className="accent-brand-gold"
                      />

                      <span className="text-xs font-medium sm:text-sm">
                        Outside Dhaka — ৳130
                      </span>
                    </label>

                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">

                  <div>
                    <label className="mb-2 block text-xs font-semibold sm:text-sm">
                      District *
                    </label>

                    <input
                      type="text"
                      name="district"
                      value={formData.district}
                      onChange={handleChange}
                      placeholder="e.g. Dhaka"
                      required
                      className="w-full min-w-0 border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-brand-gold sm:px-4"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold sm:text-sm">
                      City / Area *
                    </label>

                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="e.g. Savar"
                      required
                      className="w-full min-w-0 border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-brand-gold sm:px-4"
                    />
                  </div>

                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Full Address *
                  </label>

                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="House number, road, area, landmark..."
                    rows={3}
                    required
                    className="w-full min-w-0 resize-y border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-brand-gold sm:px-4"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Order Note (Optional)
                  </label>

                  <textarea
                    name="note"
                    value={formData.note}
                    onChange={handleChange}
                    placeholder="Any special instructions?"
                    rows={2}
                    className="w-full min-w-0 resize-y border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-brand-gold sm:px-4"
                  />
                </div>

              </div>
            </div>

            {/* Payment Method */}
            <div className="border border-gray-200 p-4 sm:p-6">
              <div className="mb-4 flex items-center gap-3 sm:mb-5">
                <ShieldCheck className="shrink-0 text-brand-gold" size={21} />

                <h2 className="text-lg font-bold sm:text-xl">
                  Payment Method
                </h2>
              </div>

              <div className="border border-brand-gold bg-brand-cream p-4 sm:p-5">
                <label className="flex cursor-pointer items-center gap-3">
                  <input type="radio" checked readOnly className="accent-brand-gold" />

                  <div>
                    <p className="text-sm font-semibold">
                      Cash on Delivery
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Pay when your order arrives.
                    </p>
                  </div>
                </label>
              </div>
            </div>

          </div>

          {/* Order Summary */}
          <div className="border border-gray-200 p-4 sm:p-6 lg:sticky lg:top-24">

            <h2 className="text-lg font-bold sm:text-xl">
              Your Order
            </h2>

            <div className="mt-5 space-y-4 sm:mt-6">
              {cartItems.map((item) => (
                <div
                  key={item.id || item.firestoreId}
                  className="flex justify-between gap-3 text-xs sm:text-sm"
                >
                  <span className="min-w-0 text-gray-600">
                    {item.name} × {item.quantity}
                  </span>

                  <span className="shrink-0 font-semibold">
                    ৳{(item.price * item.quantity).toLocaleString('en-BD')}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-4 border-t border-gray-100 pt-5 sm:mt-6">

              <div className="flex justify-between gap-3 text-xs sm:text-sm">
                <span className="text-gray-500">
                  Subtotal (estimated)
                </span>

                <span className="font-semibold">
                  ৳{cartTotal.toLocaleString('en-BD')}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-xs sm:text-sm">
                <span className="text-gray-500">
                  Delivery Charge
                </span>

                <span className="font-semibold">
                  ৳{deliveryCharge}
                </span>
              </div>

            </div>

            <div className="mt-5 flex justify-between gap-3 border-t border-gray-100 pt-5">
              <span className="text-sm font-bold">
                Estimated Total
              </span>

              <span className="text-lg font-bold">
                ৳{grandTotal.toLocaleString('en-BD')}
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 bg-brand-black px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-gold disabled:cursor-not-allowed disabled:opacity-60 sm:mt-7 sm:py-4"
            >
              <ShoppingBag size={18} />

              {loading ? 'Placing Order...' : 'Place Order'}
            </button>

            <p className="mt-4 text-center text-[10px] leading-5 text-gray-400 sm:text-xs">
              <Truck size={14} className="mr-1 inline" />
              Delivery charge depends on your location.
            </p>

          </div>

        </div>
      </form>
    </section>
  )
}

export default Checkout
