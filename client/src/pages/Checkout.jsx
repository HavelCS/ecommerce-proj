import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import Navbar from '../components/Navbar';
import toast, { Toaster } from 'react-hot-toast';
import { HiLockClosed, HiCheck } from 'react-icons/hi';

export default function Checkout() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const cart = user?.cart || [];

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: '',
    address: user?.address || '',
    city: '',
    state: '',
    pincode: '',
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1 = address, 2 = review

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal > 50 ? 0 : 4.99;
  const total = subtotal + shipping;

  const updateField = (field, value) => setForm({ ...form, [field]: value });

  const fullAddress = `${form.address}, ${form.city}, ${form.state} - ${form.pincode}`;

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      await api.post('/api/save-user-address', { address: fullAddress });
      await api.post('/api/order', {
        cart,
        totalPrice: total,
        address: fullAddress,
      });
      await refreshUser();
      toast.success('Order placed successfully!');
      setTimeout(() => navigate('/orders'), 1000);
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Toaster position="bottom-right" />

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Progress steps */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {['Delivery Info', 'Review & Pay'].map((label, i) => (
            <div key={label} className="flex items-center gap-3">
              {i > 0 && <div className={`w-16 h-0.5 ${step > i ? 'bg-indigo-500' : 'bg-gray-200'}`} />}
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step > i + 1 ? 'bg-green-500 text-white' :
                  step === i + 1 ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white' :
                  'bg-gray-200 text-gray-500'
                }`}>
                  {step > i + 1 ? <HiCheck size={16} /> : i + 1}
                </div>
                <span className={`text-sm font-medium ${step === i + 1 ? 'text-gray-900' : 'text-gray-400'}`}>
                  {label}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2">
            {step === 1 && (
              <div className="bg-white border border-gray-100 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Delivery Information</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                      placeholder="+1 (555) 000-0000"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Street Address</label>
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => updateField('address', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                      placeholder="123 Main Street, Apt 4B"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">City</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                      placeholder="New York"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">State</label>
                      <input
                        type="text"
                        value={form.state}
                        onChange={(e) => updateField('state', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                        placeholder="NY"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">PIN Code</label>
                      <input
                        type="text"
                        value={form.pincode}
                        onChange={(e) => updateField('pincode', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                        placeholder="10001"
                        required
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!form.fullName || !form.phone || !form.address || !form.city || !form.state || !form.pincode) {
                      toast.error('Please fill in all fields');
                      return;
                    }
                    setStep(2);
                  }}
                  className="w-full mt-6 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3.5 rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all cursor-pointer"
                >
                  Continue to Review
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                {/* Delivery address card */}
                <div className="bg-white border border-gray-100 rounded-2xl p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1">Delivering to</h3>
                      <p className="text-sm font-medium text-gray-700">{form.fullName}</p>
                      <p className="text-sm text-gray-500">{fullAddress}</p>
                      <p className="text-sm text-gray-500">{form.phone}</p>
                    </div>
                    <button onClick={() => setStep(1)} className="text-sm text-indigo-600 hover:underline cursor-pointer">
                      Change
                    </button>
                  </div>
                </div>

                {/* Items */}
                <div className="bg-white border border-gray-100 rounded-2xl p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Order Items ({cart.reduce((s, i) => s + i.quantity, 0)})</h3>
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div key={item.product._id} className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gray-50 rounded-xl flex items-center justify-center flex-shrink-0">
                          <img src={item.product.images[0]} alt="" className="max-h-12 max-w-12 object-contain" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{item.product.name}</p>
                          <p className="text-xs text-gray-400">Qty: {item.quantity} x ${item.product.price}</p>
                        </div>
                        <p className="font-semibold text-gray-900">${(item.product.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-4 rounded-xl hover:shadow-lg hover:shadow-green-200 transition-all disabled:opacity-50 cursor-pointer text-lg"
                >
                  <HiLockClosed size={18} />
                  {loading ? 'Placing Order...' : `Place Order - $${total.toFixed(2)}`}
                </button>
              </div>
            )}
          </div>

          {/* Price summary sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-100 rounded-2xl p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 text-lg mb-5">Price Details</h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Price ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Delivery Charges</span>
                  <span className={`font-medium ${shipping === 0 ? 'text-green-600' : ''}`}>
                    {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
              </div>

              <div className="border-t border-dashed border-gray-200 my-5" />

              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>Total Amount</span>
                <span>${total.toFixed(2)}</span>
              </div>

              {shipping === 0 && (
                <div className="mt-4 bg-green-50 text-green-700 text-xs font-medium p-3 rounded-xl text-center">
                  You're saving $4.99 on delivery!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
