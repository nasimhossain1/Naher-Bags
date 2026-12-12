
import { useEffect, useState } from 'react'
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
} from 'firebase/firestore'
import {
  Package,
  RefreshCw,
  Search,
  Eye,
  X,
  MessageCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { db } from '../../firebase/firebase.config'

const orderStatuses = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
]

const formatMoney = (amount) =>
  `৳${Number(amount || 0).toLocaleString('en-BD')}`

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [updating, setUpdating] = useState(null)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'orders'),
      (snapshot) => {
        const orderList = snapshot.docs.map((item) => ({
          firestoreId: item.id,
          ...item.data(),
        }))

        orderList.sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        )

        setOrders(orderList)
        setLoading(false)
      },
      (error) => {
        console.error(error)
        toast.error('Failed to load orders')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  const handleStatusChange = async (order, newStatus) => {
    try {
      setUpdating(order.firestoreId)

      await updateDoc(
        doc(db, 'orders', order.firestoreId),
        { status: newStatus }
      )

      toast.success(`Order status changed to ${newStatus}`)
    } catch (error) {
      console.error(error)
      toast.error('Failed to update order status')
    } finally {
      setUpdating(null)
    }
  }

  // WhatsApp Contact
  const contactWhatsApp = (order) => {
    const rawPhone = String(order.customer?.phone || '')
    let phone = rawPhone.replace(/\D/g, '')

    if (phone.startsWith('01') && phone.length === 11) {
      phone = '88' + phone
    } else if (phone.startsWith('1') && phone.length === 10) {
      phone = '880' + phone
    }

    if (!phone || phone.length < 10) {
      toast.error('Customer phone number is invalid')
      return
    }

    const message = `Assalamu Alaikum ${order.customer?.name || 'Customer'}!

Thank you for ordering from Naher Bags.

Your order details:
Order ID: ${order.orderId}
Total Amount: ${formatMoney(order.total)}
Payment Method: ${order.paymentMethod || 'Cash on Delivery'}
Order Status: ${order.status || 'Pending'}

We are contacting you to confirm your order.

Thank you for choosing Naher Bags.
Carry Your Style.`

    const whatsappURL = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`

    window.open(whatsappURL, '_blank', 'noopener,noreferrer')
  }

  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase()

    return (
      (order.orderId || '').toLowerCase().includes(searchText) ||
      (order.customer?.name || '').toLowerCase().includes(searchText) ||
      (order.customer?.phone || '').includes(searchText)
    )
  })

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-blue-100 text-blue-700'
      case 'Shipped':
        return 'bg-purple-100 text-purple-700'
      case 'Delivered':
        return 'bg-green-100 text-green-700'
      case 'Cancelled':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-yellow-100 text-yellow-700'
    }
  }

  const formatDate = (date) => {
    if (!date) return 'N/A'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return 'N/A'

    return parsedDate.toLocaleString('en-BD')
  }

  const renderStatusSelect = (order) => (
    <select
      value={
        orderStatuses.includes(order.status)
          ? order.status
          : 'Pending'
      }
      disabled={updating === order.firestoreId}
      onChange={(e) =>
        handleStatusChange(order, e.target.value)
      }
      className={`max-w-full rounded-full border-0 px-3 py-2 text-xs font-semibold outline-none disabled:opacity-50 ${getStatusStyle(order.status)}`}
    >
      {orderStatuses.map((status) => (
        <option key={status} value={status}>
          {status}
        </option>
      ))}
    </select>
  )

  return (
    <div className="space-y-4 sm:space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Orders Management
          </h1>

          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            View and manage all customer orders.
          </p>
        </div>

        <div className="flex w-full items-center gap-3 rounded-lg bg-white px-4 py-3 shadow-sm sm:w-auto">

          <Package size={20} className="shrink-0 text-gray-500" />

          <span className="text-sm font-semibold">
            Total Orders: {orders.length}
          </span>

        </div>

      </div>

      {/* Search */}
      <div className="rounded-xl bg-white p-3 shadow-sm sm:p-4">

        <div className="relative">

          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search by Order ID, customer name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-w-0 rounded-lg border border-gray-200 py-3 pl-10 pr-3 text-xs outline-none transition focus:border-gray-500 sm:px-4 sm:pl-10 sm:text-sm"
          />

        </div>

      </div>

      {/* Orders Container */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">

        <div className="flex items-center justify-between border-b p-4 sm:p-5">

          <h2 className="text-sm font-semibold text-gray-900 sm:text-base">
            All Orders
          </h2>

          <RefreshCw
            size={19}
            className={`text-gray-500 ${loading ? 'animate-spin' : ''}`}
          />

        </div>

        {loading ? (

          <div className="p-10 text-center text-sm text-gray-500">
            Loading orders...
          </div>

        ) : filteredOrders.length === 0 ? (

          <div className="p-10 text-center text-sm text-gray-500">
            No orders found.
          </div>

        ) : (

          <>
            {/* Mobile Order Cards */}
            <div className="space-y-3 p-3 lg:hidden sm:p-4">

              {filteredOrders.map((order) => (

                <div
                  key={order.firestoreId}
                  className="rounded-xl border border-gray-100 p-3 sm:p-4"
                >

                  <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0">

                      <p className="break-all text-xs font-bold text-gray-900 sm:text-sm">
                        {order.orderId || order.firestoreId}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-gray-800">
                        {order.customer?.name || 'N/A'}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {order.customer?.phone || 'N/A'}
                      </p>

                    </div>

                    <div className="shrink-0 text-right">

                      <p className="text-sm font-bold text-gray-900">
                        {formatMoney(order.total)}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                        {formatDate(order.createdAt)}
                      </p>

                    </div>

                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3">

                    <div className="min-w-0">
                      {renderStatusSelect(order)}
                    </div>

                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex shrink-0 items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-200"
                    >
                      <Eye size={15} />
                      View Details
                    </button>

                  </div>

                </div>

              ))}

            </div>

            {/* Desktop Orders Table */}
            <div className="hidden overflow-x-auto lg:block">

              <table className="w-full min-w-[850px] text-left text-sm">

                <thead className="bg-gray-50 text-gray-600">

                  <tr>
                    <th className="px-5 py-4">Order ID</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>

                </thead>

                <tbody className="divide-y">

                  {filteredOrders.map((order) => (

                    <tr key={order.firestoreId}>

                      <td className="px-5 py-4 font-medium text-gray-800">
                        {order.orderId || order.firestoreId}
                      </td>

                      <td className="px-5 py-4">

                        <p className="font-medium text-gray-800">
                          {order.customer?.name || 'N/A'}
                        </p>

                        <p className="text-xs text-gray-500">
                          {order.customer?.phone || 'N/A'}
                        </p>

                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        {formatMoney(order.total)}
                      </td>

                      <td className="px-5 py-4">
                        {renderStatusSelect(order)}
                      </td>

                      <td className="px-5 py-4">

                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 font-medium text-gray-700 transition hover:bg-gray-200"
                        >
                          <Eye size={16} />
                          View
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>
          </>
        )}

      </div>

      {/* Order Details Modal */}
      {selectedOrder && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4"
          onClick={() => setSelectedOrder(null)}
        >

          <div
            className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:max-h-[90vh] sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="mb-5 flex items-center justify-between gap-3">

              <h2 className="text-lg font-bold sm:text-xl">
                Order Details
              </h2>

              <button
                onClick={() => setSelectedOrder(null)}
                className="shrink-0 rounded-lg p-2 transition hover:bg-gray-100"
                aria-label="Close order details"
              >
                <X size={22} />
              </button>

            </div>

            {/* Customer Information */}
            <div className="space-y-3 break-words text-xs sm:text-sm">

              <p>
                <strong>Order ID:</strong>{' '}
                {selectedOrder.orderId || selectedOrder.firestoreId}
              </p>

              <p>
                <strong>Customer:</strong>{' '}
                {selectedOrder.customer?.name || 'N/A'}
              </p>

              <p>
                <strong>Phone:</strong>{' '}
                {selectedOrder.customer?.phone || 'N/A'}
              </p>

              <p>
                <strong>Email:</strong>{' '}
                {selectedOrder.customer?.email || 'N/A'}
              </p>

              <p>
                <strong>Address:</strong>{' '}
                {[
                  selectedOrder.customer?.address,
                  selectedOrder.customer?.city,
                  selectedOrder.customer?.district,
                ].filter(Boolean).join(', ') || 'N/A'}
              </p>

              <p>
                <strong>Payment:</strong>{' '}
                {selectedOrder.paymentMethod || 'Cash on Delivery'}
              </p>

              <p>
                <strong>Date:</strong>{' '}
                {formatDate(selectedOrder.createdAt)}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                {selectedOrder.status || 'Pending'}
              </p>

            </div>

            {/* Products */}
            <div className="my-5 border-t pt-5">

              <h3 className="mb-3 text-sm font-bold sm:text-base">
                Products
              </h3>

              <div className="space-y-3">

                {(selectedOrder.products || []).map((product, index) => (

                  <div
                    key={index}
                    className="flex min-w-0 items-center gap-2 rounded-lg bg-gray-50 p-2 sm:gap-3 sm:p-3"
                  >

                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover sm:h-16 sm:w-16"
                    />

                    <div className="min-w-0 flex-1">

                      <p className="break-words text-xs font-semibold sm:text-sm">
                        {product.name}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                        Quantity: {product.quantity}
                      </p>

                    </div>

                    <p className="shrink-0 text-xs font-semibold sm:text-sm">
                      {formatMoney(
                        Number(product.price || 0) *
                        Number(product.quantity || 0)
                      )}
                    </p>

                  </div>

                ))}

              </div>

            </div>

            {/* Total */}
            <div className="space-y-2 border-t pt-4 text-xs sm:text-sm">

              <p className="flex justify-between gap-3">
                Subtotal
                <strong>{formatMoney(selectedOrder.subtotal)}</strong>
              </p>

              <p className="flex justify-between gap-3">
                Delivery Charge
                <strong>{formatMoney(selectedOrder.deliveryCharge)}</strong>
              </p>

              <p className="flex justify-between gap-3 text-base font-bold sm:text-lg">
                Total
                <span>{formatMoney(selectedOrder.total)}</span>
              </p>

            </div>

            {/* WhatsApp Contact */}
            <button
              onClick={() => contactWhatsApp(selectedOrder)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 py-3 text-xs font-semibold text-white transition hover:bg-green-700 sm:mt-6 sm:text-sm"
            >
              <MessageCircle size={19} />
              Contact Customer on WhatsApp
            </button>

            <button
              onClick={() => setSelectedOrder(null)}
              className="mt-3 w-full rounded-lg bg-gray-900 py-3 text-xs font-semibold text-white transition hover:bg-gray-800 sm:text-sm"
            >
              Close
            </button>

          </div>

        </div>

      )}

    </div>
  )
}

export default AdminOrders
