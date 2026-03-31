import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiShieldCheck, HiArrowLeft } from 'react-icons/hi';

export default function AdminAuth() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, adminSignup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      if (isLogin) {
        const data = await login(email, password);
        if (data.type !== 'admin') {
          setError('This account is not an admin account.');
          setLoading(false);
          return;
        }
        navigate('/admin/products');
      } else {
        await adminSignup(name, email, password);
        setSuccess('Admin account created! You can now sign in.');
        setIsLogin(true);
        setName('');
        setPassword('');
      }
    } catch (err) {
      setError(err.response?.data?.msg || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-950 to-purple-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-900/50">
            <HiShieldCheck className="text-white" size={28} />
          </div>
          <h1 className="text-3xl font-bold text-white">Admin Portal</h1>
          <p className="text-indigo-300 mt-2">Manage your store</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur-xl p-8 rounded-2xl border border-white/10">
          {/* Toggle */}
          <div className="flex mb-6 bg-white/5 rounded-xl p-1">
            <button
              type="button"
              onClick={() => { setIsLogin(true); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg cursor-pointer transition-all ${
                isLogin ? 'bg-white text-indigo-600 shadow' : 'text-indigo-300 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setIsLogin(false); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg cursor-pointer transition-all ${
                !isLogin ? 'bg-white text-indigo-600 shadow' : 'text-indigo-300 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="bg-red-500/20 text-red-300 text-sm p-3.5 rounded-xl mb-5 font-medium">{error}</div>
          )}
          {success && (
            <div className="bg-green-500/20 text-green-300 text-sm p-3.5 rounded-xl mb-5 font-medium">{success}</div>
          )}

          {!isLogin && (
            <div className="mb-4">
              <label className="block text-sm font-semibold text-indigo-200 mb-1.5">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:border-transparent outline-none text-sm text-white placeholder-indigo-300/50"
                placeholder="Admin Name"
                required={!isLogin}
              />
            </div>
          )}

          <div className="mb-4">
            <label className="block text-sm font-semibold text-indigo-200 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:border-transparent outline-none text-sm text-white placeholder-indigo-300/50"
              placeholder="admin@example.com"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-indigo-200 mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:border-transparent outline-none text-sm text-white placeholder-indigo-300/50"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-indigo-500/25 transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Please wait...' : isLogin ? 'Sign In as Admin' : 'Create Admin Account'}
          </button>

          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm text-indigo-300 hover:text-white transition-colors"
            >
              <HiArrowLeft size={14} />
              Back to user login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
