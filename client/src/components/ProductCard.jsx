import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiShoppingCart, HiStar } from 'react-icons/hi';

export default function ProductCard({ product, onAddToCart }) {
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();

  const avgRating = product.ratings?.length
    ? (product.ratings.reduce((s, r) => s + r.rating, 0) / product.ratings.length).toFixed(1)
    : null;

  const handleAdd = async (e) => {
    e.stopPropagation();
    setAdding(true);
    try {
      await onAddToCart(product);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div
      onClick={() => navigate(`/product/${product._id}`)}
      className="group bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-lg hover:shadow-indigo-100/50 hover:border-indigo-100 transition-all duration-300 cursor-pointer"
    >
      <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6 relative overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.name}
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
        {product.quantity < 5 && product.quantity > 0 && (
          <span className="absolute top-3 left-3 bg-amber-100 text-amber-700 text-[10px] font-semibold px-2 py-1 rounded-full">
            Only {product.quantity} left
          </span>
        )}
        {product.quantity === 0 && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
            <span className="text-gray-500 font-semibold">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-indigo-500 font-medium mb-0.5">{product.category}</p>
            <h3 className="font-semibold text-gray-900 text-sm truncate">{product.name}</h3>
          </div>
          {avgRating && (
            <div className="flex items-center gap-0.5 bg-green-50 px-1.5 py-0.5 rounded text-green-700 flex-shrink-0">
              <HiStar size={12} />
              <span className="text-xs font-semibold">{avgRating}</span>
            </div>
          )}
        </div>
        <p className="text-xs text-gray-400 mt-1.5 line-clamp-2 leading-relaxed">{product.description}</p>
        <div className="flex items-center justify-between mt-4">
          <div>
            <span className="text-xl font-bold text-gray-900">${product.price}</span>
          </div>
          <button
            onClick={handleAdd}
            disabled={adding || product.quantity === 0}
            className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:shadow-md hover:shadow-indigo-200 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <HiShoppingCart size={14} />
            {adding ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
