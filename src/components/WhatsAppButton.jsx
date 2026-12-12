
import { MessageCircle } from 'lucide-react'

function WhatsAppButton() {
  const phoneNumber = '8801330467802'

  const message = encodeURIComponent(
    'Hello Naher Bags! I want to know more about your products.'
  )

  const whatsappLink = `https://wa.me/${phoneNumber}?text=${message}`

  return (
    <a
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact Naher Bags on WhatsApp"
      className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-green-500 text-white shadow-xl transition duration-300 hover:scale-110 hover:bg-green-600 sm:bottom-6 sm:right-6 sm:h-14 sm:w-14"
    >
      <MessageCircle size={24} className="sm:h-7 sm:w-7" />
    </a>
  )
}

export default WhatsAppButton
