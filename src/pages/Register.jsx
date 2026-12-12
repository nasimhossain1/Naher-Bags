
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import {
  UserRound,
  Mail,
  Lock,
  ArrowRight,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { auth, db } from '../firebase/firebase.config'

function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleRegister = async (e) => {
    e.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match!')
      return
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password,
      )

      const user = userCredential.user

      await updateProfile(user, {
        displayName: formData.name,
      })

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: formData.name,
        email: formData.email,
        createdAt: new Date().toISOString(),
      })

      toast.success('Account created successfully!')
      navigate('/')
    } catch (error) {
      console.error('Registration error:', error)

      if (error.code === 'auth/email-already-in-use') {
        toast.error('This email is already registered.')
      } else if (error.code === 'auth/invalid-email') {
        toast.error('Please enter a valid email address.')
      } else if (error.code === 'auth/weak-password') {
        toast.error('Please choose a stronger password.')
      } else {
        toast.error(error.message || 'Registration failed.')
      }
    } finally {
      setLoading(false)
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
            Create Account
          </h2>

          <p className="mt-2 text-xs text-gray-500 sm:text-sm">
            Join Naher Bags and discover your style.
          </p>

        </div>

        {/* Registration Form */}
        <form onSubmit={handleRegister} className="space-y-4 sm:space-y-5">

          {/* Full Name */}
          <div>
            <label className="mb-2 block text-xs font-medium sm:text-sm">
              Full Name
            </label>

            <div className="flex min-w-0 items-center border border-gray-200 px-3 transition focus-within:border-brand-gold">

              <UserRound size={18} className="shrink-0 text-gray-400" />

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                className="w-full min-w-0 px-3 py-3 text-sm outline-none"
              />

            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-xs font-medium sm:text-sm">
              Email Address
            </label>

            <div className="flex min-w-0 items-center border border-gray-200 px-3 transition focus-within:border-brand-gold">

              <Mail size={18} className="shrink-0 text-gray-400" />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                className="w-full min-w-0 px-3 py-3 text-sm outline-none"
              />

            </div>
          </div>

          {/* Password */}
          <div>
            <label className="mb-2 block text-xs font-medium sm:text-sm">
              Password
            </label>

            <div className="flex min-w-0 items-center border border-gray-200 px-3 transition focus-within:border-brand-gold">

              <Lock size={18} className="shrink-0 text-gray-400" />

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                minLength={6}
                required
                className="w-full min-w-0 px-3 py-3 text-sm outline-none"
              />

            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-2 block text-xs font-medium sm:text-sm">
              Confirm Password
            </label>

            <div className="flex min-w-0 items-center border border-gray-200 px-3 transition focus-within:border-brand-gold">

              <Lock size={18} className="shrink-0 text-gray-400" />

              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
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
            {loading ? 'Creating Account...' : 'Create Account'}
            {!loading && <ArrowRight size={18} />}
          </button>

        </form>

        {/* Login Link */}
        <p className="mt-6 text-center text-xs text-gray-500 sm:mt-7 sm:text-sm">
          Already have an account?{' '}

          <Link
            to="/login"
            className="font-semibold text-brand-gold hover:underline"
          >
            Login
          </Link>
        </p>

      </div>

    </section>
  )
}

export default Register
