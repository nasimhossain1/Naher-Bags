
import { createContext, useContext, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem('naher-bags-cart')
      const parsedCart = savedCart ? JSON.parse(savedCart) : []

      return Array.isArray(parsedCart) ? parsedCart : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(
      'naher-bags-cart',
      JSON.stringify(cartItems),
    )
  }, [cartItems])

  // Add product with stock limit
  const addToCart = (product, quantity = 1) => {
    const stock = Math.max(0, Number(product.stock) || 0)
    const requestedQuantity = Math.max(
      1,
      Math.floor(Number(quantity) || 1),
    )

    if (stock <= 0) {
      toast.error('This product is out of stock.')
      return
    }

    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => item.id === product.id,
      )

      if (existingItem) {
        const newQuantity = Math.min(
          existingItem.quantity + requestedQuantity,
          stock,
        )

        if (newQuantity === existingItem.quantity) {
          toast.error(`Only ${stock} items available in stock.`)
          return previousItems
        }

        if (newQuantity < existingItem.quantity + requestedQuantity) {
          toast.error(`Only ${stock} items available in stock.`)
        }

        return previousItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                ...product,
                quantity: newQuantity,
              }
            : item,
        )
      }

      const finalQuantity = Math.min(requestedQuantity, stock)

      if (finalQuantity < requestedQuantity) {
        toast.error(`Only ${stock} items available in stock.`)
      }

      return [
        ...previousItems,
        {
          ...product,
          quantity: finalQuantity,
        },
      ]
    })
  }

  // Update quantity with stock limit
  const updateQuantity = (id, quantity) => {
    setCartItems((previousItems) =>
      previousItems.map((item) => {
        if (item.id !== id) return item

        const stock = Math.max(0, Number(item.stock) || 0)
        const requestedQuantity = Math.max(
          1,
          Math.floor(Number(quantity) || 1),
        )

        if (stock <= 0) {
          toast.error('This product is out of stock.')
          return item
        }

        if (requestedQuantity > stock) {
          toast.error(`Only ${stock} items available in stock.`)
        }

        return {
          ...item,
          quantity: Math.min(requestedQuantity, stock),
        }
      }),
    )
  }

  const removeFromCart = (id) => {
    setCartItems((previousItems) =>
      previousItems.filter((item) => item.id !== id),
    )
  }

  const clearCart = () => {
    setCartItems([])
  }

  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  )

  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  )

  const value = {
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used inside CartProvider')
  }

  return context
}
