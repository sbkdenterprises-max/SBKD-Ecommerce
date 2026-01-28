'use client'

import { useEffect, useState } from 'react'
import { database } from '@/lib/firebase'
import { ref, onValue, off } from 'firebase/database'
import { ShoppingCart, CheckCircle, AlertCircle, XCircle, Search } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import ProductCard from '@/components/ProductCard'
import Link from 'next/link'
import Cart from '@/components/Cart'

interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  image: string
  category?: string
}

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

export default function ProductsPage() {
  const { user } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCart, setShowCart] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null)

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

    // Fetch all products from Firebase
    const productsRef = ref(database, 'products')
    
    const unsubscribe = onValue(productsRef, (snapshot) => {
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
      setLoading(false)
    })

    return () => {
      off(productsRef)
    }
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (cart.length === 0) {
      localStorage.removeItem('cart')
      return
    }
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  const removeFromCart = (id: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id))
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id)
      return
    }
    setCart(prevCart => prevCart.map(item => (item.id === id ? { ...item, quantity } : item)))
  }

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const getStockStatus = (stock: number): 'in-stock' | 'low-stock' | 'out-of-stock' => {
    if (stock === 0) return 'out-of-stock'
    if (stock < 10) return 'low-stock'
    return 'in-stock'
  }

  const addToCart = (product: Product) => {
    if (product.stock === 0) return

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id)
      if (existingItem) {
        if (existingItem.quantity < product.stock) {
          return prevCart.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        }
        return prevCart
      }
      return [...prevCart, { id: product.id, name: product.name, price: product.price, quantity: 1 }]
    })

    // Show quick feedback for added item
    setRecentlyAddedId(product.id)
    setTimeout(() => {
      setRecentlyAddedId(current => (current === product.id ? null : current))
    }, 1500)
  }

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex flex-col">
      {/* Global Nav */}
      <header className="bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-lg font-bold text-gray-900">SBKD ENTERPRISES</span>
          </Link>
          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-4 text-sm font-medium text-gray-700">
              <Link href="/" className="hover:text-green-700">
                Home
              </Link>
              <Link href="/products" className="text-green-700">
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
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Our Products</h1>

            {/* Search Bar */}
            <div className="relative max-w-md">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <p className="text-gray-500 text-lg">No products found</p>
              {searchQuery && (
                <p className="text-gray-400 text-sm mt-2">Try a different search term</p>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden border border-green-100 hover:shadow-xl transition-shadow"
                >
                  {/* Product Image */}
                  <div className="bg-gradient-to-br from-green-100 to-green-50 p-8 flex items-center justify-center h-64">
                    <div className="text-center">
                      <div className="text-6xl mb-4">🌿</div>
                      <p className="text-gray-700 font-bold">ECO SHE</p>
                      <p className="text-sm text-gray-500">Herbal Napkins</p>
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="p-6">
                    <div className="mb-4">
                      {getStockStatus(product.stock) === 'in-stock' && (
                        <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm font-semibold w-fit mb-2">
                          <CheckCircle size={16} />
                          <span>In Stock ({product.stock} available)</span>
                        </div>
                      )}
                      {getStockStatus(product.stock) === 'low-stock' && (
                        <div className="flex items-center gap-2 text-orange-600 bg-orange-50 px-3 py-1 rounded-full text-sm font-semibold w-fit mb-2">
                          <AlertCircle size={16} />
                          <span>Low Stock ({product.stock} remaining)</span>
                        </div>
                      )}
                      {getStockStatus(product.stock) === 'out-of-stock' && (
                        <div className="flex items-center gap-2 text-red-600 bg-red-50 px-3 py-1 rounded-full text-sm font-semibold w-fit mb-2">
                          <XCircle size={16} />
                          <span>Out of Stock</span>
                        </div>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-2">{product.name}</h3>

                    <div className="mb-4">
                      <span className="text-3xl font-bold text-green-600">₹{product.price}</span>
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>

                    <button
                      onClick={() => addToCart(product)}
                      disabled={product.stock === 0}
                      className={`w-full py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                        product.stock === 0
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                      }`}
                    >
                      <ShoppingCart size={20} />
                      {product.stock === 0
                        ? 'Out of Stock'
                        : recentlyAddedId === product.id
                        ? 'Added to Cart'
                        : 'Add to Cart'}
                    </button>

                    {recentlyAddedId === product.id && (
                      <p className="mt-2 text-xs text-green-600 text-center">
                        Item added. You can review your cart from the home page.
                      </p>
                    )}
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
