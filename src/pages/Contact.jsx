
import { useState } from 'react'
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Send,
  Clock,
  LoaderCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '',
  })

  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (loading) return

    setLoading(true)

    try {
      const response = await fetch(
        '/.netlify/functions/send-contact',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to send message.')
      }

      toast.success('Your message has been sent successfully!')

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        website: '',
      })
    } catch (error) {
      console.error('Contact form error:', error)
      toast.error(error.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-[#faf9f6] min-h-screen">

      {/* Hero */}
      <section className="bg-[#f1eee7] py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-[#a88955] mb-4">
            Get In Touch
          </p>

          <h1 className="text-4xl md:text-6xl font-serif text-gray-900 mb-6">
            Contact Us
          </h1>

          <p className="max-w-2xl mx-auto text-gray-600 leading-8">
            We would love to hear from you. Whether you have a question
            about our products, an order, or anything else, our team is
            ready to help.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* Contact Information */}
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-[#a88955] mb-3">
              Contact Information
            </p>

            <h2 className="text-3xl md:text-4xl font-serif text-gray-900 mb-5">
              Let's Talk About Your Style
            </h2>

            <p className="text-gray-600 leading-8 mb-10">
              Have questions or need assistance? Feel free to contact us.
              We are always happy to help you find the perfect bag.
            </p>

            <div className="space-y-7">

              {/* Email */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#eee7da] flex items-center justify-center shrink-0">
                  <Mail className="text-[#a88955]" size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Email Address
                  </h3>

                  <a
                    href="mailto:nasimhossainct66@gmail.com"
                    className="text-gray-600 hover:text-[#a88955] transition"
                  >
                    nasimhossainct66@gmail.com
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#eee7da] flex items-center justify-center shrink-0">
                  <Phone className="text-[#a88955]" size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Phone Number
                  </h3>

                  <a
                    href="tel:+8801330467802"
                    className="text-gray-600 hover:text-[#a88955] transition"
                  >
                    01330467802
                  </a>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#eee7da] flex items-center justify-center shrink-0">
                  <MapPin className="text-[#a88955]" size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Our Location
                  </h3>

                  <p className="text-gray-600">Bangladesh</p>
                </div>
              </div>

              {/* Support */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#eee7da] flex items-center justify-center shrink-0">
                  <Clock className="text-[#a88955]" size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Customer Support
                  </h3>

                  <p className="text-gray-600">Every day</p>

                  <p className="text-sm text-gray-500 mt-1">
                    We are here to assist you.
                  </p>
                </div>
              </div>

            </div>

            {/* Social Links */}
            <div className="mt-10">
              <h3 className="font-semibold text-gray-900 mb-4">
                Connect With Us
              </h3>

              <div className="flex gap-3">
                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="w-11 h-11 rounded-full bg-[#eee7da] flex items-center justify-center text-[#a88955] hover:bg-[#a88955] hover:text-white transition"
                >
                  <MessageCircle size={20} />
                </a>

                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="w-11 h-11 rounded-full bg-[#eee7da] flex items-center justify-center text-[#a88955] hover:bg-[#a88955] hover:text-white transition"
                >
                  <MessageCircle size={20} />
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white p-6 md:p-10 rounded-2xl shadow-sm border border-gray-100">

            <h2 className="text-2xl font-serif text-gray-900 mb-2">
              Send Us a Message
            </h2>

            <p className="text-gray-500 text-sm mb-8">
              Fill out the form below and we will get back to you.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  maxLength={100}
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 outline-none focus:border-[#a88955] transition"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  maxLength={254}
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 outline-none focus:border-[#a88955] transition"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject
                </label>

                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What is this about?"
                  maxLength={150}
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 outline-none focus:border-[#a88955] transition"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Message
                </label>

                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  maxLength={5000}
                  placeholder="Write your message here..."
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 outline-none focus:border-[#a88955] transition resize-none"
                  required
                />
              </div>

              {/* Hidden spam protection field */}
              <div className="hidden" aria-hidden="true">
                <label>
                  Website
                  <input
                    type="text"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#a88955] text-white py-3.5 rounded-lg font-medium hover:bg-[#927344] transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <Send size={18} />
                  </>
                )}
              </button>

            </form>

            <p className="text-xs text-gray-400 mt-4 text-center">
              Your message will be sent securely to our support team.
            </p>
          </div>
        </div>
      </section>

      {/* WhatsApp Support */}
      <section className="bg-[#f1eee7] py-14 px-4">
        <div className="max-w-4xl mx-auto text-center">

          <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center mx-auto mb-5">
            <MessageCircle className="text-[#a88955]" size={26} />
          </div>

          <h2 className="text-2xl md:text-3xl font-serif text-gray-900 mb-4">
            We're Here to Help
          </h2>

          <p className="text-gray-600 leading-7 max-w-xl mx-auto mb-7">
            Your satisfaction matters to us. Contact us anytime for
            product information, order updates, or any assistance.
          </p>

          <a
            href="https://wa.me/8801330467802"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-[#a88955] text-white px-7 py-3 rounded-lg font-medium hover:bg-[#927344] transition"
          >
            <MessageCircle size={20} />
            Chat on WhatsApp
          </a>

        </div>
      </section>

    </div>
  )
}

export default Contact
