
import { ArrowRight, Tag } from 'lucide-react'
import { Link } from 'react-router-dom'

function SpecialOffers() {
  return (
    <section className="container-width py-8 sm:py-12">

      <div className="relative overflow-hidden bg-brand-black px-5 py-10 text-white sm:px-8 sm:py-14 md:px-16 md:py-20">

        {/* Decorative Circles */}
        <div className="absolute -right-20 -top-24 h-56 w-56 rounded-full border border-brand-gold/30 sm:h-72 sm:w-72" />

        <div className="absolute -bottom-32 -right-5 h-56 w-56 rounded-full border border-brand-gold/30 sm:h-72 sm:w-72" />

        <div className="relative z-10 grid items-center gap-10 md:grid-cols-2">

          {/* Offer Content */}
          <div>
            <div className="mb-5 flex items-center gap-2 text-brand-gold">
              <Tag size={18} />

              <span className="text-[10px] font-semibold tracking-[0.2em] sm:text-xs sm:tracking-[0.3em]">
                LIMITED TIME OFFER
              </span>
            </div>

            <h2 className="text-3xl font-light leading-tight sm:text-4xl md:text-6xl">
              Style More.
              <span className="block font-bold text-brand-gold">
                Spend Less.
              </span>
            </h2>

            <p className="mt-5 max-w-md text-xs leading-7 text-gray-300 sm:mt-6 sm:text-sm">
              Discover selected styles at special prices.
              Find your favourite bag and make every moment stylish.
            </p>

            <Link
              to="/shop"
              className="mt-7 inline-flex w-full items-center justify-center gap-3 bg-brand-gold px-6 py-4 text-xs font-bold tracking-widest text-white transition hover:bg-white hover:text-brand-black sm:mt-8 sm:w-auto sm:px-7"
            >
              EXPLORE OFFERS
              <ArrowRight size={17} />
            </Link>
          </div>

          {/* Special Collection Circle */}
          <div className="flex justify-center">
            <div className="flex h-56 w-56 flex-col items-center justify-center rounded-full border border-brand-gold sm:h-64 sm:w-64 md:h-80 md:w-80">

              <p className="text-[9px] tracking-[0.2em] text-brand-gold sm:text-xs sm:tracking-[0.3em]">
                SPECIAL COLLECTION
              </p>

              <p className="mt-4 text-5xl font-bold sm:text-6xl md:text-7xl">
                SAVE
              </p>

              <p className="mt-2 text-[10px] tracking-widest text-brand-gold sm:text-sm">
                MORE ON SELECTED BAGS
              </p>

            </div>
          </div>

        </div>

      </div>
    </section>
  )
}

export default SpecialOffers
