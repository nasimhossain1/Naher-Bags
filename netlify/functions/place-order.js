
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'
import { randomUUID } from 'node:crypto'

// Firebase Admin connection
function getFirebaseAdminApp() {
  if (getApps().length) {
    return getApps()[0]
  }

  const serviceAccountText = process.env.FIREBASE_SERVICE_ACCOUNT

  if (!serviceAccountText) {
    throw new Error('Firebase service account is not configured')
  }

  const serviceAccount = JSON.parse(serviceAccountText)

  return initializeApp({
    credential: cert(serviceAccount),
  })
}

function normalizePhone(phone = '') {
  let number = String(phone).replace(/\D/g, '')

  if (number.startsWith('880')) {
    number = '0' + number.slice(3)
  }

  return number
}

function errorResponse(message, status) {
  return Response.json(
    { success: false, message },
    { status },
  )
}

export default async (request) => {
  if (request.method !== 'POST') {
    return errorResponse('Method not allowed', 405)
  }

  try {
    // Verify logged-in customer
    const authorization = request.headers.get('authorization') || ''

    if (!authorization.startsWith('Bearer ')) {
      return errorResponse('Please login before placing an order.', 401)
    }

    const app = getFirebaseAdminApp()
    const db = getFirestore(app)
    const auth = getAuth(app)

    const token = authorization.slice(7)
    const decodedToken = await auth.verifyIdToken(token)

    const body = await request.json()

    const {
      customer,
      products,
      deliveryArea,
    } = body

    // Validate customer information
    const name = String(customer?.name || '').trim()
    const phone = normalizePhone(customer?.phone || '')
    const district = String(customer?.district || '').trim()
    const city = String(customer?.city || '').trim()
    const address = String(customer?.address || '').trim()
    const note = String(customer?.note || '').trim()

    if (
      !name ||
      !/^01[3-9]\d{8}$/.test(phone) ||
      !district ||
      !city ||
      !address
    ) {
      return errorResponse('Please provide valid delivery information.', 400)
    }

    if (!['inside', 'outside'].includes(deliveryArea)) {
      return errorResponse('Invalid delivery area.', 400)
    }

    if (
      !Array.isArray(products) ||
      products.length === 0 ||
      products.length > 30
    ) {
      return errorResponse('Your cart is empty or invalid.', 400)
    }

    // Combine duplicate product IDs
    const quantityMap = new Map()

    for (const item of products) {
      const id = String(item?.id || '')
      const quantity = Number(item?.quantity)

      if (
        !id ||
        id.length > 150 ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1
      ) {
        return errorResponse('Invalid product or quantity.', 400)
      }

      quantityMap.set(
        id,
        (quantityMap.get(id) || 0) + quantity,
      )
    }

    const requestedItems = Array.from(
      quantityMap,
      ([id, quantity]) => ({ id, quantity }),
    )

    const orderRef = db.collection('orders').doc()
    const orderId = `NB${randomUUID().replaceAll('-', '').toUpperCase()}`

    const deliveryCharge = deliveryArea === 'inside' ? 70 : 130

    let savedOrder

    // Validate stock, reduce stock and create order atomically
    await db.runTransaction(async (transaction) => {
      const productRefs = requestedItems.map((item) =>
        db.collection('products').doc(item.id),
      )

      const productSnapshots = await Promise.all(
        productRefs.map((ref) => transaction.get(ref)),
      )

      const orderProducts = []
      let subtotal = 0

      for (let index = 0; index < requestedItems.length; index++) {
        const requested = requestedItems[index]
        const snapshot = productSnapshots[index]

        if (!snapshot.exists) {
          throw new Error(`PRODUCT_NOT_FOUND:${requested.id}`)
        }

        const product = snapshot.data()
        const stock = Number(product.stock)
        const price = Number(product.price)

        if (
          !Number.isSafeInteger(stock) ||
          stock < 0 ||
          !Number.isFinite(price) ||
          price <= 0
        ) {
          throw new Error(`INVALID_PRODUCT_DATA:${requested.id}`)
        }

        if (requested.quantity > stock) {
          throw new Error(
            `INSUFFICIENT_STOCK:${product.name || 'Product'}:${stock}`,
          )
        }

        subtotal += price * requested.quantity

        orderProducts.push({
          id: snapshot.id,
          name: product.name || 'Product',
          image: product.image || '',
          price,
          quantity: requested.quantity,
        })
      }

      const total = subtotal + deliveryCharge

      const order = {
        orderId,
        userId: decodedToken.uid,
        customer: {
          name,
          phone,
          email: decodedToken.email || String(customer?.email || '').trim(),
          district,
          city,
          address,
          note,
        },
        products: orderProducts,
        deliveryArea,
        deliveryCharge,
        subtotal,
        total,
        paymentMethod: 'Cash on Delivery',
        status: 'Pending',
        createdAt: new Date().toISOString(),
      }

      // All reads are completed before writes
      for (let index = 0; index < requestedItems.length; index++) {
        const requested = requestedItems[index]
        const snapshot = productSnapshots[index]
        const currentStock = Number(snapshot.data().stock)

        transaction.update(productRefs[index], {
          stock: currentStock - requested.quantity,
        })
      }

      transaction.set(orderRef, order)

      savedOrder = order
    })

    return Response.json({
      success: true,
      message: 'Order placed successfully.',
      order: {
        ...savedOrder,
        firestoreId: orderRef.id,
      },
    })
  } catch (error) {
    console.error('Order placement error:', error)

    if (error.code === 'auth/id-token-expired' ||
        error.code === 'auth/argument-error' ||
        error.code === 'auth/invalid-id-token') {
      return errorResponse('Your login session has expired. Please login again.', 401)
    }

    if (String(error.message).startsWith('INSUFFICIENT_STOCK:')) {
      const [, productName, available] = error.message.split(':')

      return errorResponse(
        `${productName} has only ${available} item(s) left in stock.`,
        409,
      )
    }

    if (String(error.message).startsWith('PRODUCT_NOT_FOUND:')) {
      return errorResponse('A product in your cart is no longer available.', 409)
    }

    if (String(error.message).startsWith('INVALID_PRODUCT_DATA:')) {
      return errorResponse('A product has invalid price or stock information.', 409)
    }

    return errorResponse('Could not place your order. Please try again.', 500)
  }
}
