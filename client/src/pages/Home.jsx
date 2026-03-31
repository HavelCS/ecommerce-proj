import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import toast, { Toaster } from 'react-hot-toast';
import { HiSparkles, HiArrowRight } from 'react-icons/hi';

const CATEGORIES = [
  { name: 'All', emoji: '🛍️' },
  { name: 'Mobiles', emoji: '📱' },
  { name: 'Essentials', emoji: '🧴' },
  { name: 'Appliances', emoji: '🏠' },
  { name: 'Books', emoji: '📚' },
  { name: 'Fashion', emoji: '👕' },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [dealOfDay, setDealOfDay] = useState(null);
  const { addToCart } = useAuth();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search');

  useEffect(() => {
    if (searchQuery) {
      searchProducts(searchQuery);
    } else {
      fetchProducts();
    }
  }, [category, searchQuery]);

  useEffect(() => {
    fetchDealOfDay();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      if (category === 'All') {
        const allProducts = [];
        for (const cat of ['Mobiles', 'Essentials', 'Appliances', 'Books', 'Fashion']) {
          const res = await api.get(`/api/products?category=${cat}`);
          allProducts.push(...res.data);
        }
        setProducts(allProducts);
      } else {
        const res = await api.get(`/api/products?category=${category}`);
        setProducts(res.data);
      }
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const searchProducts = async (query) => {
    setLoading(true);
    try {
      const res = await api.get(`/api/products/search/${query}`);
      setProducts(res.data);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDealOfDay = async () => {
    try {
      const res = await api.get('/api/deal-of-day');
      setDealOfDay(res.data);
    } catch {}
  };

  const handleAddToCart = async (product) => {
    try {
      await addToCart(product);
      toast.success(`${product.name} added to cart!`);
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Failed to add to cart');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Toaster position="bottom-right" />

      {/* Hero Banner */}
      {!searchQuery && category === 'All' && (
        <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjA1Ij48cGF0aCBkPSJNMzYgMzRoLTJ2LTRoMnYtMmgtNHY2aDR2LTJoLTJ6bTAtOGgydi0yaDJ2LTJoLTR2NGgtMnYyaDJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 mb-4">
                <HiSparkles className="text-yellow-300" size={20} />
                <span className="text-indigo-100 text-sm font-medium">New arrivals every week</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
                Shop Smarter,<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-pink-200">
                  Live Better
                </span>
              </h1>
              <p className="text-indigo-100 mt-4 text-lg max-w-lg leading-relaxed">
                Discover amazing products at unbeatable prices. From electronics to fashion, we've got everything you need.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Deal of the Day */}
      {dealOfDay && !searchQuery && category === 'All' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10 mb-8">
          <div className="bg-white rounded-2xl shadow-lg shadow-indigo-100/50 border border-gray-100 p-6 flex flex-col md:flex-row items-center gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl flex items-center justify-center flex-shrink-0">
              <img src={dealOfDay.images?.[0]} alt="" className="max-h-16 max-w-16 object-contain" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                  Deal of the Day
                </span>
              </div>
              <h3 className="font-bold text-gray-900 text-lg mt-2">{dealOfDay.name}</h3>
              <p className="text-gray-500 text-sm mt-1">{dealOfDay.description}</p>
            </div>
            <div className="text-center md:text-right">
              <p className="text-3xl font-bold text-gray-900">${dealOfDay.price}</p>
              <button
                onClick={() => handleAddToCart(dealOfDay)}
                className="mt-2 flex items-center gap-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:shadow-md transition-all cursor-pointer"
              >
                Grab Deal <HiArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search results header */}
        {searchQuery && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Search results for "<span className="text-indigo-600">{searchQuery}</span>"
            </h2>
            <p className="text-sm text-gray-400 mt-1">{products.length} products found</p>
          </div>
        )}

        {/* Categories */}
        {!searchQuery && (
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                onClick={() => setCategory(cat.name)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  category === cat.name
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-200'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-200 hover:bg-indigo-50'
                }`}
              >
                <span>{cat.emoji}</span>
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-gray-500 text-lg font-medium">No products found</p>
            <p className="text-gray-400 text-sm mt-1">Try a different search or category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} onAddToCart={handleAddToCart} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
