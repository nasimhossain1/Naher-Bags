
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  UserRound,
  Package,
  Heart,
  LogOut,
  Mail,
  ArrowRight,
} from 'lucide-react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import toast from 'react-hot-toast'

import { useAuth } from '../context/AuthContext'
import { auth, db } from '../firebase/firebase.config'

function Dashboard() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('profile')
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return

      setOrdersLoading(true)

      try {
        const ordersQuery = query(
          collection(db, 'orders'),
          where('userId', '==', user.uid),
        )

        const snapshot = await getDocs(ordersQuery)

        const orderList = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }))

        setOrders(orderList)
      } catch (error) {
        console.error('Orders loading error:', error)
        toast.error('Could not load your orders.')
      } finally {
        setOrdersLoading(false)
      }
    }

    fetchOrders()
  }, [user])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Loading your account...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const menuItems = [
    { id: 'profile', name: 'My Profile', icon: UserRound },
    { id: 'orders', name: 'My Orders', icon: Package },
    { id: 'wishlist', name: 'My Wishlist', icon: Heart },
  ]

  return (
    <section className="min-h-screen bg-brand-cream px-4 py-12">
      <div className="container-width">

        {/* Dashboard Heading */}
        <div className="mb-8">
          <p className="text-sm font-medium uppercase tracking-[3px] text-brand-gold">
            My Account
          </p>

          <h1 className="mt-2 text-3xl font-bold text-brand-black">
            Customer Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Welcome back, {user.displayName || user.email}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-4">

          {/* Sidebar */}
          <aside className="h-fit bg-white p-5 shadow-sm">
            <div className="mb-6 border-b border-gray-100 pb-5">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-cream">
                <UserRound size={27} className="text-brand-gold" />
              </div>

              <h2 className="mt-3 font-semibold text-brand-black">
                {user.displayName || 'Customer'}
              </h2>

              <p className="mt-1 break-all text-xs text-gray-500">
                {user.email}
              </p>
            </div>

            <nav className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium transition ${
                      activeTab === item.id
                        ? 'bg-brand-black text-white'
                        : 'text-gray-600 hover:bg-brand-cream'
                    }`}
                  >
                    <Icon size={19} />
                    {item.name}
                  </button>
                )
              })}
            </nav>

            <button
              onClick={handleLogout}
              className="mt-6 flex w-full items-center gap-3 border-t border-gray-100 px-4 pt-5 text-sm font-medium text-red-600 hover:text-red-700"
            >
              <LogOut size={19} />
              Logout
            </button>
          </aside>

          {/* Dashboard Content */}
          <div className="min-h-[400px] bg-white p-6 shadow-sm sm:p-8 lg:col-span-3">

            {/* Profile */}
            {activeTab === 'profile' && (
              <div>
                <h2 className="text-xl font-bold text-brand-black">
                  My Profile
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Your account information.
                </p>

                <div className="mt-8 space-y-6">

                  <div className="flex items-start gap-4 border-b border-gray-100 pb-5">
                    <UserRound className="text-brand-gold" size={22} />

                    <div>
                      <p className="text-xs text-gray-400">Full Name</p>
                      <p className="mt-1 font-medium text-brand-black">
                        {user.displayName || 'Not provided'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 border-b border-gray-100 pb-5">
                    <Mail className="text-brand-gold" size={22} />

                    <div>
                      <p className="text-xs text-gray-400">Email Address</p>
                      <p className="mt-1 break-all font-medium text-brand-black">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 border-b border-gray-100 pb-5">
                    <UserRound className="text-brand-gold" size={22} />

                    <div>
                      <p className="text-xs text-gray-400">Account Provider</p>
                      <p className="mt-1 font-medium capitalize text-brand-black">
                        {user.providerData?.[0]?.providerId?.replace('.com', '') || 'Email'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">User ID</p>
                    <p className="mt-1 break-all text-xs text-gray-500">
                      {user.uid}
                    </p>
                  </div>

                </div>
              </div>
            )}

            {/* Orders */}
            {activeTab === 'orders' && (
              <div>
                <h2 className="text-xl font-bold text-brand-black">
                  My Orders
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  View your previous purchases.
                </p>

                {ordersLoading ? (
                  <p className="py-12 text-center text-gray-500">
                    Loading orders...
                  </p>
                ) : orders.length > 0 ? (
                  <div className="mt-7 space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="border border-gray-100 p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs text-gray-400">
                              Order ID
                            </p>
                            <p className="mt-1 font-semibold text-brand-black">
                              {order.orderId || order.id}
                            </p>
                          </div>

                          <span className="bg-brand-cream px-3 py-1 text-xs font-medium text-brand-black">
                            {order.status || 'Pending'}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                          <p className="text-sm text-gray-500">
                            Total Amount
                          </p>
                          <p className="font-bold text-brand-black">
                            ৳{Number(order.total || 0).toLocaleString('en-BD')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-16 text-center">
                    <Package
                      size={48}
                      className="mx-auto text-brand-gold"
                    />

                    <h3 className="mt-5 text-lg font-semibold text-brand-black">
                      No Orders Yet
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      You haven't placed any orders yet.
                    </p>

                    <Link
                      to="/shop"
                      className="mt-6 inline-flex items-center gap-2 bg-brand-black px-6 py-3 text-sm font-medium text-white hover:bg-brand-gold"
                    >
                      Start Shopping
                      <ArrowRight size={17} />
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Wishlist */}
            {activeTab === 'wishlist' && (
              <div>
                <h2 className="text-xl font-bold text-brand-black">
                  My Wishlist
                </h2>

                <div className="py-16 text-center">
                  <Heart
                    size={48}
                    className="mx-auto text-brand-gold"
                  />

                  <h3 className="mt-5 text-lg font-semibold text-brand-black">
                    Your Wishlist is Empty
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    Your favourite bags will appear here.
                  </p>

                  <Link
                    to="/shop"
                    className="mt-6 inline-flex items-center gap-2 bg-brand-black px-6 py-3 text-sm font-medium text-white hover:bg-brand-gold"
                  >
                    Explore Bags
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </section>
  )
}

export default Dashboard
