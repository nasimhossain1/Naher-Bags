
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { Redis } from '@upstash/redis'
import { Ratelimit } from '@upstash/ratelimit'

// Upstash Redis connection
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
})

// Maximum 10 requests per IP in 10 minutes
const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '10 m'),
  analytics: false,
  prefix: 'naher-bags:order-tracking',
})

// Firebase Admin connection
function getFirebaseAdmin() {
  if (getApps().length) {
    return getFirestore()
  }

  const serviceAccountText = process.env.FIREBASE_SERVICE_ACCOUNT

  if (!serviceAccountText) {
    throw new Error('Firebase service account is not configured')
  }

  const serviceAccount = JSON.parse(serviceAccountText)

  const app = initializeApp({
    credential: cert(serviceAccount),
  })

  return getFirestore(app)
}

// Normalize Bangladesh phone number
function normalizePhone(phone = '') {
  let number = String(phone).replace(/\D/g, '')

  if (number.startsWith('880')) {
    number = '0' + number.slice(3)
  }

  return number
}

export default async (request) => {
  if (request.method !== 'POST') {
    return Response.json(
      { success: false, message: 'Method not allowed' },
      { status: 405 },
    )
  }

  try {
    // Identify visitor IP using Netlify's client IP header
    const ip =
      request.headers.get('x-nf-client-connection-ip') ||
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown'

    // Apply rate limit before checking order details
    const { success, reset, remaining } = await ratelimit.limit(ip)

    if (!success) {
      const retryAfter = Math.max(
        1,
        Math.ceil((reset - Date.now()) / 1000),
      )

      return Response.json(
        {
          success: false,
          message: 'Too many attempts. Please try again later.',
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(retryAfter),
          },
        },
      )
    }

    const { orderId, phone } = await request.json()

    if (
      typeof orderId !== 'string' ||
      typeof phone !== 'string' ||
      !/^NB[A-F0-9]{32}$/.test(orderId.trim()) ||
      !/^01[3-9]\d{8}$/.test(normalizePhone(phone))
    ) {
      return Response.json(
        {
          success: false,
          message: 'Invalid Order ID or phone number',
        },
        { status: 400 },
      )
    }

    const db = getFirebaseAdmin()

    const snapshot = await db
      .collection('orders')
      .where('orderId', '==', orderId.trim())
      .limit(1)
      .get()

    if (snapshot.empty) {
      return Response.json(
        { success: false, message: 'Order not found' },
        { status: 404 },
      )
    }

    const order = snapshot.docs[0].data()

    const savedPhone = normalizePhone(order.customer?.phone)

    if (savedPhone !== normalizePhone(phone)) {
      return Response.json(
        { success: false, message: 'Order not found' },
        { status: 404 },
      )
    }

    return Response.json({
      success: true,
      order: {
        orderId: order.orderId,
        status: order.status,
        total: order.total,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt,
        products: (order.products || []).map((item) => ({
          name: item.name,
          quantity: item.quantity,
        })),
      },
    })
  } catch (error) {
    console.error('Order tracking error:', error)

    return Response.json(
      {
        success: false,
        message: 'Unable to track order right now',
      },
      { status: 500 },
    )
  }
}
