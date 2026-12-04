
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
    <div className="min-h-screen bg-[#F5F0E8] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-gray-500">
              Naher Bags / Admin
            </p>

            <h1 className="text-3xl font-bold text-[#171717]">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-gray-600">
              Welcome to your store management panel.
            </p>
          </div>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-[#171717] px-4 py-3 text-sm font-semibold text-white hover:bg-[#B89B72] disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.title}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      {item.title}
                    </p>

                    <h2 className="mt-3 text-3xl font-bold text-[#171717]">
                      {loading ? '...' : item.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${item.color}`}>
                    <Icon size={25} />
                  </div>
                </div>

                <p className="mt-4 text-xs text-gray-500">
                  {item.note}
                </p>
              </div>
            )
          })}
        </div>

        {/* Overview */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">

          <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#171717]">
                Sales Overview
              </h2>

              <TrendingUp className="text-green-600" />
            </div>

            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <DollarSign size={45} className="text-[#B89B72]" />

              <h3 className="mt-4 text-lg font-semibold">
                Sales Analytics
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Revenue from delivered orders
              </p>

              <h2 className="mt-3 text-3xl font-bold text-green-700">
                {loading ? '...' : formatMoney(stats.revenue)}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {stats.delivered} completed sales
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#171717]">
              Quick Summary
            </h2>

            <div className="mt-6 space-y-6">

              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-yellow-100 p-3 text-yellow-700">
                  <Clock size={21} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Pending Orders
                  </p>
                  <p className="font-bold">
                    {loading ? '...' : stats.pending}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-green-100 p-3 text-green-700">
                  <PackageCheck size={21} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Delivered Orders
                  </p>
                  <p className="font-bold">
                    {loading ? '...' : stats.delivered}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                  <ArrowUpRight size={21} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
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
        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#171717]">
            Recent Orders
          </h2>

          {loading ? (
            <p className="py-12 text-center text-gray-500">
              Loading orders...
            </p>
          ) : recentOrders.length === 0 ? (
            <div className="py-12 text-center">
              <ShoppingCart
                size={40}
                className="mx-auto text-gray-300"
              />

              <p className="mt-4 font-medium text-gray-600">
                No orders found.
              </p>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="px-3 py-4">Order ID</th>
                    <th className="px-3 py-4">Customer</th>
                    <th className="px-3 py-4">Date</th>
                    <th className="px-3 py-4">Total</th>
                    <th className="px-3 py-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr
                      key={order.firestoreId}
                      className="border-b last:border-0"
                    >
                      <td className="px-3 py-4 font-semibold">
                        {order.orderId || order.firestoreId}
                      </td>

                      <td className="px-3 py-4">
                        {order.customer?.name || 'Customer'}
                      </td>

                      <td className="px-3 py-4">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString('en-BD')
                          : 'N/A'}
                      </td>

                      <td className="px-3 py-4 font-semibold">
                        {formatMoney(order.total)}
                      </td>

                      <td className="px-3 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          order.status?.toLowerCase() === 'delivered'
                            ? 'bg-green-100 text-green-700'
                            : order.status?.toLowerCase() === 'pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-gray-100 text-gray-700'
                        }`}>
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
