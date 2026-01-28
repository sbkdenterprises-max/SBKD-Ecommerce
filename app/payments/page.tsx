'use client'

import { useState, useEffect, Suspense, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { MessageCircle, Lock, ArrowLeft, User, Mail, Phone, MapPin, Package, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import Cart from '@/components/Cart'

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

function PaymentsContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const whatsappWindowRef = useRef<Window | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCart, setShowCart] = useState(false)
  const [whatsappFallbackUrl, setWhatsappFallbackUrl] = useState<string | null>(null)
  const [popupBlocked, setPopupBlocked] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isProcessing, setIsProcessing] = useState(false)

  // Guard: require login for checkout
  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.push('/login')
    }
  }, [authLoading, user, router])

  // Pre-fill form if user is logged in
  useEffect(() => {
    if (user && user.email) {
      setFormData(prev => ({
        ...prev,
        email: user.email || prev.email
      }))
    }
  }, [user])

  useEffect(() => {
    // Get cart data from URL params or localStorage
    const cartParam = searchParams.get('cart')
    if (cartParam) {
      try {
        const parsedCart = JSON.parse(decodeURIComponent(cartParam))
        setCart(parsedCart)
      } catch (e) {
        console.error('Error parsing cart:', e)
      }
    } else {
      // Try to get from localStorage as fallback
      const savedCart = localStorage.getItem('cart')
      if (savedCart) {
        try {
          setCart(JSON.parse(savedCart))
        } catch (e) {
          console.error('Error parsing saved cart:', e)
        }
      }
    }
  }, [searchParams])

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const next = prev.filter(item => item.id !== id)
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
      const next = prev.map(item => (item.id === id ? { ...item, quantity } : item))
      localStorage.setItem('cart', JSON.stringify(next))
      return next
    })
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format'
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required'
    else if (!/^[0-9]{10}$/.test(formData.phone.replace(/\D/g, ''))) newErrors.phone = 'Invalid phone number'
    if (!formData.address.trim()) newErrors.address = 'Address is required'
    if (!formData.city.trim()) newErrors.city = 'City is required'
    if (!formData.pincode.trim()) newErrors.pincode = 'Pincode is required'
    else if (!/^[0-9]{6}$/.test(formData.pincode)) newErrors.pincode = 'Invalid pincode'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    // Open a blank tab immediately (user gesture) to avoid popup blocker after async work.
    setPopupBlocked(false)
    setWhatsappFallbackUrl(null)
    try {
      whatsappWindowRef.current = window.open('about:blank', '_blank')
      if (!whatsappWindowRef.current) {
        setPopupBlocked(true)
      } else {
        // Show a friendly intermediate screen instead of a blank tab
        try {
          whatsappWindowRef.current.document.title = 'Redirecting to WhatsApp…'
          whatsappWindowRef.current.document.body.style.margin = '0'
          whatsappWindowRef.current.document.body.innerHTML = `
            <div style="font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; min-height: 100vh; display:flex; align-items:center; justify-content:center; background:#f0fdf4;">
              <div style="max-width: 420px; width: 100%; background:#fff; padding:24px; border-radius:16px; border:1px solid #bbf7d0; box-shadow: 0 10px 30px rgba(0,0,0,0.08);">
                <div style="display:flex; align-items:center; gap:10px; margin-bottom: 10px;">
                  <div style="width:10px; height:10px; border-radius:999px; background:#16a34a;"></div>
                  <div style="font-weight:700; color:#111827;">SBKD ENTERPRISES</div>
                </div>
                <div style="font-size:18px; font-weight:700; color:#111827; margin-bottom:6px;">Redirecting to WhatsApp…</div>
                <div style="font-size:13px; color:#4b5563; line-height:1.4;">
                  Preparing your order message with bill + customer details. Please wait.
                </div>
              </div>
            </div>
          `
        } catch {
          // ignore if we can't write into the window for any reason
        }
      }
    } catch {
      setPopupBlocked(true)
      whatsappWindowRef.current = null
    }
    
    setIsProcessing(true)
    
    try {
      // WhatsApp-based order flow: create order and open WhatsApp chat
      await processOrder('whatsapp', 'pending')
    } catch (error) {
      console.error('Payment error:', error)
      setIsProcessing(false)
      setErrors({ submit: 'Order processing failed. Please try again.' })
    }
  }

  const processOrder = async (paymentMethod: string, paymentStatus: string) => {
    const { database } = await import('@/lib/firebase')
    const { ref, push, set } = await import('firebase/database')
    
    // Create an order ID immediately (push() generates a key locally) so we can redirect fast.
    const ordersRef = ref(database, 'orders')
    const newOrderRef = push(ordersRef)
    const orderId = newOrderRef.key

    const order = {
      items: cart,
      total: totalPrice,
      customer: formData,
      paymentMethod,
      paymentStatus,
      status: 'requested',
      date: new Date().toISOString(),
      userId: user?.uid || null,
      delivery: {
        status: 'pending',
        eta: '',
        notes: ''
      }
    }
    
    // Build WhatsApp message for store owner
    const ownerNumber = '917397556333' // Country code + number (no + sign)
    const itemsText = cart
      .map(
        (item) =>
          `• ${item.name} (Qty: ${item.quantity}) - ₹${item.price * item.quantity}`
      )
      .join('\n')

    const customerText = [
      `Name: ${formData.name}`,
      `Phone: ${formData.phone}`,
      `Email: ${formData.email}`,
      `Address: ${formData.address}, ${formData.city} - ${formData.pincode}`
    ].join('\n')

    const rawMessage =
      `New ECO SHE order (ID: ${orderId})\n\n` +
      `Items:\n${itemsText}\n\n` +
      `Total: ₹${totalPrice}\n\n` +
      `Customer details:\n${customerText}`

    const message = encodeURIComponent(rawMessage)

    const whatsappUrl = `https://wa.me/${ownerNumber}?text=${message}`

    // If we successfully opened a popup tab earlier, reuse it.
    const w = whatsappWindowRef.current
    if (w && !w.closed) {
      try {
        w.location.replace(whatsappUrl)
      } catch {
        // fall through to manual link
      }
    }

    // Save to Firebase in background (do not block WhatsApp redirect UX)
    const savePromise = set(newOrderRef, order)

    localStorage.setItem('lastOrder', JSON.stringify({ id: orderId, ...order }))
    localStorage.removeItem('cart')

    try {
      await savePromise
    } catch (e) {
      console.error('Failed to save order:', e)
      // Still allow WhatsApp flow; user can retry if needed.
    }

    setIsProcessing(false)
    // After opening WhatsApp (or preparing fallback), take user back to home page
    router.push('/')

    // Popup blocked: show a manual button/link the user can click.
    if (!w || w.closed) {
      setPopupBlocked(true)
      setWhatsappFallbackUrl(whatsappUrl)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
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
              <Link href="/orders" className="hover:text-green-700">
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
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-semibold mb-4"
            >
              <ArrowLeft size={20} />
              Back to Shopping
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Checkout</h1>
            <p className="text-gray-600">Complete your order and confirm via WhatsApp</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Order Summary */}
            <div className="md:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Package size={24} />
                  Order Summary
                </h2>

                <div className="space-y-3 mb-6">
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between items-start pb-3 border-b">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-500">
                          Qty: {item.quantity} × ₹{item.price}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-900">
                        ₹{item.price * item.quantity}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold">₹{totalPrice}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-semibold text-green-600">Free</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-green-600">₹{totalPrice}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Checkout Form */}
            <div className="md:col-span-2">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Customer Information */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <User size={24} />
                    Customer Information
                  </h2>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                          errors.name ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="John Doe"
                      />
                      {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        <Mail size={16} className="inline mr-1" />
                        Email *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                          errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="john@example.com"
                      />
                      {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                        <Phone size={16} className="inline mr-1" />
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                          errors.phone ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="9876543210"
                      />
                      {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <MapPin size={24} />
                    Shipping Address
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="address"
                        className="block text-sm font-medium text-gray-700 mb-2"
                      >
                        Street Address *
                      </label>
                      <textarea
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        rows={3}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                          errors.address ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="House/Flat No., Building, Street"
                      />
                      {errors.address && (
                        <p className="text-red-500 text-sm mt-1">{errors.address}</p>
                      )}
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="city"
                          className="block text-sm font-medium text-gray-700 mb-2"
                        >
                          City *
                        </label>
                        <input
                          type="text"
                          id="city"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                            errors.city ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="Mumbai"
                        />
                        {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
                      </div>

                      <div>
                        <label
                          htmlFor="pincode"
                          className="block text-sm font-medium text-gray-700 mb-2"
                        >
                          Pincode *
                        </label>
                        <input
                          type="text"
                          id="pincode"
                          name="pincode"
                          value={formData.pincode}
                          onChange={handleInputChange}
                          maxLength={6}
                          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                            errors.pincode ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="400001"
                        />
                        {errors.pincode && (
                          <p className="text-red-500 text-sm mt-1">{errors.pincode}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <MessageCircle size={24} />
                    WhatsApp Order
                  </h2>

                  <div className="space-y-3">
                    <div className="flex items-start p-4 border-2 border-green-500 bg-green-50 rounded-lg">
                      <MessageCircle size={20} className="mr-3 text-green-600 mt-1" />
                      <div>
                        <p className="font-semibold text-gray-900">
                          Confirm order via WhatsApp
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          After you place the order, WhatsApp will open with a pre-filled message
                          containing your order and address details, which you can send directly to
                          SBKD ENTERPRISES to confirm.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Security Notice */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
                  <Lock className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                  <p className="text-sm text-green-800">
                    No online payment is collected here. Your order is confirmed directly over
                    WhatsApp with the store owner.
                  </p>
                </div>

                {popupBlocked && whatsappFallbackUrl && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-yellow-900 font-semibold mb-2">
                      Popup blocked by browser.
                    </p>
                    <p className="text-sm text-yellow-800 mb-3">
                      Click below to open WhatsApp and send the message.
                    </p>
                    <a
                      href={whatsappFallbackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                    >
                      <MessageCircle size={18} />
                      Open WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => router.push('/')}
                      className="ml-3 inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-900 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                    >
                      Continue to Home
                    </button>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isProcessing || cart.length === 0}
                  className={`w-full py-4 px-6 rounded-lg font-semibold text-lg transition-all flex items-center justify-center gap-2 ${
                    isProcessing || cart.length === 0
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                  } text-white`}
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Preparing WhatsApp order...</span>
                    </>
                  ) : (
                    <>
                      <Lock size={20} />
                      <span>Place WhatsApp Order - ₹{totalPrice}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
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

export default function PaymentsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading checkout...</p>
        </div>
      </div>
    }>
      <PaymentsContent />
    </Suspense>
  )
}
