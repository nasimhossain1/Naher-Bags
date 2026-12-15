
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { updateProfile } from 'firebase/auth'
import {
  UserRound,
  Package,
  Heart,
  LogOut,
  Mail,
  ArrowRight,
  CalendarDays,
  ShoppingBag,
  RefreshCw,
  MapPin,
  Pencil,
  Save,
  X,
} from 'lucide-react'
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
} from 'firebase/firestore'
import toast from 'react-hot-toast'

import { useAuth } from '../context/AuthContext'
import { db } from '../firebase/firebase.config'

function formatOrderDate(date) {
  if (!date) return 'Date unavailable'

  const parsedDate = date?.toDate
    ? date.toDate()
    : new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable'
  }

  return parsedDate.toLocaleString('en-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function getStatusStyle(status) {
  const styles = {
    Pending: 'bg-yellow-100 text-yellow-700',
    Confirmed: 'bg-blue-100 text-blue-700',
    Shipped: 'bg-purple-100 text-purple-700',
    Delivered: 'bg-green-100 text-green-700',
    Cancelled: 'bg-red-100 text-red-700',
  }

  return styles[status] || 'bg-gray-100 text-gray-700'
}

function Dashboard() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('profile')
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)

  const [profileName, setProfileName] = useState('')
  const [editName, setEditName] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)

  useEffect(() => {
    if (user) {
      setProfileName(user.displayName || '')
      setEditName(user.displayName || '')
    }
  }, [user])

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

      orderList.sort((a, b) => {
        const dateA = a.createdAt?.toDate
          ? a.createdAt.toDate().getTime()
          : new Date(a.createdAt || 0).getTime()

        const dateB = b.createdAt?.toDate
          ? b.createdAt.toDate().getTime()
          : new Date(b.createdAt || 0).getTime()

        return dateB - dateA
      })

      setOrders(orderList)
    } catch (error) {
      console.error('Orders loading error:', error)
      toast.error('Could not load your orders.')
    } finally {
      setOrdersLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchOrders()
    }
  }, [user])

  const handleSaveProfile = async () => {
    const newName = editName.trim()

    if (!newName) {
      toast.error('Please enter your name.')
      return
    }

    if (newName.length > 100) {
      toast.error('Name cannot exceed 100 characters.')
      return
    }

    if (newName === profileName) {
      setIsEditing(false)
      return
    }

    setSavingProfile(true)

    try {
      await updateDoc(doc(db, 'users', user.uid), {
        name: newName,
      })

      await updateProfile(user, {
        displayName: newName,
      })

      setProfileName(newName)
      setEditName(newName)
      setIsEditing(false)

      toast.success('Profile updated successfully!')
    } catch (error) {
      console.error('Profile update error:', error)
      toast.error('Could not update profile. Please try again.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleCancelEdit = () => {
    setEditName(profileName)
    setIsEditing(false)
  }

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      toast.error('Logout failed. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-sm text-gray-500">
          Loading your account...
        </p>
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
    <section className="min-h-screen overflow-x-hidden bg-brand-cream px-3 py-7 sm:px-5 sm:py-10 lg:px-6 lg:py-12">
      <div className="container-width">

        {/* Dashboard Heading */}
        <div className="mb-6 sm:mb-8">
          <p className="text-xs font-medium uppercase tracking-[3px] text-brand-gold sm:text-sm">
            My Account
          </p>

          <h1 className="mt-2 text-2xl font-bold text-brand-black sm:text-3xl">
            Customer Dashboard
          </h1>

          <p className="mt-2 break-words text-xs text-gray-500 sm:text-sm">
            Welcome back, {profileName || user.email}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-7">

          {/* Sidebar */}
          <aside className="h-fit min-w-0 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center gap-3 border-b border-gray-100 pb-4 sm:mb-6 sm:block sm:pb-5">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-cream sm:h-14 sm:w-14">
                <UserRound size={25} className="text-brand-gold" />
              </div>

              <div className="min-w-0 sm:mt-3">
                <h2 className="truncate text-sm font-semibold text-brand-black sm:text-base">
                  {profileName || 'Customer'}
                </h2>

                <p className="mt-1 break-all text-[10px] text-gray-500 sm:text-xs">
                  {user.email}
                </p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="grid grid-cols-3 gap-2 sm:grid-cols-1 sm:space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex min-w-0 flex-col items-center justify-center gap-2 rounded-lg px-2 py-3 text-center text-[11px] font-medium transition sm:flex-row sm:justify-start sm:gap-3 sm:px-4 sm:py-3 sm:text-left sm:text-sm ${
                      activeTab === item.id
                        ? 'bg-brand-black text-white'
                        : 'text-gray-600 hover:bg-brand-cream'
                    }`}
                  >
                    <Icon size={19} className="shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </button>
                )
              })}
            </nav>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="mt-4 flex w-full items-center justify-center gap-2 border-t border-gray-100 px-2 pt-4 text-xs font-medium text-red-600 transition hover:text-red-700 sm:mt-6 sm:justify-start sm:gap-3 sm:px-4 sm:pt-5 sm:text-sm"
            >
              <LogOut size={18} />
              Logout
            </button>
          </aside>

          {/* Dashboard Content */}
          <div className="min-h-[400px] min-w-0 bg-white p-4 shadow-sm sm:p-6 lg:col-span-3 lg:p-8">

            {/* Profile */}
            {activeTab === 'profile' && (
              <div>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-bold text-brand-black sm:text-xl">
                      My Profile
                    </h2>

                    <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                      Manage your account information.
                    </p>
                  </div>

                  {!isEditing && (
                    <button
                      onClick={() => {
                        setEditName(profileName)
                        setIsEditing(true)
                      }}
                      className="flex items-center justify-center gap-2 border border-gray-200 px-4 py-2.5 text-xs font-medium text-gray-600 transition hover:border-brand-gold hover:text-brand-gold sm:text-sm"
                    >
                      <Pencil size={16} />
                      Edit Profile
                    </button>
                  )}
                </div>

                <div className="mt-6 space-y-5 sm:mt-8 sm:space-y-6">

                  {/* Full Name */}
                  <div className="flex min-w-0 items-start gap-3 border-b border-gray-100 pb-4 sm:gap-4 sm:pb-5">
                    <UserRound className="shrink-0 text-brand-gold" size={22} />

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-400">
                        Full Name
                      </p>

                      {isEditing ? (
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          maxLength={100}
                          placeholder="Enter your full name"
                          className="mt-2 w-full border border-gray-300 px-3 py-2 text-sm text-brand-black outline-none focus:border-brand-gold"
                        />
                      ) : (
                        <p className="mt-1 break-words text-sm font-medium text-brand-black">
                          {profileName || 'Not provided'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex min-w-0 items-start gap-3 border-b border-gray-100 pb-4 sm:gap-4 sm:pb-5">
                    <Mail className="shrink-0 text-brand-gold" size={22} />

                    <div className="min-w-0">
                      <p className="text-xs text-gray-400">
                        Email Address
                      </p>

                      <p className="mt-1 break-all text-sm font-medium text-brand-black">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  {/* Account Provider */}
                  <div className="flex min-w-0 items-start gap-3 border-b border-gray-100 pb-4 sm:gap-4 sm:pb-5">
                    <UserRound className="shrink-0 text-brand-gold" size={22} />

                    <div className="min-w-0">
                      <p className="text-xs text-gray-400">
                        Account Provider
                      </p>

                      <p className="mt-1 break-words text-sm font-medium capitalize text-brand-black">
                        {user.providerData?.[0]?.providerId?.replace('.com', '') || 'Email'}
                      </p>
                    </div>
                  </div>

                  {/* User ID */}
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">
                      User ID
                    </p>

                    <p className="mt-1 break-all text-[11px] text-gray-500 sm:text-xs">
                      {user.uid}
                    </p>
                  </div>

                  {/* Save and Cancel */}
                  {isEditing && (
                    <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                      <button
                        onClick={handleSaveProfile}
                        disabled={savingProfile}
                        className="flex items-center justify-center gap-2 bg-brand-black px-5 py-3 text-xs font-medium text-white transition hover:bg-brand-gold disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                      >
                        <Save size={17} />
                        {savingProfile ? 'Saving...' : 'Save Changes'}
                      </button>

                      <button
                        onClick={handleCancelEdit}
                        disabled={savingProfile}
                        className="flex items-center justify-center gap-2 border border-gray-200 px-5 py-3 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 sm:text-sm"
                      >
                        <X size={17} />
                        Cancel
                      </button>
                    </div>
                  )}

                </div>
              </div>
            )}

            {/* Orders */}
            {activeTab === 'orders' && (
              <div>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-bold text-brand-black sm:text-xl">
                      My Orders
                    </h2>

                    <p className="mt-2 text-xs text-gray-500 sm:text-sm">
                      View your previous purchases and order details.
                    </p>
                  </div>

                  <button
                    onClick={fetchOrders}
                    disabled={ordersLoading}
                    className="flex w-full items-center justify-center gap-2 border border-gray-200 px-4 py-2.5 text-xs font-medium text-gray-600 transition hover:border-brand-gold hover:text-brand-gold disabled:opacity-50 sm:w-auto sm:text-sm"
                  >
                    <RefreshCw
                      size={16}
                      className={ordersLoading ? 'animate-spin' : ''}
                    />
                    Refresh
                  </button>
                </div>

                {/* Order Summary */}
                <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4">
                  <div className="min-w-0 bg-brand-cream p-3 sm:p-4">
                    <Package size={21} className="text-brand-gold" />

                    <p className="mt-2 text-xl font-bold text-brand-black sm:mt-3 sm:text-2xl">
                      {orders.length}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                      Total Orders
                    </p>
                  </div>

                  <div className="min-w-0 bg-brand-cream p-3 sm:p-4">
                    <ShoppingBag size={21} className="text-brand-gold" />

                    <p className="mt-2 text-xl font-bold text-brand-black sm:mt-3 sm:text-2xl">
                      {orders.filter((order) => order.status === 'Delivered').length}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                      Delivered Orders
                    </p>
                  </div>
                </div>

                {/* Loading */}
                {ordersLoading ? (
                  <div className="py-16 text-center">
                    <RefreshCw
                      size={30}
                      className="mx-auto animate-spin text-brand-gold"
                    />

                    <p className="mt-4 text-sm text-gray-500">
                      Loading your orders...
                    </p>
                  </div>
                ) : orders.length > 0 ? (
                  <div className="mt-6 space-y-4 sm:mt-7 sm:space-y-6">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="min-w-0 border border-gray-200"
                      >
                        {/* Order Header */}
                        <div className="flex flex-col gap-3 bg-gray-50 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4">
                          <div className="min-w-0">
                            <p className="text-[10px] text-gray-400 sm:text-xs">
                              Order ID
                            </p>

                            <p className="mt-1 break-all text-xs font-semibold text-brand-black sm:text-sm">
                              {order.orderId || order.id}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <span className="text-[10px] text-gray-500 sm:hidden">
                              Order Status
                            </span>

                            <span
                              className={`rounded-full px-3 py-1.5 text-[10px] font-semibold sm:text-xs ${getStatusStyle(order.status)}`}
                            >
                              {order.status || 'Pending'}
                            </span>
                          </div>
                        </div>

                        <div className="p-3 sm:p-5">
                          {/* Date */}
                          <div className="flex items-start gap-2 text-xs text-gray-500 sm:text-sm">
                            <CalendarDays
                              size={17}
                              className="mt-0.5 shrink-0 text-brand-gold"
                            />

                            <span>
                              {formatOrderDate(order.createdAt)}
                            </span>
                          </div>

                          {/* Products */}
                          <div className="mt-4 sm:mt-5">
                            <h3 className="mb-3 text-xs font-semibold text-brand-black sm:text-sm">
                              Ordered Products
                            </h3>

                            <div className="space-y-3 sm:space-y-4">
                              {(order.products || []).map((product, index) => (
                                <div
                                  key={`${product.id || product.name || 'product'}-${index}`}
                                  className="flex min-w-0 items-center gap-2 border-b border-gray-100 pb-3 last:border-0 sm:gap-3 sm:pb-4"
                                >
                                  {product.image ? (
                                    <img
                                      src={product.image}
                                      alt={product.name || 'Product'}
                                      className="h-14 w-14 shrink-0 object-cover sm:h-16 sm:w-16"
                                    />
                                  ) : (
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-brand-cream sm:h-16 sm:w-16">
                                      <ShoppingBag className="text-brand-gold" />
                                    </div>
                                  )}

                                  <div className="min-w-0 flex-1">
                                    <p className="break-words text-xs font-medium text-brand-black sm:text-sm">
                                      {product.name || 'Product'}
                                    </p>

                                    <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                                      Quantity: {product.quantity || 1}
                                    </p>
                                  </div>

                                  <p className="shrink-0 text-xs font-semibold text-brand-black sm:text-sm">
                                    ৳{(
                                      Number(product.price || 0) *
                                      Number(product.quantity || 1)
                                    ).toLocaleString('en-BD')}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Delivery Information */}
                          <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-xs sm:text-sm">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-gray-500">
                                Subtotal
                              </span>

                              <span className="shrink-0 font-medium text-brand-black">
                                ৳{Number(order.subtotal || 0).toLocaleString('en-BD')}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-2 text-gray-500">
                                <MapPin size={15} />
                                Delivery Charge
                              </span>

                              <span className="shrink-0 font-medium text-brand-black">
                                ৳{Number(order.deliveryCharge || 0).toLocaleString('en-BD')}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                              <span className="font-semibold text-brand-black">
                                Total Amount
                              </span>

                              <span className="shrink-0 text-base font-bold text-brand-gold sm:text-lg">
                                ৳{Number(order.total || 0).toLocaleString('en-BD')}
                              </span>
                            </div>
                          </div>

                          {/* Payment Method */}
                          <div className="mt-4 flex flex-col gap-2 border-t border-gray-100 pt-3 text-[10px] text-gray-500 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:text-xs">
                            <span>
                              Payment: {order.paymentMethod || 'Cash on Delivery'}
                            </span>

                            {order.deliveryArea && (
                              <span>
                                Delivery: {order.deliveryArea}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center sm:py-16">
                    <Package
                      size={45}
                      className="mx-auto text-brand-gold sm:h-12 sm:w-12"
                    />

                    <h3 className="mt-5 text-base font-semibold text-brand-black sm:text-lg">
                      No Orders Yet
                    </h3>

                    <p className="mt-2 px-2 text-xs text-gray-500 sm:text-sm">
                      You haven't placed any orders yet.
                    </p>

                    <Link
                      to="/shop"
                      className="mt-6 inline-flex items-center justify-center gap-2 bg-brand-black px-5 py-3 text-xs font-medium text-white transition hover:bg-brand-gold sm:px-6 sm:text-sm"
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
                <h2 className="text-lg font-bold text-brand-black sm:text-xl">
                  My Wishlist
                </h2>

                <div className="py-12 text-center sm:py-16">
                  <Heart
                    size={45}
                    className="mx-auto text-brand-gold sm:h-12 sm:w-12"
                  />

                  <h3 className="mt-5 text-base font-semibold text-brand-black sm:text-lg">
                    Your Wishlist is Empty
                  </h3>

                  <p className="mt-2 px-2 text-xs text-gray-500 sm:text-sm">
                    Your favourite bags will appear here.
                  </p>

                  <Link
                    to="/shop"
                    className="mt-6 inline-flex items-center justify-center gap-2 bg-brand-black px-5 py-3 text-xs font-medium text-white transition hover:bg-brand-gold sm:px-6 sm:text-sm"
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
