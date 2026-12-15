
import { Routes, Route, Outlet, NavLink } from 'react-router-dom'
import {
  Truck,
  ShieldCheck,
  RefreshCw,
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Store,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'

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
import About from './pages/About'
import Contact from './pages/Contact'

// Admin Pages
import AdminDashboard from './admin/pages/AdminDashboard'
import AdminProducts from './admin/pages/AdminProducts'
import AdminOrders from './admin/pages/AdminOrders'
import AdminRoute from './admin/AdminRoute'

// Home Page
function Home() {
  return (
    <>
      <HeroSection />

      {/* Store Benefits */}
      <section className="border-b border-gray-100 py-6 sm:py-8">
        <div className="container-width grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-7">

          <div className="flex items-center justify-center gap-3">
            <Truck className="shrink-0 text-brand-gold" size={27} />

            <div>
              <p className="text-sm font-semibold">Fast Delivery</p>
              <p className="text-xs text-gray-500">
                Across Bangladesh
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <ShieldCheck className="shrink-0 text-brand-gold" size={27} />

            <div>
              <p className="text-sm font-semibold">Quality Products</p>
              <p className="text-xs text-gray-500">
                Carefully selected bags
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <RefreshCw className="shrink-0 text-brand-gold" size={27} />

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
    <div className="min-h-screen overflow-x-hidden bg-white">
      <AnnouncementBar />
      <Navbar />

      <main>
        <Outlet />
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  )
}

// Admin Layout with Responsive Sidebar
function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/admin',
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: 'Products',
      path: '/admin/products',
      icon: ShoppingBag,
    },
    {
      name: 'Orders',
      path: '/admin/orders',
      icon: ClipboardList,
    },
  ]

  return (
    <div className="min-h-screen bg-[#F5F0E8] md:flex">

      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-[#171717] p-3 text-white shadow-md sm:p-4 md:hidden">

        <div className="flex items-center gap-2">
          <Store size={23} className="text-[#B89B72]" />

          <span className="text-base font-bold">
            Naher Bags Admin
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded-lg p-2 transition hover:bg-white/10"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

      </header>

      {/* Mobile Menu Background */}
      {menuOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-x-0 top-[60px] z-40
          max-h-[calc(100vh-60px)] overflow-y-auto
          bg-[#171717] text-white shadow-xl
          transition-transform duration-300
          sm:top-[68px] sm:max-h-[calc(100vh-68px)]
          md:sticky md:top-0 md:z-20
          md:block md:h-screen md:max-h-screen
          md:w-64 md:shrink-0 md:translate-x-0
          md:overflow-y-auto md:shadow-none
          ${
            menuOpen
              ? 'translate-y-0'
              : '-translate-y-[150%] md:translate-y-0'
          }
        `}
      >

        {/* Desktop Brand */}
        <div className="hidden border-b border-white/10 p-6 md:block">

          <div className="flex items-center gap-3">

            <Store size={28} className="text-[#B89B72]" />

            <div>
              <h2 className="text-lg font-bold">
                Naher Bags
              </h2>

              <p className="text-xs text-gray-400">
                Admin Panel
              </p>
            </div>

          </div>

        </div>

        {/* Navigation */}
        <div className="p-4">

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Main Menu
          </p>

          <nav className="space-y-2">

            {menuItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#B89B72] text-[#171717]'
                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              )
            })}

          </nav>

        </div>

        {/* Sidebar Footer */}
        <div className="mt-4 border-t border-white/10 p-5 md:mt-6">

          <p className="text-xs text-gray-500">
            NAHER BAGS
          </p>

          <p className="mt-1 text-sm text-gray-300">
            Carry Your Style.
          </p>

        </div>

      </aside>

      {/* Admin Main Content */}
      <main className="min-h-screen min-w-0 flex-1 overflow-x-hidden">

        <Outlet />

      </main>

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

        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />

        <Route path="register" element={<Register />} />
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />

        <Route path="dashboard" element={<Dashboard />} />

      </Route>

      {/* Protected Admin Panel */}
      <Route element={<AdminRoute />}>

        <Route path="/admin" element={<AdminLayout />}>

          <Route index element={<AdminDashboard />} />

          <Route path="products" element={<AdminProducts />} />

          <Route path="orders" element={<AdminOrders />} />

        </Route>

      </Route>

    </Routes>
  )
}

export default App
