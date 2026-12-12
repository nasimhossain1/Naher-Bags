
import { useState } from 'react'
import {
  Search,
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react'
import toast from 'react-hot-toast'

function TrackOrder() {
  const [orderId, setOrderId] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  const handleTrackOrder = async (e) => {
    e.preventDefault()

    setOrder(null)
    setError('')

    const cleanOrderId = orderId.trim().toUpperCase()
    const cleanPhone = phone.trim()

    if (!/^NB[A-F0-9]{32}$/.test(cleanOrderId)) {
      setError('Please enter a valid Order ID.')
      return
    }

    if (!/^01[3-9]\d{8}$/.test(cleanPhone.replace(/\D/g, ''))) {
      setError('Please enter a valid Bangladeshi phone number.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch('/.netlify/functions/track-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId: cleanOrderId,
          phone: cleanPhone,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Order not found.')
      }

      setOrder(data.order)
      toast.success('Order found successfully!')
    } catch (err) {
      setError(err.message || 'Unable to track your order.')
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status) => {
    const normalized = status?.toLowerCase()

    if (normalized === 'delivered') {
      return <CheckCircle size={20} />
    }

    if (normalized === 'shipped' || normalized === 'out for delivery') {
      return <Truck size={20} />
    }

    return <Clock size={20} />
  }

  const formatDate = (date) => {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return 'Not available'

    return parsedDate.toLocaleString('en-BD', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  return (
    <div className="min-h-screen bg-[#F8F6F2] px-3 py-10 sm:px-5 sm:py-16">
      <div className="mx-auto w-full max-w-3xl">

        {/* Page Heading */}
        <div className="mb-7 text-center sm:mb-10">

          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#171717] text-white sm:h-16 sm:w-16">
            <Package size={27} />
          </div>

          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#B89B72] sm:text-xs sm:tracking-[4px]">
            Naher Bags
          </p>

          <h1 className="mb-3 text-2xl font-bold text-[#171717] sm:text-3xl md:text-4xl">
            Track Your Order
          </h1>

          <p className="mx-auto max-w-md text-xs leading-6 text-gray-500 sm:text-sm">
            Enter your order ID and phone number to check your order status.
          </p>

        </div>

        {/* Tracking Form */}
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:rounded-2xl sm:p-6 md:p-9">

          <form onSubmit={handleTrackOrder} className="space-y-4 sm:space-y-5">

            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-700 sm:text-sm">
                Order ID
              </label>

              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                placeholder="Example: NB..."
                className="w-full min-w-0 rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-[#B89B72] sm:px-4"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-700 sm:text-sm">
                Phone Number
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                maxLength={11}
                className="w-full min-w-0 rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-[#B89B72] sm:px-4"
                required
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-600 sm:text-sm">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#171717] py-3.5 text-sm font-semibold text-white transition hover:bg-[#B89B72] disabled:cursor-not-allowed disabled:opacity-60 sm:py-4"
            >
              {loading ? (
                'Checking Order...'
              ) : (
                <>
                  <Search size={18} />
                  Track Order
                </>
              )}
            </button>

          </form>
        </div>

        {/* Order Details */}
        {order && (
          <div className="mt-5 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:mt-7 sm:rounded-2xl sm:p-6 md:p-9">

            {/* Order ID and Status */}
            <div className="mb-5 flex flex-col gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-center sm:justify-between">

              <div className="min-w-0">
                <p className="mb-1 text-xs text-gray-500">
                  Order ID
                </p>

                <h2 className="break-all text-sm font-bold text-[#171717] sm:text-base">
                  {order.orderId}
                </h2>
              </div>

              <div className="flex w-fit items-center gap-2 rounded-full bg-[#F5F0E8] px-3 py-2 text-xs font-semibold text-[#8C704D] sm:px-4 sm:text-sm">
                {getStatusIcon(order.status)}
                {order.status}
              </div>

            </div>

            {/* Order Information */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:mb-7 sm:grid-cols-2 sm:gap-5">

              <div>
                <p className="mb-1 text-xs text-gray-500">
                  Order Date
                </p>

                <p className="text-sm font-semibold text-gray-800">
                  {formatDate(order.createdAt)}
                </p>
              </div>

              <div>
                <p className="mb-1 text-xs text-gray-500">
                  Payment Method
                </p>

                <p className="text-sm font-semibold text-gray-800">
                  {order.paymentMethod}
                </p>
              </div>

              <div>
                <p className="mb-1 text-xs text-gray-500">
                  Total Amount
                </p>

                <p className="text-xl font-bold text-[#171717]">
                  ৳{Number(order.total || 0).toLocaleString('en-BD')}
                </p>
              </div>

            </div>

            {/* Ordered Products */}
            <div className="border-t border-gray-100 pt-5 sm:pt-6">

              <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-[#171717] sm:text-lg">
                <ShoppingBag size={19} />
                Ordered Products
              </h3>

              <div className="space-y-3">
                {(order.products || []).map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-3 rounded-lg bg-[#F8F6F2] p-3 sm:gap-4 sm:p-4"
                  >
                    <p className="min-w-0 break-words text-xs font-medium text-gray-800 sm:text-sm">
                      {item.name || 'Product'}
                    </p>

                    <p className="shrink-0 text-xs text-gray-600 sm:text-sm">
                      Qty: {item.quantity}
                    </p>
                  </div>
                ))}
              </div>

            </div>

          </div>
        )}

        {/* Footer Note */}
        <p className="mt-6 px-2 text-center text-[10px] leading-5 text-gray-400 sm:mt-7 sm:text-xs">
          Need help? Contact Naher Bags customer support.
        </p>

      </div>
    </div>
  )
}

export default TrackOrder
