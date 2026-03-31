import { useState, useEffect } from 'react';
import api from '../../api';
import AdminNavbar from '../../components/AdminNavbar';
import toast, { Toaster } from 'react-hot-toast';
import { HiChevronRight, HiClipboardList } from 'react-icons/hi';

const STATUS_LABELS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];
const STATUS_COLORS = [
  'bg-amber-50 text-amber-600 border-amber-200',
  'bg-blue-50 text-blue-600 border-blue-200',
  'bg-purple-50 text-purple-600 border-purple-200',
  'bg-green-50 text-green-600 border-green-200',
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/admin/get-orders');
      setOrders(res.data);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const changeStatus = async (id, currentStatus) => {
    if (currentStatus >= 3) return;
    const newStatus = currentStatus + 1;
    try {
      await api.post('/admin/change-order-status', { id, status: newStatus });
      setOrders(orders.map((o) => (o._id === id ? { ...o, status: newStatus } : o)));
      toast.success(`Order marked as ${STATUS_LABELS[newStatus]}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const filteredOrders = statusFilter === 'All'
    ? orders
    : orders.filter((o) => STATUS_LABELS[o.status] === statusFilter);

  const totalRevenue = orders.reduce((s, o) => s + o.totalPrice, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />
      <Toaster position="bottom-right" />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Orders</h2>
        <p className="text-gray-500 text-sm mb-8">{orders.length} total orders</p>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <p className="text-sm text-gray-400">Revenue</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">${totalRevenue.toFixed(2)}</p>
          </div>
          {STATUS_LABELS.map((label, i) => {
            const count = orders.filter((o) => o.status === i).length;
            return (
              <div key={label} className="bg-white border border-gray-100 rounded-2xl p-5">
                <p className="text-sm text-gray-400">{label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{count}</p>
              </div>
            );
          })}
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {['All', ...STATUS_LABELS].map((label) => (
            <button
              key={label}
              onClick={() => setStatusFilter(label)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                statusFilter === label
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Orders */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-20">
            <HiClipboardList size={48} className="text-gray-200 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No orders found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div key={order._id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-sm transition-shadow">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-gray-50 bg-gray-50/50">
                  <div className="flex items-center gap-6 text-sm">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-gray-400">Order ID</p>
                      <p className="font-mono font-semibold text-gray-700">#{order._id.slice(-8).toUpperCase()}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-gray-400">Date</p>
                      <p className="font-medium text-gray-700">
                        {new Date(order.orderedAt).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-gray-400">Total</p>
                      <p className="font-bold text-gray-900">${order.totalPrice.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${STATUS_COLORS[order.status]}`}>
                      {STATUS_LABELS[order.status]}
                    </span>
                    {order.status < 3 && (
                      <button
                        onClick={() => changeStatus(order._id, order.status)}
                        className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                      >
                        {STATUS_LABELS[order.status + 1]} <HiChevronRight size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Body */}
                <div className="p-6">
                  {/* Progress */}
                  <div className="flex items-center gap-1 mb-5">
                    {STATUS_LABELS.map((label, i) => (
                      <div key={i} className="flex-1">
                        <div className={`h-1.5 rounded-full ${
                          i <= order.status
                            ? i === order.status
                              ? 'bg-gradient-to-r from-indigo-500 to-purple-500'
                              : 'bg-indigo-500'
                            : 'bg-gray-100'
                        }`} />
                      </div>
                    ))}
                  </div>

                  {/* Items */}
                  <div className="flex flex-wrap gap-3">
                    {order.products.map((item, i) => (
                      <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-2.5">
                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                          <img src={item.product.images[0]} alt="" className="max-h-8 max-w-8 object-contain" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 max-w-[150px] truncate">{item.product.name}</p>
                          <p className="text-xs text-gray-400">x{item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs text-gray-400 mt-4">
                    <span className="font-medium">Deliver to:</span> {order.address}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
