
import {
  MessageCircle,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react'
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer id="contact" className="bg-brand-black text-white">
      <div className="container-width grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 sm:gap-12 sm:py-14 lg:grid-cols-4 lg:gap-10 lg:py-16">

        {/* Brand */}
        <div>
          <h2 className="text-2xl font-bold tracking-[0.2em]">
            NAHER BAGS
          </h2>

          <p className="mt-3 text-xs tracking-widest text-brand-gold">
            CARRY YOUR STYLE.
          </p>

          <p className="mt-5 max-w-xs text-sm leading-7 text-gray-400">
            Discover your perfect bag with Naher Bags.
            Style, elegance and quality for every journey.
          </p>

          {/* Social Media */}
          <div className="mt-6 flex gap-4">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-lg font-bold transition duration-300 hover:border-brand-gold hover:text-brand-gold"
            >
              f
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-lg transition duration-300 hover:border-brand-gold hover:text-brand-gold"
            >
              ◎
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-5 text-sm font-semibold tracking-widest">
            QUICK LINKS
          </h3>

          <ul className="space-y-3 text-sm text-gray-400">
            <li>
              <Link to="/" className="transition hover:text-brand-gold">
                Home
              </Link>
            </li>

            <li>
              <Link to="/shop" className="transition hover:text-brand-gold">
                Shop
              </Link>
            </li>

            <li>
              <Link to="/about" className="transition hover:text-brand-gold">
                About Us
              </Link>
            </li>

            <li>
              <Link to="/contact" className="transition hover:text-brand-gold">
                Contact
              </Link>
            </li>

            <li>
              <Link to="/track-order" className="transition hover:text-brand-gold">
                Track Order
              </Link>
            </li>
          </ul>
        </div>

        {/* Customer Service */}
        <div>
          <h3 className="mb-5 text-sm font-semibold tracking-widest">
            CUSTOMER SERVICE
          </h3>

          <ul className="space-y-3 text-sm text-gray-400">
            <li>
              <Link to="/shipping-policy" className="transition hover:text-brand-gold">
                Shipping Policy
              </Link>
            </li>

            <li>
              <Link to="/return-policy" className="transition hover:text-brand-gold">
                Return Policy
              </Link>
            </li>

            <li>
              <Link to="/privacy-policy" className="transition hover:text-brand-gold">
                Privacy Policy
              </Link>
            </li>

            <li>
              <Link to="/terms" className="transition hover:text-brand-gold">
                Terms & Conditions
              </Link>
            </li>

            <li>
              <Link to="/track-order" className="transition hover:text-brand-gold">
                Track Your Order
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-5 text-sm font-semibold tracking-widest">
            CONTACT US
          </h3>

          <ul className="space-y-4 text-sm text-gray-400">

            {/* Location */}
            <li className="flex items-start gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-brand-gold" />
              <span>Bangladesh</span>
            </li>

            {/* Phone */}
            <li className="flex items-start gap-3">
              <Phone size={18} className="mt-0.5 shrink-0 text-brand-gold" />
              <a
                href="tel:+8801330467802"
                className="break-all transition hover:text-brand-gold"
              >
                01330467802
              </a>
            </li>

            {/* Email */}
            <li className="flex items-start gap-3">
              <Mail size={18} className="mt-0.5 shrink-0 text-brand-gold" />
              <a
                href="mailto:support@naherbags.com"
                className="break-all transition hover:text-brand-gold"
              >
                support@naherbags.com
              </a>
            </li>

            {/* WhatsApp */}
            <li className="flex items-start gap-3">
              <MessageCircle size={18} className="mt-0.5 shrink-0 text-brand-gold" />
              <a
                href="https://wa.me/8801330467802"
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-brand-gold"
              >
                WhatsApp Support
              </a>
            </li>

          </ul>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/10">
        <div className="container-width flex flex-col items-center justify-between gap-3 py-5 text-center sm:flex-row sm:gap-4 sm:py-6 sm:text-left">
          <p className="text-xs leading-6 text-gray-400">
            © {new Date().getFullYear()} Naher Bags. All rights reserved.
          </p>

          <p className="text-xs leading-6 text-gray-400">
            Designed with care for your style.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
