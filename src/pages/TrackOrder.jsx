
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
      return <CheckCircle size={24} />
    }

    if (normalized === 'shipped' || normalized === 'out for delivery') {
      return <Truck size={24} />
    }

    return <Clock size={24} />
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
    <div className="min-h-screen bg-[#F8F6F2] py-16 px-4">
      <div className="max-w-3xl mx-auto">

        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-[#171717] text-white rounded-full flex items-center justify-center mx-auto mb-5">
            <Package size={30} />
          </div>

          <p className="text-[#B89B72] uppercase tracking-[4px] text-xs font-semibold mb-3">
            Naher Bags
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-[#171717] mb-3">
            Track Your Order
          </h1>

          <p className="text-gray-500 max-w-md mx-auto">
            Enter your order ID and phone number to check your order status.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-9">

          <form onSubmit={handleTrackOrder} className="space-y-5">

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Order ID
              </label>

              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                placeholder="Example: NB..."
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#B89B72] transition"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone Number
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#B89B72] transition"
                required
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#171717] hover:bg-[#B89B72] text-white font-semibold py-3.5 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                'Checking Order...'
              ) : (
                <>
                  <Search size={19} />
                  Track Order
                </>
              )}
            </button>

          </form>
        </div>

        {order && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-9 mt-7">

            <div className="flex items-center justify-between flex-wrap gap-3 border-b border-gray-100 pb-5 mb-5">
              <div>
                <p className="text-xs text-gray-500 mb-1">Order ID</p>
                <h2 className="font-bold text-[#171717] break-all">
                  {order.orderId}
                </h2>
              </div>

              <div className="flex items-center gap-2 bg-[#F5F0E8] text-[#8C704D] px-4 py-2 rounded-full text-sm font-semibold">
                {getStatusIcon(order.status)}
                {order.status}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-7">

              <div>
                <p className="text-xs text-gray-500 mb-1">Order Date</p>
                <p className="font-semibold text-gray-800">
                  {formatDate(order.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-1">Payment Method</p>
                <p className="font-semibold text-gray-800">
                  {order.paymentMethod}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-1">Total Amount</p>
                <p className="font-bold text-xl text-[#171717]">
                  ৳{Number(order.total || 0).toLocaleString('en-BD')}
                </p>
              </div>

            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="font-bold text-[#171717] mb-4 flex items-center gap-2">
                <ShoppingBag size={19} />
                Ordered Products
              </h3>

              <div className="space-y-3">
                {(order.products || []).map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between gap-4 bg-[#F8F6F2] p-4 rounded-lg"
                  >
                    <p className="font-medium text-gray-800">
                      {item.name || 'Product'}
                    </p>

                    <p className="text-gray-600 whitespace-nowrap">
                      Qty: {item.quantity}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        <p className="text-center text-xs text-gray-400 mt-7">
          Need help? Contact Naher Bags customer support.
        </p>

      </div>
    </div>
  )
}

export default TrackOrder
