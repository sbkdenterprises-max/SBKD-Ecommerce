'use client'

import { useEffect, useState } from 'react'
import { database } from '@/lib/firebase'
import { ref, onValue, set, push, remove, off, runTransaction, get } from 'firebase/database'
import { Lock, Package, Save, CheckCircle, ShoppingBag, Users, TrendingUp, DollarSign, Calendar, MapPin, Phone, Mail, CreditCard, Plus, Edit2, Trash2, X, ShoppingCart } from 'lucide-react'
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
  paymentStatus?: string
  status: string
  date: string
  userId?: string
  stockAdjusted?: boolean
  stockAdjustedAt?: string
  delivery?: {
    status?: 'pending' | 'accepted' | 'out_for_delivery' | 'delivered' | 'cancelled'
    eta?: string
    notes?: string
  }
}

interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  image?: string
  category?: string
}

export default function AdminPage() {
  const [password, setPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'products'>('dashboard')
  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [showProductModal, setShowProductModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: 0,
    stock: 0,
    category: ''
  })
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    todayOrders: 0
  })
  const [cart, setCart] = useState<any[]>([])
  const [showCart, setShowCart] = useState(false)
  const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin123'

  useEffect(() => {
    if (isAuthenticated) {
      // Orders data
      const ordersRef = ref(database, 'orders')
      onValue(ordersRef, (snapshot) => {
        const data = snapshot.val()
        if (data) {
          const ordersList = Object.entries(data).map(([id, order]: [string, any]) => ({
            id,
            ...order
          }))
          ordersList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          setOrders(ordersList)

          const totalRevenue = ordersList
            .filter((o: any) => o.paymentStatus === 'paid')
            .reduce((sum, o) => sum + (o.total || 0), 0)
          const pendingOrders = ordersList.filter(o => o.status === 'pending' || o.status === 'confirmed').length
          const today = new Date().toDateString()
          const todayOrders = ordersList.filter(o => new Date(o.date).toDateString() === today).length

          setStats({
            totalOrders: ordersList.length,
            totalRevenue,
            pendingOrders,
            todayOrders
          })
        } else {
          setOrders([])
          setStats({ totalOrders: 0, totalRevenue: 0, pendingOrders: 0, todayOrders: 0 })
        }
      })

      // Products data
      const productsRef = ref(database, 'products')
      onValue(productsRef, (snapshot) => {
        const data = snapshot.val()
        if (data) {
          const productsList = Object.entries(data).map(([id, product]: [string, any]) => ({
            id,
            ...product
          }))
          setProducts(productsList)
        } else {
          setProducts([])
        }
      })

      // Users data
      const usersRef = ref(database, 'users')
      onValue(usersRef, (snapshot) => {
        const data = snapshot.val()
        if (data) {
          const usersList = Object.entries(data).map(([id, user]: [string, any]) => ({
            id,
            ...user
          }))
          setUsers(usersList)
        } else {
          setUsers([])
        }
      })

      return () => {
        off(ordersRef)
        off(productsRef)
        off(usersRef)
      }
    }
  }, [isAuthenticated])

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

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === adminPassword) {
      setIsAuthenticated(true)
      setPassword('')
    } else {
      alert('Incorrect password')
    }
  }

  const handleSaveProduct = async () => {
    if (!productForm.name || !productForm.description || productForm.price <= 0) {
      alert('Please fill in all required fields')
      return
    }

    setLoading(true)
    setSaved(false)

    try {
      if (editingProduct) {
        // Update existing product
        const productRef = ref(database, `products/${editingProduct.id}`)
        await set(productRef, {
          ...productForm,
          image: editingProduct.image || '/product-image.jpg'
        })
      } else {
        // Create new product
        const productsRef = ref(database, 'products')
        const newProductRef = push(productsRef)
        await set(newProductRef, {
          ...productForm,
          image: '/product-image.jpg'
        })
      }

      setSaved(true)
      setShowProductModal(false)
      setEditingProduct(null)
      setProductForm({ name: '', description: '', price: 0, stock: 0, category: '' })
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error('Error saving product:', error)
      alert('Error saving product. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: product.category || ''
    })
    setShowProductModal(true)
  }

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    try {
      const productRef = ref(database, `products/${productId}`)
      await remove(productRef)
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Error deleting product. Please try again.')
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const orderRef = ref(database, `orders/${orderId}/status`)
      await set(orderRef, newStatus)
    } catch (error) {
      console.error('Error updating order:', error)
      alert('Error updating order status')
    }
  }

  const markOrderPaid = async (orderId: string, paid: boolean) => {
    try {
      const paymentRef = ref(database, `orders/${orderId}/paymentStatus`)
      await set(paymentRef, paid ? 'paid' : 'pending')
    } catch (error) {
      console.error('Error updating payment status:', error)
      alert('Error updating payment status')
    }
  }

  const adjustStockIfNeeded = async (order: Order) => {
    try {
      if (!order?.id) return
      if (order.stockAdjusted) return
      if (!Array.isArray(order.items) || order.items.length === 0) return

      // Deduct stock for each item (transaction per product)
      for (const item of order.items) {
        if (!item?.id || !item.quantity) continue
        const stockRef = ref(database, `products/${item.id}/stock`)
        await runTransaction(stockRef, (current) => {
          const currentNum = typeof current === 'number' ? current : parseInt(String(current || 0), 10) || 0
          const next = Math.max(currentNum - item.quantity, 0)
          return next
        })
      }

      // Mark stock adjusted (only once)
      await set(ref(database, `orders/${order.id}/stockAdjusted`), true)
      await set(ref(database, `orders/${order.id}/stockAdjustedAt`), new Date().toISOString())
    } catch (error) {
      console.error('Error adjusting stock:', error)
      alert('Failed to reduce stock. Please try again.')
    }
  }

  const updateOrderDelivery = async (
    orderId: string,
    delivery: { status?: string; eta?: string; notes?: string }
  ) => {
    try {
      const deliveryRef = ref(database, `orders/${orderId}/delivery`)
      await set(deliveryRef, delivery)

      // If delivery marked delivered, also mark order status delivered and adjust stock once.
      if (delivery?.status === 'delivered') {
        const statusRef = ref(database, `orders/${orderId}/status`)
        await set(statusRef, 'delivered')
        const orderSnap = await get(ref(database, `orders/${orderId}`))
        const fullOrder = orderSnap.val()
        if (fullOrder) {
          await adjustStockIfNeeded({ id: orderId, ...fullOrder })
        }
      }
    } catch (error) {
      console.error('Error updating delivery:', error)
      alert('Error updating delivery details')
    }
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
      shipped: 'bg-purple-100 text-purple-800 border-purple-200',
      delivered: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200'
    }
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${styles[status as keyof typeof styles] || styles.pending}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex flex-col">
        {/* Global Nav */}
        <header className="bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-green-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between py-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-lg font-bold text-gray-900">SBKD ENTERPRISES</span>
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                Admin Portal
              </span>
              <Link
                href="/"
                className="text-sm font-semibold text-gray-700 hover:text-green-700"
              >
                Back to Store
              </Link>
            </div>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <Lock className="mx-auto text-green-600 mb-4" size={48} />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Login</h1>
            <p className="text-gray-600">SBKD ENTERPRISES</p>
          </div>
          <form onSubmit={handleLogin}>
            <div className="mb-4">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter admin password"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              Login
            </button>
          </form>
          <p className="text-xs text-gray-500 text-center mt-4">
            Default password: admin123 (change in .env.local)
          </p>
          </div>
        </div>

      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">SBKD ENTERPRISES - ECO SHE</p>
            </div>
            <button
              onClick={() => setIsAuthenticated(false)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Logout
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mt-6 border-b">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`pb-3 px-4 font-semibold transition-colors ${
                activeTab === 'dashboard'
                  ? 'text-green-600 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`pb-3 px-4 font-semibold transition-colors ${
                activeTab === 'orders'
                  ? 'text-green-600 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Orders ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`pb-3 px-4 font-semibold transition-colors ${
                activeTab === 'products'
                  ? 'text-green-600 border-b-2 border-green-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Products ({products.length})
            </button>
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid md:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
                <div className="flex items-center justify-between mb-2">
                  <ShoppingBag className="text-green-600" size={24} />
                  <TrendingUp className="text-green-400" size={20} />
                </div>
                <p className="text-gray-600 text-sm mb-1">Total Orders</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
                <div className="flex items-center justify-between mb-2">
                  <DollarSign className="text-green-600" size={24} />
                  <TrendingUp className="text-green-400" size={20} />
                </div>
                <p className="text-gray-600 text-sm mb-1">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900">₹{stats.totalRevenue.toLocaleString()}</p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
                <div className="flex items-center justify-between mb-2">
                  <Calendar className="text-yellow-600" size={24} />
                  <TrendingUp className="text-yellow-400" size={20} />
                </div>
                <p className="text-gray-600 text-sm mb-1">Pending Orders</p>
                <p className="text-3xl font-bold text-gray-900">{stats.pendingOrders}</p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
                <div className="flex items-center justify-between mb-2">
                  <Package className="text-blue-600" size={24} />
                  <TrendingUp className="text-blue-400" size={20} />
                </div>
                <p className="text-gray-600 text-sm mb-1">Today's Orders</p>
                <p className="text-3xl font-bold text-gray-900">{stats.todayOrders}</p>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Orders</h2>
              {orders.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No orders yet</p>
              ) : (
                <div className="space-y-4">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-bold text-gray-900">Order #{order.id.slice(-8)}</p>
                          <p className="text-sm text-gray-600">{order.customer.name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-600">₹{order.total}</p>
                          {getStatusBadge(order.status)}
                        </div>
                      </div>
                      <p className="text-sm text-gray-500">
                        {new Date(order.date).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Users */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Users size={24} />
                Registered Users ({users.length})
              </h2>
              {users.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No registered users yet</p>
              ) : (
                <div className="space-y-3">
                  {users.map((user) => (
                    <div key={user.id} className="border border-gray-200 rounded-lg p-4">
                      <p className="font-semibold text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Joined: {new Date(user.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">All Orders</h2>
            {orders.length === 0 ? (
              <p className="text-gray-500 text-center py-12">No orders yet</p>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-gray-900">Order #{order.id.slice(-8)}</h3>
                          {getStatusBadge(order.status)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
                          <div className="flex items-center gap-1">
                            <Calendar size={16} />
                            {new Date(order.date).toLocaleString('en-IN')}
                          </div>
                          <div className="flex items-center gap-1">
                            <CreditCard size={16} />
                            {order.paymentMethod === 'card' ? 'Card' : order.paymentMethod === 'upi' ? 'UPI' : 'COD'}
                            {order.paymentStatus && (
                              <span className={`ml-2 ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                                ({order.paymentStatus})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right mt-2 md:mt-0">
                        <p className="text-2xl font-bold text-green-600">₹{order.total}</p>
                      </div>
                    </div>

                    <div className="border-t pt-4 mb-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Items:</h4>
                      <div className="space-y-2">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-gray-50 rounded-lg p-3">
                            <div>
                              <p className="font-semibold text-gray-900">{item.name}</p>
                              <p className="text-sm text-gray-600">Qty: {item.quantity} × ₹{item.price}</p>
                            </div>
                            <p className="font-semibold text-gray-900">₹{item.price * item.quantity}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t pt-4 mb-4">
                      <div className="flex items-start gap-2 text-gray-600 mb-3">
                        <MapPin size={18} className="mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-gray-900">{order.customer.name}</p>
                          <p className="text-sm">{order.customer.address}</p>
                          <p className="text-sm">{order.customer.city} - {order.customer.pincode}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Phone size={16} />
                          {order.customer.phone}
                        </div>
                        <div className="flex items-center gap-1">
                          <Mail size={16} />
                          {order.customer.email}
                        </div>
                      </div>
                    </div>

                    {/* Status Update */}
                    <div className="border-t pt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Update Status:</label>
                      <div className="flex gap-2 flex-wrap">
                        {['requested', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((status) => (
                          <button
                            key={status}
                            onClick={async () => {
                              await updateOrderStatus(order.id, status)
                              if (status === 'delivered') {
                                await adjustStockIfNeeded(order)
                              }
                            }}
                            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                              order.status === status
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </button>
                        ))}
                        {order.status === 'requested' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'confirmed')}
                            className="px-4 py-2 rounded-lg text-sm font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors"
                          >
                            Accept Request
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Payment */}
                    <div className="border-t pt-4 mt-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <h4 className="font-semibold text-gray-900">Payment</h4>
                          <p className="text-sm text-gray-600">
                            Status:{' '}
                            <span className={order.paymentStatus === 'paid' ? 'text-green-700 font-semibold' : 'text-yellow-700 font-semibold'}>
                              {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                            </span>
                          </p>
                          <p className="text-xs text-gray-500">
                            Revenue counts only after marking as Paid.
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => markOrderPaid(order.id, true)}
                            className="px-4 py-2 rounded-lg text-sm font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors"
                          >
                            Mark Paid
                          </button>
                          <button
                            onClick={() => markOrderPaid(order.id, false)}
                            className="px-4 py-2 rounded-lg text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                          >
                            Mark Unpaid
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Delivery Management */}
                    <div className="border-t pt-4 mt-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Delivery</h4>
                      <div className="grid md:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Delivery Status</label>
                          <select
                            defaultValue={order.delivery?.status || 'pending'}
                            onChange={(e) =>
                              updateOrderDelivery(order.id, {
                                ...(order.delivery || {}),
                                status: e.target.value
                              })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          >
                            <option value="pending">Pending</option>
                            <option value="accepted">Accepted</option>
                            <option value="out_for_delivery">Out for delivery</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">ETA</label>
                          <input
                            type="text"
                            defaultValue={order.delivery?.eta || ''}
                            onBlur={(e) =>
                              updateOrderDelivery(order.id, {
                                ...(order.delivery || {}),
                                eta: e.target.value
                              })
                            }
                            placeholder="e.g., Tomorrow 6 PM"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Notes</label>
                          <textarea
                            defaultValue={order.delivery?.notes || ''}
                            onBlur={(e) =>
                              updateOrderDelivery(order.id, {
                                ...(order.delivery || {}),
                                notes: e.target.value
                              })
                            }
                            rows={2}
                            placeholder="Tracking / delivery notes"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Products Management</h2>
              <button
                onClick={() => {
                  setEditingProduct(null)
                  setProductForm({ name: '', description: '', price: 0, stock: 0, category: '' })
                  setShowProductModal(true)
                }}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Plus size={20} />
                Add Product
              </button>
            </div>

            {products.length === 0 ? (
              <p className="text-gray-500 text-center py-12">No products yet. Add your first product!</p>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div key={product.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="mb-4">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{product.name}</h3>
                      <p className="text-2xl font-bold text-green-600 mb-2">₹{product.price}</p>
                      <p className="text-sm text-gray-600 mb-1">Stock: {product.stock} units</p>
                      {product.category && (
                        <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                          {product.category}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{product.description}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditProduct(product)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                      >
                        <Edit2 size={16} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Product Modal */}
        {showProductModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b flex justify-between items-center">
                <h3 className="text-2xl font-bold text-gray-900">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h3>
                <button
                  onClick={() => {
                    setShowProductModal(false)
                    setEditingProduct(null)
                    setProductForm({ name: '', description: '', price: 0, stock: 0, category: '' })
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Product Name *</label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="ECO SHE Herbal Napkins"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                  <textarea
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Product description..."
                    required
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹) *</label>
                    <input
                      type="number"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Stock *</label>
                    <input
                      type="number"
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      min="0"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <input
                      type="text"
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., Napkins"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4 border-t">
                  <button
                    onClick={handleSaveProduct}
                    disabled={loading}
                    className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                      loading
                        ? 'bg-gray-400 cursor-not-allowed'
                        : saved
                        ? 'bg-green-500'
                        : 'bg-green-600 hover:bg-green-700'
                    } text-white`}
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Saving...</span>
                      </>
                    ) : saved ? (
                      <>
                        <CheckCircle size={20} />
                        <span>Saved!</span>
                      </>
                    ) : (
                      <>
                        <Save size={20} />
                        <span>{editingProduct ? 'Update Product' : 'Add Product'}</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setShowProductModal(false)
                      setEditingProduct(null)
                      setProductForm({ name: '', description: '', price: 0, stock: 0, category: '' })
                    }}
                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
