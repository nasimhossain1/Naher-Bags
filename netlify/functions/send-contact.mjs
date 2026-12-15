
const escapeHtml = (value = '') => {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }

    return entities[char]
  })
}

export default async (request) => {
  if (request.method !== 'POST') {
    return Response.json(
      { success: false, message: 'Method not allowed' },
      { status: 405 }
    )
  }

  try {
    const apiKey = process.env.RESEND_API_KEY

    if (!apiKey) {
      return Response.json(
        { success: false, message: 'Email service is not configured.' },
        { status: 500 }
      )
    }

    const data = await request.json()

    const name = String(data.name || '').trim()
    const email = String(data.email || '').trim()
    const subject = String(data.subject || '').trim()
    const message = String(data.message || '').trim()
    const website = String(data.website || '').trim()

    // Spam protection: hidden honeypot field
    if (website) {
      return Response.json({ success: true })
    }

    if (!name || !email || !subject || !message) {
      return Response.json(
        { success: false, message: 'Please fill in all fields.' },
        { status: 400 }
      )
    }

    if (
      name.length > 100 ||
      email.length > 254 ||
      subject.length > 150 ||
      message.length > 5000
    ) {
      return Response.json(
        { success: false, message: 'Your message is too long.' },
        { status: 400 }
      )
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email)) {
      return Response.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 400 }
      )
    }

    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safeSubject = escapeHtml(subject)
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br />')

    const resendResponse = await fetch(
      'https://api.resend.com/emails',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Naher Bags <onboarding@resend.dev>',
          to: ['nasimhossainct66@gmail.com'],
          reply_to: email,
          subject: `New Contact Message: ${subject}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
              <h2 style="color: #a88955;">New Message - Naher Bags</h2>

              <p>You have received a new message from your website.</p>

              <hr />

              <p><strong>Customer Name:</strong> ${safeName}</p>
              <p><strong>Customer Email:</strong> ${safeEmail}</p>
              <p><strong>Subject:</strong> ${safeSubject}</p>

              <h3>Message:</h3>

              <div style="padding: 15px; background: #f8f6f1; border-radius: 8px; line-height: 1.7;">
                ${safeMessage}
              </div>

              <hr />

              <p style="color: #888; font-size: 12px;">
                Sent from Naher Bags Contact Form.
              </p>
            </div>
          `,
          text: `
New Contact Message - Naher Bags

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}
          `,
        }),
      }
    )

    const result = await resendResponse.json()

    if (!resendResponse.ok) {
      console.error('Resend API error:', result)

      return Response.json(
        {
          success: false,
          message: 'Unable to send your message. Please try again later.',
        },
        { status: 502 }
      )
    }

    return Response.json({
      success: true,
      message: 'Your message has been sent successfully!',
    })
  } catch (error) {
    console.error('Contact function error:', error)

    return Response.json(
      {
        success: false,
        message: 'Something went wrong. Please try again later.',
      },
      { status: 500 }
    )
  }
}
