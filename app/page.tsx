'use client'

import { useEffect, useState } from 'react'
import { ShoppingCart, Phone, Leaf, Shield, Heart, Wind, User, LogOut, Package } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import Cart from '@/components/Cart'
import Link from 'next/link'

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

export default function Home() {
  const { user, signOut } = useAuth()
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCart, setShowCart] = useState(false)

  useEffect(() => {
    // Load cart from localStorage
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart))
      } catch (e) {
        console.error('Error parsing cart:', e)
      }
    }
  }, [])

  const removeFromCart = (id: string) => {
    setCart(prevCart => {
      const newCart = prevCart.filter(item => item.id !== id)
      localStorage.setItem('cart', JSON.stringify(newCart))
      return newCart
    })
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id)
      return
    }
    setCart(prevCart => {
      const newCart = prevCart.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
      localStorage.setItem('cart', JSON.stringify(newCart))
      return newCart
    })
  }

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent">
                SBKD ENTERPRISES
              </h1>
              <p className="text-sm text-gray-600 italic">Nature's care for every woman</p>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <Link
                    href="/orders"
                    className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                  >
                    <Package size={20} />
                    <span className="hidden sm:inline">Orders</span>
                  </Link>
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                  >
                    <User size={20} />
                    <span className="hidden sm:inline">Profile</span>
                  </Link>
                  <button
                    onClick={signOut}
                    className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <LogOut size={20} />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <User size={20} />
                  <span>Login</span>
                </Link>
              )}
              <button
                onClick={() => setShowCart(!showCart)}
                className="relative p-3 text-gray-700 hover:text-green-600 transition-all hover:bg-green-50 rounded-full group"
              >
                <ShoppingCart size={28} className="group-hover:scale-110 transition-transform" />
                {cartItemCount > 0 && (
                  <span className="absolute top-0 right-0 bg-gradient-to-r from-green-600 to-green-700 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold shadow-lg animate-pulse">
                    {cartItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-16 mt-8">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-100 to-green-50 px-6 py-3 rounded-full mb-6 shadow-sm border border-green-200 animate-in fade-in">
            <Leaf className="text-green-600" size={22} />
            <span className="text-green-800 font-bold text-sm tracking-wide">ECO SHE</span>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-green-800 to-gray-900 bg-clip-text text-transparent mb-6 animate-in fade-in slide-in-from-bottom-4">
            Herbal Eco-Friendly Napkins
          </h2>
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Chemical-free, comfortable, and naturally protective
          </p>
        </div>

        {/* CTA Section */}
        <div className="text-center my-16">
          <Link
            href="/products"
            className="inline-block bg-gradient-to-r from-green-600 to-green-700 text-white px-12 py-4 rounded-xl font-bold text-xl hover:from-green-700 hover:to-green-800 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
          >
            Shop Now
          </Link>
        </div>

        {/* Features Section */}
        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 text-center border border-green-100 hover:border-green-200 transform hover:-translate-y-2">
            <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="text-green-600" size={40} />
            </div>
            <h3 className="font-bold text-xl mb-3 text-gray-900">Chemical-Free</h3>
            <p className="text-gray-600 leading-relaxed">No harmful chemicals, reducing risks of rashes and allergies</p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 text-center border border-green-100 hover:border-green-200 transform hover:-translate-y-2">
            <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="text-green-600" size={40} />
            </div>
            <h3 className="font-bold text-xl mb-3 text-gray-900">Herbal Infused</h3>
            <p className="text-gray-600 leading-relaxed">Neem, aloe vera, and mugwort for natural antibacterial protection</p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 text-center border border-green-100 hover:border-green-200 transform hover:-translate-y-2">
            <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Wind className="text-green-600" size={40} />
            </div>
            <h3 className="font-bold text-xl mb-3 text-gray-900">Breathable</h3>
            <p className="text-gray-600 leading-relaxed">Superior absorption with organic cotton composition</p>
          </div>
        </div>

        {/* Contact Section */}
        <div className="mt-20 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-10 text-center border border-green-200 shadow-lg">
          <h3 className="text-3xl font-bold text-gray-900 mb-2">Get in Touch</h3>
          <p className="text-gray-600 mb-6">Have questions? We're here to help!</p>
          <a
            href={`tel:7397556333`}
            className="inline-flex items-center gap-3 bg-white px-8 py-4 rounded-xl text-green-700 hover:text-green-800 font-semibold text-lg shadow-md hover:shadow-lg transition-all hover:scale-105"
          >
            <Phone size={22} />
            <span>7397556333</span>
          </a>
        </div>
      </main>

      {/* Cart Sidebar */}
      {showCart && (
        <Cart
          cart={cart}
          onClose={() => setShowCart(false)}
          onRemove={removeFromCart}
          onUpdateQuantity={updateQuantity}
          totalPrice={totalPrice}
          productStock={999}
        />
      )}

      {/* Footer */}
      <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-white mt-20 py-12 border-t border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-2xl font-bold mb-2 bg-gradient-to-r from-green-400 to-green-300 bg-clip-text text-transparent">
            SBKD ENTERPRISES
          </p>
          <p className="text-gray-300 italic mb-4 text-lg">Nature's care for every woman</p>
          <p className="text-sm text-gray-400">© 2024 SBKD ENTERPRISES. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
