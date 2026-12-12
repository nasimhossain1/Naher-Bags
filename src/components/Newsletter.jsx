
import { useState } from 'react'
import { Send } from 'lucide-react'
import toast from 'react-hot-toast'

function Newsletter() {
  const [email, setEmail] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!email.trim()) {
      toast.error('Please enter your email address')
      return
    }

    toast.success('Thank you for subscribing!')
    setEmail('')
  }

  return (
    <section className="bg-brand-cream py-12 sm:py-16">
      <div className="container-width text-center">

        {/* Heading */}
        <p className="text-[10px] font-semibold tracking-[0.25em] text-brand-gold sm:text-xs sm:tracking-[0.3em]">
          STAY IN TOUCH
        </p>

        <h2 className="mt-3 text-2xl font-semibold text-brand-black sm:text-3xl md:text-4xl">
          Join Our Newsletter
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-xs leading-7 text-gray-600 sm:text-sm">
          Subscribe to receive updates about new collections,
          exclusive offers and special promotions.
        </p>

        {/* Subscription Form */}
        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-7 flex w-full max-w-xl flex-col gap-3 sm:mt-8 sm:flex-row"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            required
            className="min-h-12 min-w-0 w-full flex-1 border border-gray-300 bg-white px-4 py-4 text-sm outline-none transition focus:border-brand-gold sm:px-5"
          />

          <button
            type="submit"
            className="flex min-h-12 w-full items-center justify-center gap-2 bg-brand-black px-7 py-4 text-xs font-semibold tracking-widest text-white transition hover:bg-brand-gold sm:w-auto"
          >
            SUBSCRIBE
            <Send size={16} />
          </button>
        </form>

      </div>
    </section>
  )
}

export default Newsletter
