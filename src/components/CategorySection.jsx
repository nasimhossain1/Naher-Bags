
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const categories = [
  {
    name: 'Ladies Bags',
    image: 'photo-1584917865442-de89df76afd3',
    description: 'Elegant bags for every occasion',
  },
  {
    name: 'Backpacks',
    image: 'photo-1553062407-98eeb64c6a62',
    description: 'Style meets everyday comfort',
  },
  {
    name: 'Travel Bags',
    image: 'photo-1553062407-1e7e640cc6c0',
    description: 'Your perfect travel companion',
  },
  {
    name: 'Office Bags',
    image: 'photo-1553062407-7b4c4f1a0c6d',
    description: 'Professional and timeless',
  },
]

function CategorySection() {
  return (
    <section id="categories" className="container-width py-12 sm:py-16 md:py-20">

      {/* Section Heading */}
      <div className="mb-8 text-center sm:mb-10">
        <p className="text-[10px] font-semibold tracking-[0.25em] text-brand-gold sm:text-xs sm:tracking-[0.3em]">
          FIND YOUR PERFECT BAG
        </p>

        <h2 className="mt-3 text-2xl font-semibold text-brand-black sm:text-3xl md:text-4xl">
          Explore Categories
        </h2>

        <p className="mt-3 text-xs text-gray-500 sm:text-sm">
          Something beautiful for every occasion.
        </p>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 md:grid-cols-4">

        {categories.map((category) => (
          <Link
            to="/shop"
            key={category.name}
            className="group min-w-0"
          >
            <div className="overflow-hidden bg-brand-cream">
              <img
                src={`https://images.unsplash.com/${category.image}?w=600&q=85`}
                alt={category.name}
                loading="lazy"
                className="h-40 w-full object-cover transition duration-700 group-hover:scale-110 sm:h-52 md:h-72"
              />
            </div>

            <div className="flex items-center justify-between gap-2 py-3 sm:py-4">
              <div className="min-w-0">
                <h3 className="text-xs font-semibold text-brand-black sm:text-sm md:text-base">
                  {category.name}
                </h3>

                <p className="mt-1 text-[10px] leading-4 text-gray-500 sm:text-xs">
                  {category.description}
                </p>
              </div>

              <ArrowRight
                size={17}
                className="shrink-0 text-brand-gold transition group-hover:translate-x-1"
              />
            </div>
          </Link>
        ))}

      </div>
    </section>
  )
}

export default CategorySection
