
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
              className="inline-flex w-full items-center justify-center gap-3 bg-brand-black px-7 py-4 text-sm font-semibold text-white transition hover:bg-brand-gold sm:w-auto sm:px-8"
            >
              SHOP NOW
              <ArrowRight size={17} />
            </Link>

            <a
              href="#categories"
              className="inline-flex w-full items-center justify-center border border-brand-black px-7 py-4 text-sm font-semibold transition hover:bg-brand-black hover:text-white sm:w-auto sm:px-8"
            >
              EXPLORE
            </a>
          </div>
        </div>

        {/* Hero Image */}
        <div className="relative mx-auto w-full max-w-lg md:max-w-none">
          <div className="absolute -right-2 -top-2 h-full w-full border border-brand-gold sm:-right-5 sm:-top-5 md:-right-7 md:-top-7" />

          <img
            src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1000&q=85"
            alt="Elegant fashion handbag"
            className="relative h-[280px] w-full object-cover sm:h-[390px] md:h-[470px]"
          />

          <div className="absolute bottom-3 left-3 bg-white px-4 py-3 shadow-lg sm:bottom-5 sm:left-5 sm:px-5 sm:py-4">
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
