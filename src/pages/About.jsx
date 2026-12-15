
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Heart,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  Truck,
} from 'lucide-react'

function About() {
  const values = [
    {
      icon: Sparkles,
      title: 'Elegant Style',
      description:
        'Discover stylish bags that complement your personality and everyday look.',
    },
    {
      icon: ShieldCheck,
      title: 'Quality First',
      description:
        'We focus on offering bags with thoughtful designs and quality materials.',
    },
    {
      icon: Heart,
      title: 'Customer Care',
      description:
        'Your satisfaction matters to us. We want every shopping experience to feel special.',
    },
    {
      icon: Truck,
      title: 'Easy Shopping',
      description:
        'Enjoy a simple shopping experience with convenient Cash on Delivery.',
    },
  ]

  return (
    <main className="bg-white text-gray-900">
      {/* Hero Section */}
      <section className="bg-[#f7f5f0] px-5 py-20 md:py-28">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.35em] text-[#a17b50]">
            Our Story
          </p>

          <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">
            More Than a Bag,
            <br />
            <span className="font-serif italic text-[#a17b50]">
              It's Your Style.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-gray-600 md:text-base">
            Welcome to Naher Bags — where style meets everyday
            convenience. We believe the right bag is more than
            an accessory; it's a reflection of who you are.
          </p>

          <Link
            to="/shop"
            className="mt-9 inline-flex items-center gap-3 bg-gray-900 px-8 py-4 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-[#a17b50]"
          >
            Explore Collection
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Brand Story */}
      <section className="px-5 py-20 md:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 md:gap-20">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-[#a17b50]">
              About Naher Bags
            </p>

            <h2 className="text-3xl font-semibold leading-tight md:text-4xl">
              Carry Confidence.
              <br />
              Carry Your Style.
            </h2>

            <div className="mt-7 space-y-5 text-sm leading-8 text-gray-600">
              <p>
                Naher Bags is an online bag store created for
                people who love fashion, simplicity and
                functionality.
              </p>

              <p>
                From everyday handbags to travel and office
                bags, our collection is designed to help you
                find a bag that fits your lifestyle.
              </p>

              <p>
                Our goal is simple: make finding your next
                favourite bag easy, enjoyable and convenient.
              </p>
            </div>

            <p className="mt-8 font-serif text-xl italic text-[#a17b50]">
              Naher Bags — Carry Your Style.
            </p>
          </div>

          <div className="flex min-h-[340px] items-center justify-center bg-[#f7f5f0] p-10 md:min-h-[430px]">
            <div className="text-center">
              <ShoppingBag
                size={76}
                strokeWidth={1}
                className="mx-auto text-[#a17b50]"
              />
              <h3 className="mt-7 font-serif text-3xl font-semibold">
                NAHER BAGS
              </h3>
              <p className="mt-3 text-xs uppercase tracking-[0.35em] text-gray-500">
                Carry Your Style
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="bg-[#f7f5f0] px-5 py-20 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-[#a17b50]">
              What We Believe
            </p>

            <h2 className="text-3xl font-semibold md:text-4xl">
              The Naher Bags Promise
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-600">
              Every detail matters. We aim to make your
              shopping experience simple, stylish and reliable.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.title}
                  className="bg-white p-8 text-center transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <Icon
                    size={32}
                    strokeWidth={1.4}
                    className="mx-auto text-[#a17b50]"
                  />

                  <h3 className="mt-6 text-lg font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-500">
                    {item.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-5 py-20 text-center md:py-24">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-[#a17b50]">
          Find Your Perfect Bag
        </p>

        <h2 className="text-3xl font-semibold md:text-4xl">
          Your Style, Your Choice.
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-600">
          Explore our collection and find something that
          feels uniquely yours.
        </p>

        <Link
          to="/shop"
          className="mt-8 inline-flex items-center gap-3 bg-gray-900 px-9 py-4 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-[#a17b50]"
        >
          Shop Now
          <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  )
}

export default About
