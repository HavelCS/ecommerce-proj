import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import AdminNavbar from '../../components/AdminNavbar';
import toast, { Toaster } from 'react-hot-toast';
import { HiTrash, HiPlusCircle, HiStar } from 'react-icons/hi';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/admin/get-products');
      setProducts(res.data);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await api.post('/admin/delete-product', { id });
      setProducts(products.filter((p) => p._id !== id));
      toast.success('Product deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const filteredProducts = filter === 'All' ? products : products.filter((p) => p.category === filter);
  const categories = ['All', ...new Set(products.map((p) => p.category))];

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />
      <Toaster position="bottom-right" />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Products</h2>
            <p className="text-gray-500 text-sm mt-1">{products.length} total products</p>
          </div>
          <Link
            to="/admin/add-product"
            className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all"
          >
            <HiPlusCircle size={18} /> Add Product
          </Link>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <p className="text-sm text-gray-400">Total Products</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{products.length}</p>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <p className="text-sm text-gray-400">Categories</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{new Set(products.map((p) => p.category)).size}</p>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <p className="text-sm text-gray-400">Total Stock</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{products.reduce((s, p) => s + p.quantity, 0)}</p>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5">
            <p className="text-sm text-gray-400">Low Stock</p>
            <p className="text-2xl font-bold text-amber-500 mt-1">{products.filter((p) => p.quantity < 5).length}</p>
          </div>
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                filter === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 text-gray-400">No products found</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const avgRating = product.ratings?.length
                ? (product.ratings.reduce((s, r) => s + r.rating, 0) / product.ratings.length).toFixed(1)
                : null;

              return (
                <div key={product._id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-md transition-shadow group">
                  <div className="aspect-[4/3] bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6 relative">
                    <img src={product.images[0]} alt="" className="max-h-full max-w-full object-contain" />
                    <button
                      onClick={() => deleteProduct(product._id, product.name)}
                      className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all cursor-pointer shadow-sm"
                    >
                      <HiTrash size={16} />
                    </button>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-500">{product.category}</span>
                      {avgRating && (
                        <div className="flex items-center gap-0.5 text-green-600">
                          <HiStar size={12} />
                          <span className="text-xs font-semibold">{avgRating}</span>
                        </div>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm truncate">{product.name}</h3>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-lg font-bold text-gray-900">${product.price}</span>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        product.quantity === 0 ? 'bg-red-50 text-red-500' :
                        product.quantity < 5 ? 'bg-amber-50 text-amber-600' :
                        'bg-green-50 text-green-600'
                      }`}>
                        {product.quantity === 0 ? 'Out of stock' : `${product.quantity} in stock`}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
