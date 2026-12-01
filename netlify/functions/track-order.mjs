
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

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
    const { orderId, phone } = await request.json()

    if (
      typeof orderId !== 'string' ||
      typeof phone !== 'string' ||
      !/^NB\d{13}$/.test(orderId.trim()) ||
      !/^01[3-9]\d{8}$/.test(normalizePhone(phone))
    ) {
      return Response.json(
        { success: false, message: 'Invalid Order ID or phone number' },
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
      { success: false, message: 'Unable to track order right now' },
      { status: 500 },
    )
  }
}
