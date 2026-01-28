'use client'

import { useEffect, useState, Suspense } from 'react'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { database } from '@/lib/firebase'
import { ref, onValue, off } from 'firebase/database'
import { Package, Calendar, MapPin, CreditCard, CheckCircle, Clock, XCircle, ArrowLeft, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import Cart from '@/components/Cart'

interface Order {
  id: string
  items: Array<{
    id: string
    name: string
    price: number
    quantity: number
  }>
  total: number
  customer: {
    name: string
    email: string
    phone: string
    address: string
    city: string
    pincode: string
  }
  paymentMethod: string
  status: 'requested' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  date: string
  paymentStatus?: 'pending' | 'paid' | 'failed'
}

function OrdersContent() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [authTimedOut, setAuthTimedOut] = useState(false)
  const [ordersTimedOut, setOrdersTimedOut] = useState(false)
  const [cart, setCart] = useState<any[]>([])
  const [showCart, setShowCart] = useState(false)

  useEffect(() => {
    if (authLoading) return

    if (!user) {
      router.push('/login')
      return
    }

    // Fetch orders for this user
    const ordersRef = ref(database, 'orders')
    
    const unsubscribe = onValue(ordersRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        // Filter orders for this user
        const ordersList = Object.entries(data)
          .map(([id, order]: [string, any]) => ({
            id,
            ...order
          }))
          .filter((order: any) => order.userId === user.uid)
        
        // Sort by date (newest first)
        ordersList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        setOrders(ordersList)
      } else {
        setOrders([])
      }
      setLoading(false)
    })

    return () => {
      off(ordersRef)
    }
  }, [user, authLoading, router])

  // Never spin forever on auth
  useEffect(() => {
    if (!authLoading) return
    const t = setTimeout(() => setAuthTimedOut(true), 4000)
    return () => clearTimeout(t)
  }, [authLoading])

  // Never spin forever on orders fetch
  useEffect(() => {
    if (!user) return
    if (!loading) return
    const t = setTimeout(() => {
      setOrdersTimedOut(true)
      setLoading(false)
    }, 4000)
    return () => clearTimeout(t)
  }, [user, loading])

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart))
      } catch {}
    }
  }, [])

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const next = prev.filter((item: any) => item.id !== id)
      if (next.length === 0) localStorage.removeItem('cart')
      else localStorage.setItem('cart', JSON.stringify(next))
      return next
    })
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id)
      return
    }
    setCart(prev => {
      const next = prev.map((item: any) => (item.id === id ? { ...item, quantity } : item))
      localStorage.setItem('cart', JSON.stringify(next))
      return next
    })
  }

  const cartItemCount = cart.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0)
  const totalPrice = cart.reduce((sum: number, item: any) => sum + (item.price || 0) * (item.quantity || 0), 0)

  const getStatusBadge = (status: string) => {
    const styles = {
      requested: 'bg-amber-100 text-amber-800 border-amber-200',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
      shipped: 'bg-purple-100 text-purple-800 border-purple-200',
      delivered: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200'
    }

    const icons = {
      requested: <Clock size={16} />,
      pending: <Clock size={16} />,
      confirmed: <CheckCircle size={16} />,
      shipped: <Package size={16} />,
      delivered: <CheckCircle size={16} />,
      cancelled: <XCircle size={16} />
    }

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold border ${styles[status as keyof typeof styles] || styles.pending}`}>
        {icons[status as keyof typeof icons] || icons.pending}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  if (authLoading && !authTimedOut) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking login...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-md w-full border border-green-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please login</h2>
          <p className="text-gray-600 mb-6">Login to view your orders.</p>
          <Link
            href="/login"
            className="inline-block bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
          >
            Go to Login
          </Link>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex flex-col">
      {/* Global Nav */}
      <header className="bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-green-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-lg font-bold text-gray-900">SBKD ENTERPRISES</span>
          </Link>
          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-4 text-sm font-medium text-gray-700">
              <Link href="/" className="hover:text-green-700">
                Home
              </Link>
              <Link href="/products" className="hover:text-green-700">
                Products
              </Link>
              <Link href="/orders" className="text-green-700">
                My Orders
              </Link>
            </nav>
            <button
              onClick={() => setShowCart(!showCart)}
              className="relative p-2 text-gray-700 hover:text-green-700 hover:bg-green-50 rounded-full"
              aria-label="Open cart"
            >
              <ShoppingCart size={22} />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-green-600 text-white text-[10px] rounded-full min-w-5 h-5 px-1 flex items-center justify-center font-bold">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-semibold mb-4"
            >
              <ArrowLeft size={20} />
              Back to Home
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Order History</h1>
            <p className="text-gray-600">View all your past orders</p>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="text-gray-400" size={40} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">No orders yet</h2>
              <p className="text-gray-600 mb-2">Start shopping to see your orders here</p>
              {ordersTimedOut && (
                <p className="text-sm text-gray-500 mb-6">
                  Taking too long to load? Please check your internet and refresh.
                </p>
              )}
              <Link
                href="/"
                className="inline-block bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl shadow-lg p-6 border border-green-100 hover:shadow-xl transition-shadow"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">Order #{order.id.slice(-8)}</h3>
                        {getStatusBadge(order.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar size={16} />
                          {new Date(order.date).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                        <div className="flex items-center gap-1">
                          <CreditCard size={16} />
                          {order.paymentMethod === 'card'
                            ? 'Card'
                            : order.paymentMethod === 'upi'
                            ? 'UPI'
                            : order.paymentMethod === 'whatsapp'
                            ? 'WhatsApp Order'
                            : 'Cash on Delivery'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right mt-2 md:mt-0">
                      <p className="text-2xl font-bold text-green-600">₹{order.total}</p>
                      {order.paymentStatus && (
                        <p
                          className={`text-sm mt-1 ${
                            order.paymentStatus === 'paid' ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {order.paymentStatus === 'paid'
                            ? 'Paid'
                            : order.paymentStatus === 'pending'
                            ? 'Payment Pending'
                            : 'Payment Failed'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="border-t pt-4 mb-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Items:</h4>
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center bg-gray-50 rounded-lg p-3"
                        >
                          <div>
                            <p className="font-semibold text-gray-900">{item.name}</p>
                            <p className="text-sm text-gray-600">
                              Qty: {item.quantity} × ₹{item.price}
                            </p>
                          </div>
                          <p className="font-semibold text-gray-900">
                            ₹{item.price * item.quantity}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex items-start gap-2 text-gray-600">
                      <MapPin size={18} className="mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-gray-900">{order.customer.name}</p>
                        <p className="text-sm">{order.customer.address}</p>
                        <p className="text-sm">
                          {order.customer.city} - {order.customer.pincode}
                        </p>
                        <p className="text-sm mt-1">{order.customer.phone}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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
    </div>
  )
}

export default function OrdersPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <OrdersContent />
    </Suspense>
  )
}
