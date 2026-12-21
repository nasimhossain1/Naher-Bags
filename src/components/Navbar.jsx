
import { useState } from 'react'
import {
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  Heart,
  X,
  LogOut,
  LayoutDashboard,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const navigate = useNavigate()
  const { cartCount } = useCart()
  const { user, logout, loading } = useAuth()

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'Categories', path: '/shop' },
    { name: 'Track Order', path: '/track-order' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ]

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
  }

  const handleSearch = (e) => {
    e.preventDefault()

    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`)
      setSearchOpen(false)
      setSearchTerm('')
      closeMobileMenu()
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/')
      closeMobileMenu()
      toast.success('Logged out successfully.')
    } catch (error) {
      toast.error('Logout failed. Please try again.')
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
      <div className="container-width">

        {/* Main Navbar */}
        <div className="flex min-h-[76px] items-center justify-between gap-2 sm:min-h-[84px] sm:gap-4">

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="shrink-0 text-brand-black transition hover:text-brand-gold md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Naher Bags Logo and Brand Name */}
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="flex shrink-0 items-center gap-2 sm:gap-3"
            aria-label="Naher Bags Home"
          >
            <img
              src="/naher-bags-logo.jpg"
              alt="Naher Bags Logo"
              className="h-[60px] w-[60px] object-contain sm:h-[72px] sm:w-[72px]"
              width="72"
              height="72"
              fetchPriority="high"
            />

            <span className="whitespace-nowrap text-base font-bold tracking-wide text-brand-black sm:text-xl">
              NAHER BAGS
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-4 lg:flex xl:gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="whitespace-nowrap text-sm font-medium text-gray-600 transition hover:text-brand-gold"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Side Icons */}
          <div className="flex shrink-0 items-center gap-3 sm:gap-4">

            {/* Search */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="text-brand-black transition hover:text-brand-gold"
              aria-label="Search"
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X size={21} /> : <Search size={21} />}
            </button>

            {/* Desktop Account */}
            {!loading && (
              user ? (
                <div className="hidden items-center gap-2 sm:flex">
                  <Link
                    to="/dashboard"
                    className="max-w-28 truncate text-xs font-medium text-brand-black transition hover:text-brand-gold"
                    title="My Account"
                  >
                    {user.displayName || user.email?.split('@')[0]}
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="text-brand-black transition hover:text-brand-gold"
                    aria-label="Logout"
                    title="Logout"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="hidden text-brand-black transition hover:text-brand-gold sm:block"
                  aria-label="Login"
                  title="Login"
                >
                  <UserRound size={21} />
                </button>
              )
            )}

            {/* Wishlist */}
            <button
              onClick={() => toast('Wishlist feature coming soon!')}
              className="hidden text-brand-black transition hover:text-brand-gold sm:block"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart size={21} />
            </button>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative text-brand-black transition hover:text-brand-gold"
              aria-label="Shopping cart"
            >
              <ShoppingBag size={22} />

              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Search Box */}
        {searchOpen && (
          <form
            onSubmit={handleSearch}
            className="border-t border-gray-100 py-4"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search bags..."
                className="min-w-0 flex-1 border border-gray-200 px-3 py-3 text-sm outline-none focus:border-brand-gold sm:px-4"
                autoFocus
              />

              <button
                type="submit"
                className="shrink-0 bg-brand-black px-4 text-sm font-medium text-white transition hover:bg-brand-gold sm:px-6"
              >
                Search
              </button>
            </div>
          </form>
        )}

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            className="border-t border-gray-100 py-4 md:hidden"
          >
            {/* Navigation Links */}
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={closeMobileMenu}
                className="block border-b border-gray-100 px-3 py-3 text-sm font-medium text-gray-600 transition hover:bg-brand-cream hover:text-brand-gold"
              >
                {link.name}
              </Link>
            ))}

            {/* Customer Account */}
            {!loading && (
              user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 border-b border-gray-100 px-3 py-3 text-sm font-medium text-gray-700 hover:text-brand-gold"
                  >
                    <LayoutDashboard size={18} />
                    My Account
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 border-b border-gray-100 px-3 py-3 text-sm font-medium text-brand-gold"
                >
                  <UserRound size={18} />
                  Login / Register
                </Link>
              )
            )}

            {/* Shopping Cart */}
            <Link
              to="/cart"
              onClick={closeMobileMenu}
              className="flex items-center gap-3 px-3 py-3 text-sm font-medium text-gray-600 hover:text-brand-gold"
            >
              <ShoppingBag size={18} />
              Shopping Cart ({cartCount})
            </Link>

            {/* Wishlist */}
            <button
              onClick={() => {
                toast('Wishlist feature coming soon!')
                closeMobileMenu()
              }}
              className="flex w-full items-center gap-3 px-3 py-3 text-left text-sm font-medium text-gray-600 hover:text-brand-gold"
            >
              <Heart size={18} />
              Wishlist
            </button>
          </nav>
        )}
      </div>
    </header>
  )
}

export default Navbar
