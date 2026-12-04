
import { Routes, Route, Outlet } from 'react-router-dom'
import { Truck, ShieldCheck, RefreshCw } from 'lucide-react'

import AnnouncementBar from './components/AnnouncementBar'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import CategorySection from './components/CategorySection'
import ProductSection from './components/ProductSection'
import NewArrivals from './components/NewArrivals'
import SpecialOffers from './components/SpecialOffers'
import Newsletter from './components/Newsletter'
import Footer from './components/Footer'
import WhatsAppButton from './components/WhatsAppButton'

import Shop from './pages/Shop'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import Register from './pages/Register'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import Dashboard from './pages/Dashboard'
import TrackOrder from './pages/TrackOrder'

// Admin Pages
import AdminDashboard from './admin/pages/AdminDashboard'
import AdminProducts from './admin/pages/AdminProducts'
import AdminRoute from './admin/AdminRoute'

// Home Page
function Home() {
  return (
    <>
      <HeroSection />

      <section className="border-b border-gray-100 py-8">
        <div className="container-width grid grid-cols-1 gap-7 sm:grid-cols-3">

          <div className="flex items-center justify-center gap-3">
            <Truck className="text-brand-gold" size={27} />
            <div>
              <p className="text-sm font-semibold">Fast Delivery</p>
              <p className="text-xs text-gray-500">
                Across Bangladesh
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <ShieldCheck className="text-brand-gold" size={27} />
            <div>
              <p className="text-sm font-semibold">Quality Products</p>
              <p className="text-xs text-gray-500">
                Carefully selected bags
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <RefreshCw className="text-brand-gold" size={27} />
            <div>
              <p className="text-sm font-semibold">Easy Support</p>
              <p className="text-xs text-gray-500">
                Here to help you
              </p>
            </div>
          </div>

        </div>
      </section>

      <CategorySection />
      <ProductSection />
      <SpecialOffers />
      <NewArrivals />
      <Newsletter />
    </>
  )
}

// Customer Website Layout
function Layout() {
  return (
    <div className="min-h-screen bg-white">
      <AnnouncementBar />
      <Navbar />
      <Outlet />
      <Footer />
      <WhatsAppButton />
    </div>
  )
}

// Admin Layout
function AdminLayout() {
  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <Outlet />
    </div>
  )
}

// Main App
function App() {
  return (
    <Routes>

      {/* Customer Website */}
      <Route path="/" element={<Layout />}>

        <Route index element={<Home />} />

        <Route path="shop" element={<Shop />} />
        <Route path="product/:id" element={<ProductDetails />} />

        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="order-success" element={<OrderSuccess />} />

        <Route path="track-order" element={<TrackOrder />} />

        <Route path="register" element={<Register />} />
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />

        <Route path="dashboard" element={<Dashboard />} />

      </Route>

      {/* Protected Admin Panel */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>

          {/* Admin Dashboard */}
          <Route index element={<AdminDashboard />} />

          {/* Product Management */}
          <Route path="products" element={<AdminProducts />} />

        </Route>
      </Route>

    </Routes>
  )
}

export default App
