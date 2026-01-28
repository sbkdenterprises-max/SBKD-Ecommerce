'use client'

import { X, Plus, Minus, ShoppingBag, ArrowRight, MessageCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { database } from '@/lib/firebase'
import { ref, onValue, off } from 'firebase/database'

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

interface CartProps {
  cart: CartItem[]
  onClose: () => void
  onRemove: (id: string) => void
  onUpdateQuantity: (id: string, quantity: number) => void
  totalPrice: number
  productStock?: number
}

export default function Cart({ cart, onClose, onRemove, onUpdateQuantity, totalPrice, productStock }: CartProps) {
  const router = useRouter()
  const [products, setProducts] = useState<Record<string, number>>({})

  useEffect(() => {
    // Fetch products to check stock
    const productsRef = ref(database, 'products')
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const stockMap: Record<string, number> = {}
        Object.entries(data).forEach(([id, product]: [string, any]) => {
          stockMap[id] = product.stock || 0
        })
        setProducts(stockMap)
      }
    })

    return () => {
      off(productsRef)
    }
  }, [])

  const getProductStock = (productId: string): number => {
    return products[productId] ?? productStock ?? 999
  }

  const handleCheckout = () => {
    // Save cart to localStorage
    localStorage.setItem('cart', JSON.stringify(cart))
    // Navigate to payments page with cart data
    const cartParam = encodeURIComponent(JSON.stringify(cart))
    router.push(`/payments?cart=${cartParam}`)
    onClose()
  }

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-50 backdrop-blur-sm animate-in fade-in"
        onClick={onClose}
      />

      {/* Cart Sidebar */}
      <div className="fixed right-0 top-0 h-full w-full sm:w-96 bg-white shadow-2xl z-50 overflow-y-auto animate-in slide-in-from-right">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6 pb-4 border-b">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <ShoppingBag size={24} />
              Shopping Cart
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Cart Items */}
          {cart.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="text-gray-400" size={40} />
              </div>
              <p className="text-gray-500 text-lg font-semibold">Your cart is empty</p>
              <p className="text-gray-400 text-sm mt-2">Add items to get started</p>
            </div>
          ) : (
            <>
              <div className="space-y-4 mb-6">
                {cart.map((item) => (
                  <div key={item.id} className="bg-gradient-to-br from-green-50 to-white rounded-xl p-4 border border-green-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{item.name}</h3>
                        <p className="text-green-600 font-bold text-lg">₹{item.price}</p>
                      </div>
                      <button
                        onClick={() => onRemove(item.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-3 bg-white rounded-lg px-3 py-2 border border-gray-200 shadow-sm">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-green-50 rounded text-green-600 transition-colors"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="font-semibold w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= getProductStock(item.id)}
                          className="p-1 hover:bg-green-50 rounded text-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <p className="font-bold text-gray-900 text-lg">
                        ₹{item.price * item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="border-t-2 border-gray-200 pt-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold text-gray-900">₹{totalPrice}</span>
                </div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-semibold text-green-600">Free</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <span className="text-xl font-bold text-gray-900">Total</span>
                  <span className="text-3xl font-bold text-green-600">₹{totalPrice}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleCheckout}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-4 px-6 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 hover:from-green-700 hover:to-green-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <MessageCircle size={20} />
                <span>Checkout via WhatsApp</span>
                <ArrowRight size={20} />
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                Your order will be confirmed directly with SBKD ENTERPRISES over WhatsApp.
              </p>
            </>
          )}
        </div>
      </div>
    </>
  )
}
