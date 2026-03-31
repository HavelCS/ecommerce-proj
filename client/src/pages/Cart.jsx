import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import toast, { Toaster } from 'react-hot-toast';
import { HiPlus, HiMinus, HiTrash, HiArrowRight, HiShoppingCart } from 'react-icons/hi';

export default function Cart() {
  const { user, addToCart, removeFromCart } = useAuth();
  const navigate = useNavigate();
  const [loadingId, setLoadingId] = useState(null);

  const cart = user?.cart || [];
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal > 50 ? 0 : 4.99;
  const total = subtotal + shipping;

  const handleAdd = async (product) => {
    setLoadingId(product._id + '-add');
    try {
      await addToCart(product);
    } catch {
      toast.error('Failed to update cart');
    } finally {
      setLoadingId(null);
    }
  };

  const handleRemove = async (productId) => {
    setLoadingId(productId + '-remove');
    try {
      await removeFromCart(productId);
    } catch {
      toast.error('Failed to update cart');
    } finally {
      setLoadingId(null);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <HiShoppingCart size={40} className="text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Looks like you haven't added anything to your cart yet.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-8 py-3 rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all"
          >
            Start Shopping <HiArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Toaster position="bottom-right" />

      <div className="max-w-6xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Shopping Cart</h2>
        <p className="text-gray-500 text-sm mb-8">{cart.length} item{cart.length > 1 ? 's' : ''} in your cart</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div key={item.product._id} className="bg-white border border-gray-100 rounded-2xl p-5 flex gap-5 hover:shadow-sm transition-shadow">
                <div
                  className="w-24 h-24 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl flex items-center justify-center flex-shrink-0 cursor-pointer"
                  onClick={() => navigate(`/product/${item.product._id}`)}
                >
                  <img src={item.product.images[0]} alt={item.product.name} className="max-h-16 max-w-16 object-contain" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs text-indigo-500 font-medium">{item.product.category}</p>
                      <h3
                        className="font-semibold text-gray-900 truncate cursor-pointer hover:text-indigo-600 transition-colors"
                        onClick={() => navigate(`/product/${item.product._id}`)}
                      >
                        {item.product.name}
                      </h3>
                    </div>
                    <p className="text-lg font-bold text-gray-900 ml-4">${(item.product.price * item.quantity).toFixed(2)}</p>
                  </div>
                  <p className="text-sm text-gray-400 mt-0.5">${item.product.price} each</p>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                      <button
                        onClick={() => handleRemove(item.product._id)}
                        disabled={loadingId === item.product._id + '-remove'}
                        className="p-2.5 hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {item.quantity === 1 ? <HiTrash size={16} className="text-red-400" /> : <HiMinus size={16} className="text-gray-500" />}
                      </button>
                      <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => handleAdd(item.product)}
                        disabled={loadingId === item.product._id + '-add'}
                        className="p-2.5 hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <HiPlus size={16} className="text-gray-500" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-100 rounded-2xl p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 text-lg mb-5">Order Summary</h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span className="font-medium text-gray-900">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Shipping</span>
                  <span className={`font-medium ${shipping === 0 ? 'text-green-600' : 'text-gray-900'}`}>
                    {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-indigo-500">Add ${(50 - subtotal).toFixed(2)} more for free shipping</p>
                )}
              </div>

              <div className="border-t border-gray-100 my-5" />

              <div className="flex justify-between text-lg font-bold text-gray-900 mb-6">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3.5 rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all cursor-pointer"
              >
                Proceed to Checkout <HiArrowRight size={16} />
              </button>

              <Link to="/" className="block text-center text-sm text-indigo-600 hover:underline mt-4">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
