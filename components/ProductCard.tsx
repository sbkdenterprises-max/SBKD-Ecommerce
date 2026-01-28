'use client'

import { ShoppingCart, CheckCircle, AlertCircle, XCircle } from 'lucide-react'

interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  image: string
}

interface ProductCardProps {
  product: Product
  stockStatus: 'in-stock' | 'low-stock' | 'out-of-stock'
  onAddToCart: () => void
}

export default function ProductCard({ product, stockStatus, onAddToCart }: ProductCardProps) {
  const getStockBadge = () => {
    switch (stockStatus) {
      case 'in-stock':
        return (
          <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-full">
            <CheckCircle size={18} />
            <span className="font-semibold">In Stock ({product.stock} available)</span>
          </div>
        )
      case 'low-stock':
        return (
          <div className="flex items-center gap-2 text-orange-600 bg-orange-50 px-4 py-2 rounded-full">
            <AlertCircle size={18} />
            <span className="font-semibold">Low Stock ({product.stock} remaining)</span>
          </div>
        )
      case 'out-of-stock':
        return (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-full">
            <XCircle size={18} />
            <span className="font-semibold">Out of Stock</span>
          </div>
        )
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-2xl overflow-hidden max-w-5xl mx-auto border border-green-100 hover:shadow-3xl transition-shadow duration-300">
      <div className="md:flex">
        {/* Product Image */}
        <div className="md:w-1/2 bg-gradient-to-br from-green-100 via-green-50 to-white p-10 flex items-center justify-center">
          <div className="w-full h-64 md:h-96 bg-gradient-to-br from-white to-green-50 rounded-2xl shadow-lg flex items-center justify-center border border-green-100">
            <div className="text-center transform hover:scale-105 transition-transform duration-300">
              <div className="text-8xl mb-4 animate-pulse">🌿</div>
              <p className="text-gray-700 font-bold text-xl">ECO SHE</p>
              <p className="text-sm text-gray-500 font-semibold">Herbal Napkins</p>
            </div>
          </div>
        </div>

        {/* Product Details */}
        <div className="md:w-1/2 p-8 md:p-10">
          <div className="mb-6">
            {getStockBadge()}
          </div>

          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">{product.name}</h2>
          
          <div className="mb-8">
            <span className="text-5xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">₹{product.price}</span>
            <span className="text-gray-500 ml-3 text-lg">per pack</span>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-lg mb-2">Description</h3>
            <p className="text-gray-700 leading-relaxed">{product.description}</p>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-lg mb-2">Key Benefits</h3>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Chemical-free and eco-friendly</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Reduces rashes, allergies, and infections</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Natural antibacterial protection</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Soothing relief from menstrual cramps</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Better odor control and breathable absorption</span>
              </li>
            </ul>
          </div>

          <button
            onClick={onAddToCart}
            disabled={product.stock === 0}
            className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 ${
              product.stock === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-lg hover:shadow-2xl transform hover:-translate-y-1 active:scale-95'
            }`}
          >
            <ShoppingCart size={22} />
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>

          {product.stock > 0 && product.stock < 10 && (
            <p className="text-orange-600 text-sm mt-2 text-center">
              ⚠️ Only {product.stock} left in stock!
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
