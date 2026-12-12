
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sendPasswordResetEmail } from 'firebase/auth'
import { Mail, ArrowLeft, Send } from 'lucide-react'
import toast from 'react-hot-toast'

import { auth } from '../firebase/firebase.config'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleReset = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await sendPasswordResetEmail(auth, email)
      toast.success('Password reset link sent! Check your email.')
      setEmail('')
    } catch (error) {
      console.error('Password reset error:', error)

      if (error.code === 'auth/user-not-found') {
        toast.error('No account found with this email.')
      } else if (error.code === 'auth/invalid-email') {
        toast.error('Please enter a valid email address.')
      } else {
        toast.error(error.message || 'Could not send reset email.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-brand-cream px-3 py-8 sm:min-h-[80vh] sm:px-5 sm:py-12">

      <div className="w-full max-w-md bg-white p-5 shadow-lg sm:p-8 md:p-10">

        {/* Heading */}
        <div className="mb-7 text-center sm:mb-8">

          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand-cream sm:h-16 sm:w-16">
            <Mail size={27} className="text-brand-gold sm:h-[30px] sm:w-[30px]" />
          </div>

          <h1 className="text-2xl font-bold text-brand-black sm:text-3xl">
            Forgot Password?
          </h1>

          <p className="mx-auto mt-3 max-w-sm text-xs leading-6 text-gray-500 sm:text-sm">
            Enter your registered email address. We will send you a link to reset your password.
          </p>

        </div>

        {/* Reset Form */}
        <form onSubmit={handleReset} className="space-y-4 sm:space-y-5">

          <div>
            <label className="mb-2 block text-xs font-medium sm:text-sm">
              Email Address
            </label>

            <div className="flex min-w-0 items-center border border-gray-200 px-3 transition focus-within:border-brand-gold">

              <Mail size={18} className="shrink-0 text-gray-400" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                required
                className="w-full min-w-0 px-3 py-3 text-sm outline-none"
              />

            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 bg-brand-black py-3.5 text-sm font-semibold text-white transition hover:bg-brand-gold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
            {!loading && <Send size={17} />}
          </button>

        </form>

        {/* Back to Login */}
        <Link
          to="/login"
          className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-brand-gold transition hover:underline sm:mt-7 sm:text-sm"
        >
          <ArrowLeft size={17} />
          Back to Login
        </Link>

      </div>

    </section>
  )
}

export default ForgotPassword
