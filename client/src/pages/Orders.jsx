import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import Navbar from '../components/Navbar';
import { HiShoppingBag, HiArrowRight } from 'react-icons/hi';

const STATUS_LABELS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];
const STATUS_COLORS = [
  'bg-amber-50 text-amber-600',
  'bg-blue-50 text-blue-600',
  'bg-purple-50 text-purple-600',
  'bg-green-50 text-green-600',
];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/api/orders/me');
      setOrders(res.data);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">My Orders</h2>
        <p className="text-gray-500 text-sm mb-8">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>

        {orders.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <HiShoppingBag size={40} className="text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h3>
            <p className="text-gray-500 mb-6">When you place orders, they'll appear here.</p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-8 py-3 rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all"
            >
              Start Shopping <HiArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order._id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-sm transition-shadow">
                {/* Order header */}
                <div className="bg-gray-50 px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100">
                  <div className="flex gap-6 text-sm">
                    <div>
                      <p className="text-gray-400 text-xs">Order placed</p>
                      <p className="font-medium text-gray-700">
                        {new Date(order.orderedAt).toLocaleDateString('en-US', {
                          year: 'numeric', month: 'short', day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs">Total</p>
                      <p className="font-bold text-gray-900">${order.totalPrice.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs">Ship to</p>
                      <p className="font-medium text-gray-700 max-w-[200px] truncate">{order.address}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-xs">Order #{order._id.slice(-8).toUpperCase()}</p>
                  </div>
                </div>

                <div className="p-6">
                  {/* Status */}
                  <div className="flex items-center gap-3 mb-5">
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${STATUS_COLORS[order.status]}`}>
                      {STATUS_LABELS[order.status]}
                    </span>
                    {order.status === 3 && (
                      <span className="text-sm text-green-600 font-medium">Delivered successfully!</span>
                    )}
                  </div>

                  {/* Progress */}
                  <div className="flex items-center gap-1 mb-6">
                    {STATUS_LABELS.map((label, i) => (
                      <div key={i} className="flex-1">
                        <div className={`h-2 rounded-full ${
                          i <= order.status
                            ? i === order.status
                              ? 'bg-gradient-to-r from-indigo-500 to-purple-500'
                              : 'bg-indigo-500'
                            : 'bg-gray-100'
                        }`} />
                        <p className={`text-[10px] mt-1.5 ${i <= order.status ? 'text-indigo-600 font-medium' : 'text-gray-400'}`}>
                          {label}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Products */}
                  <div className="space-y-3">
                    {order.products.map((item, i) => (
                      <Link
                        key={i}
                        to={`/product/${item.product._id}`}
                        className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center flex-shrink-0 border border-gray-100">
                          <img src={item.product.images[0]} alt="" className="max-h-10 max-w-10 object-contain" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{item.product.name}</p>
                          <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold text-gray-900">${(item.product.price * item.quantity).toFixed(2)}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
