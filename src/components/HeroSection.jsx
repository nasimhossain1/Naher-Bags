
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

function HeroSection() {
  return (
    <section className="relative flex items-center overflow-hidden bg-brand-cream">
      <div className="container-width grid w-full items-center gap-10 py-12 sm:py-16 md:min-h-[570px] md:grid-cols-2 md:gap-10">

        {/* Hero Content */}
        <div className="z-10">
          <p className="mb-4 text-[10px] font-semibold tracking-[0.25em] text-brand-gold sm:mb-5 sm:text-xs sm:tracking-[0.3em]">
            ELEGANCE IN EVERY DETAIL
          </p>

          <h1 className="max-w-xl text-4xl font-light leading-tight text-brand-black sm:text-5xl md:text-7xl">
            Carry Your
            <span className="block font-semibold">Style.</span>
          </h1>

          <p className="mt-5 max-w-md text-sm leading-7 text-gray-600 sm:mt-6 sm:text-base">
            Discover bags that complement your personality.
            Designed for everyday elegance and made for every journey.
          </p>

          {/* Buttons */}
          <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:gap-4">
            <Link
              to="/shop"
              className="group inline-flex w-full items-center justify-center gap-3 rounded-md border border-brand-gold bg-brand-gold px-16 py-5 text-sm font-bold tracking-wider text-brand-black shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-yellow-400 hover:bg-yellow-400 hover:text-black hover:shadow-xl sm:w-auto"
            >
              SHOP NOW
              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <a
              href="#categories"
              className="inline-flex w-full items-center justify-center rounded-md border-2 border-brand-black bg-white px-16 py-5 text-sm font-bold tracking-wider text-brand-black transition-all duration-300 hover:-translate-y-1 hover:border-yellow-400 hover:bg-yellow-400 hover:text-black hover:shadow-lg sm:w-auto"
            >
              EXPLORE
            </a>
          </div>
        </div>

        {/* Hero Image */}
        <div className="relative mx-auto w-full max-w-lg border border-brand-gold p-3 md:max-w-none">
          <img
            src="https://cdn.shopify.com/s/files/1/0373/9909/files/carl-friedrik-shopify-variant-ashby-black.jpg?v=1709311482"
            alt="Elegant fashion handbag"
            className="h-[280px] w-full object-cover sm:h-[390px] md:h-[470px]"
          />

          <div className="absolute bottom-6 left-6 bg-white px-4 py-3 shadow-lg sm:bottom-8 sm:left-8 sm:px-5 sm:py-4">
            <p className="text-[10px] tracking-widest text-brand-gold sm:text-xs">
              NEW COLLECTION
            </p>

            <p className="mt-1 text-xs font-semibold sm:text-sm">
              Discover Your Style
            </p>
          </div>
        </div>

      </div>
    </section>
  )
}

export default HeroSection
