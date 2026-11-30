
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
    <section className="flex min-h-[80vh] items-center justify-center bg-brand-cream px-4 py-12">
      <div className="w-full max-w-md bg-white p-7 shadow-lg sm:p-10">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-brand-cream">
            <Mail size={30} className="text-brand-gold" />
          </div>

          <h1 className="text-3xl font-bold text-brand-black">
            Forgot Password?
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Enter your registered email address. We will send you a link to reset your password.
          </p>
        </div>

        <form onSubmit={handleReset} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium">
              Email Address
            </label>

            <div className="flex items-center border border-gray-200 px-3 focus-within:border-brand-gold">
              <Mail size={19} className="text-gray-400" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                required
                className="w-full px-3 py-3 text-sm outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 bg-brand-black py-3.5 text-sm font-semibold text-white transition hover:bg-brand-gold disabled:opacity-60"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
            {!loading && <Send size={17} />}
          </button>

        </form>

        <Link
          to="/login"
          className="mt-7 flex items-center justify-center gap-2 text-sm font-medium text-brand-gold hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Login
        </Link>

      </div>
    </section>
  )
}

export default ForgotPassword
