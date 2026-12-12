
import { useEffect, useState } from 'react'
import {
  ShoppingBag,
  ShoppingCart,
  Users,
  DollarSign,
  Clock,
  PackageCheck,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react'

import { collection, getDocs } from 'firebase/firestore'
import { db } from '../../firebase/firebase.config'

const formatMoney = (amount) =>
  `৳${Number(amount || 0).toLocaleString('en-BD')}`

function AdminDashboard() {
  const [stats, setStats] = useState({
    revenue: 0,
    orders: 0,
    products: 0,
    customers: 0,
    pending: 0,
    delivered: 0,
  })

  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')

      const [ordersSnapshot, productsSnapshot, usersSnapshot] =
        await Promise.all([
          getDocs(collection(db, 'orders')),
          getDocs(collection(db, 'products')),
          getDocs(collection(db, 'users')),
        ])

      const orders = ordersSnapshot.docs.map((doc) => ({
        firestoreId: doc.id,
        ...doc.data(),
      }))

      const deliveredOrders = orders.filter(
        (order) => order.status?.toLowerCase() === 'delivered'
      )

      const pendingOrders = orders.filter(
        (order) => order.status?.toLowerCase() === 'pending'
      )

      const revenue = deliveredOrders.reduce(
        (total, order) => total + Number(order.total || 0),
        0
      )

      const sortedOrders = [...orders].sort((a, b) => {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      })

      setStats({
        revenue,
        orders: orders.length,
        products: productsSnapshot.size,
        customers: usersSnapshot.size,
        pending: pendingOrders.length,
        delivered: deliveredOrders.length,
      })

      setRecentOrders(sortedOrders.slice(0, 5))
    } catch (err) {
      console.error('Dashboard loading error:', err)
      setError('Could not load dashboard data. Please check Firestore rules.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const statCards = [
    {
      title: 'Total Revenue',
      value: formatMoney(stats.revenue),
      icon: DollarSign,
      color: 'bg-green-100 text-green-700',
      note: 'Total delivered sales',
    },
    {
      title: 'Total Orders',
      value: stats.orders,
      icon: ShoppingCart,
      color: 'bg-blue-100 text-blue-700',
      note: 'All customer orders',
    },
    {
      title: 'Total Products',
      value: stats.products,
      icon: ShoppingBag,
      color: 'bg-purple-100 text-purple-700',
      note: 'Available products',
    },
    {
      title: 'Customers',
      value: stats.customers,
      icon: Users,
      color: 'bg-orange-100 text-orange-700',
      note: 'Registered customers',
    },
  ]

  return (
    <div className="min-h-screen bg-[#F5F0E8] p-3 sm:p-5 md:p-6 lg:p-8">

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="mb-2 text-xs text-gray-500 sm:text-sm">
              Naher Bags / Admin
            </p>

            <h1 className="text-2xl font-bold text-[#171717] sm:text-3xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-xs text-gray-600 sm:text-sm">
              Welcome to your store management panel.
            </p>
          </div>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#171717] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#B89B72] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>

        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 sm:p-4 sm:text-sm">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">

          {statCards.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.title}
                className="min-w-0 rounded-xl bg-white p-3 shadow-sm sm:rounded-2xl sm:p-5 md:p-6"
              >

                <div className="flex items-start justify-between gap-2">

                  <div className="min-w-0">
                    <p className="text-[11px] text-gray-500 sm:text-sm">
                      {item.title}
                    </p>

                    <h2 className="mt-2 break-words text-xl font-bold text-[#171717] sm:mt-3 sm:text-3xl">
                      {loading ? '...' : item.value}
                    </h2>
                  </div>

                  <div className={`shrink-0 rounded-lg p-2 sm:rounded-xl sm:p-3 ${item.color}`}>
                    <Icon size={19} className="sm:h-[25px] sm:w-[25px]" />
                  </div>

                </div>

                <p className="mt-3 text-[10px] text-gray-500 sm:mt-4 sm:text-xs">
                  {item.note}
                </p>

              </div>
            )
          })}

        </div>

        {/* Overview */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:gap-6 lg:grid-cols-3">

          {/* Sales Overview */}
          <div className="rounded-xl bg-white p-4 shadow-sm sm:rounded-2xl sm:p-6 lg:col-span-2">

            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#171717] sm:text-xl">
                Sales Overview
              </h2>

              <TrendingUp size={21} className="text-green-600" />
            </div>

            <div className="flex min-h-56 flex-col items-center justify-center py-6 text-center sm:min-h-64">

              <DollarSign size={38} className="text-[#B89B72] sm:h-[45px] sm:w-[45px]" />

              <h3 className="mt-4 text-base font-semibold sm:text-lg">
                Sales Analytics
              </h3>

              <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                Revenue from delivered orders
              </p>

              <h2 className="mt-3 text-2xl font-bold text-green-700 sm:text-3xl">
                {loading ? '...' : formatMoney(stats.revenue)}
              </h2>

              <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                {stats.delivered} completed sales
              </p>

            </div>

          </div>

          {/* Quick Summary */}
          <div className="rounded-xl bg-white p-4 shadow-sm sm:rounded-2xl sm:p-6">

            <h2 className="text-lg font-bold text-[#171717] sm:text-xl">
              Quick Summary
            </h2>

            <div className="mt-5 space-y-5 sm:mt-6 sm:space-y-6">

              <div className="flex items-center gap-3">
                <div className="shrink-0 rounded-lg bg-yellow-100 p-2.5 text-yellow-700 sm:p-3">
                  <Clock size={20} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-500 sm:text-sm">
                    Pending Orders
                  </p>

                  <p className="font-bold">
                    {loading ? '...' : stats.pending}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="shrink-0 rounded-lg bg-green-100 p-2.5 text-green-700 sm:p-3">
                  <PackageCheck size={20} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-500 sm:text-sm">
                    Delivered Orders
                  </p>

                  <p className="font-bold">
                    {loading ? '...' : stats.delivered}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="shrink-0 rounded-lg bg-blue-100 p-2.5 text-blue-700 sm:p-3">
                  <ArrowUpRight size={20} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-500 sm:text-sm">
                    Store Status
                  </p>

                  <p className="font-bold text-green-600">
                    Active
                  </p>
                </div>
              </div>

            </div>

          </div>

        </div>

        {/* Recent Orders */}
        <div className="mt-6 rounded-xl bg-white p-4 shadow-sm sm:mt-8 sm:rounded-2xl sm:p-6">

          <h2 className="text-lg font-bold text-[#171717] sm:text-xl">
            Recent Orders
          </h2>

          {loading ? (

            <p className="py-10 text-center text-sm text-gray-500 sm:py-12">
              Loading orders...
            </p>

          ) : recentOrders.length === 0 ? (

            <div className="py-10 text-center sm:py-12">

              <ShoppingCart
                size={36}
                className="mx-auto text-gray-300"
              />

              <p className="mt-4 text-sm font-medium text-gray-600">
                No orders found.
              </p>

            </div>

          ) : (

            <div className="mt-5 overflow-x-auto sm:mt-6">

              <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">

                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="px-3 py-3 sm:py-4">Order ID</th>
                    <th className="px-3 py-3 sm:py-4">Customer</th>
                    <th className="px-3 py-3 sm:py-4">Date</th>
                    <th className="px-3 py-3 sm:py-4">Total</th>
                    <th className="px-3 py-3 sm:py-4">Status</th>
                  </tr>
                </thead>

                <tbody>

                  {recentOrders.map((order) => (

                    <tr
                      key={order.firestoreId}
                      className="border-b last:border-0"
                    >

                      <td className="px-3 py-3 font-semibold sm:py-4">
                        {order.orderId || order.firestoreId}
                      </td>

                      <td className="px-3 py-3 sm:py-4">
                        {order.customer?.name || 'Customer'}
                      </td>

                      <td className="px-3 py-3 sm:py-4">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString('en-BD')
                          : 'N/A'}
                      </td>

                      <td className="px-3 py-3 font-semibold sm:py-4">
                        {formatMoney(order.total)}
                      </td>

                      <td className="px-3 py-3 sm:py-4">
                        <span
                          className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold sm:px-3 sm:text-xs ${
                            order.status?.toLowerCase() === 'delivered'
                              ? 'bg-green-100 text-green-700'
                              : order.status?.toLowerCase() === 'pending'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {order.status || 'Unknown'}
                        </span>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </div>
  )
}

export default AdminDashboard
