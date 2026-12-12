
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import {
  Mail,
  Lock,
  ArrowRight,
  Globe,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { auth, db } from '../firebase/firebase.config'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await signInWithEmailAndPassword(auth, email, password)
      toast.success('Login successful!')
      navigate('/')
    } catch (error) {
      console.error('Login error:', error)

      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/user-not-found'
      ) {
        toast.error('Invalid email or password.')
      } else {
        toast.error(error.message || 'Login failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setGoogleLoading(true)

    try {
      const provider = new GoogleAuthProvider()
      const result = await signInWithPopup(auth, provider)
      const user = result.user

      const userRef = doc(db, 'users', user.uid)
      const userSnapshot = await getDoc(userRef)

      if (!userSnapshot.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          name: user.displayName || '',
          email: user.email || '',
          createdAt: new Date().toISOString(),
        })
      }

      toast.success('Google login successful!')
      navigate('/')
    } catch (error) {
      console.error('Google login error:', error)
      toast.error(error.message || 'Google login failed.')
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-brand-cream px-3 py-8 sm:min-h-[80vh] sm:px-5 sm:py-12">

      <div className="w-full max-w-md bg-white p-5 shadow-lg sm:p-8 md:p-10">

        {/* Brand and Heading */}
        <div className="mb-7 text-center sm:mb-8">

          <h1 className="text-2xl font-bold tracking-[2px] text-brand-black sm:text-3xl sm:tracking-[3px]">
            NAHER <span className="text-brand-gold">BAGS</span>
          </h1>

          <p className="mt-2 text-[10px] tracking-[3px] text-gray-500 sm:text-xs sm:tracking-[4px]">
            CARRY YOUR STYLE
          </p>

          <h2 className="mt-7 text-xl font-semibold text-brand-black sm:mt-8 sm:text-2xl">
            Welcome Back
          </h2>

          <p className="mt-2 text-xs text-gray-500 sm:text-sm">
            Login to your Naher Bags account.
          </p>

        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4 sm:space-y-5">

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
                placeholder="Enter your email"
                required
                className="w-full min-w-0 px-3 py-3 text-sm outline-none"
              />

            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium sm:text-sm">
              Password
            </label>

            <div className="flex min-w-0 items-center border border-gray-200 px-3 transition focus-within:border-brand-gold">

              <Lock size={18} className="shrink-0 text-gray-400" />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full min-w-0 px-3 py-3 text-sm outline-none"
              />

            </div>
          </div>

          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-brand-gold hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 bg-brand-black py-3.5 text-sm font-semibold text-white transition hover:bg-brand-gold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Logging in...' : 'Login'}
            {!loading && <ArrowRight size={18} />}
          </button>

        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3 sm:my-6">

          <div className="h-px flex-1 bg-gray-200" />

          <span className="text-xs text-gray-400">
            OR
          </span>

          <div className="h-px flex-1 bg-gray-200" />

        </div>

        {/* Google Login */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="flex w-full items-center justify-center gap-3 border border-gray-200 px-3 py-3 text-xs font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        >
          <Globe size={19} className="shrink-0" />

          {googleLoading ? 'Please wait...' : 'Continue with Google'}
        </button>

        {/* Register Link */}
        <p className="mt-6 text-center text-xs text-gray-500 sm:mt-7 sm:text-sm">
          Don't have an account?{' '}

          <Link
            to="/register"
            className="font-semibold text-brand-gold hover:underline"
          >
            Create Account
          </Link>
        </p>

      </div>

    </section>
  )
}

export default Login
