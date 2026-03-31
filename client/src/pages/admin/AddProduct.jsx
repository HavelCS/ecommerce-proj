import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import AdminNavbar from '../../components/AdminNavbar';
import toast, { Toaster } from 'react-hot-toast';
import { HiPhotograph, HiPlus, HiX } from 'react-icons/hi';

const CATEGORIES = ['Mobiles', 'Essentials', 'Appliances', 'Books', 'Fashion'];

export default function AddProduct() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    category: CATEGORIES[0],
    images: [''],
  });
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => setForm({ ...form, [field]: value });
  const updateImage = (index, value) => {
    const newImages = [...form.images];
    newImages[index] = value;
    setForm({ ...form, images: newImages });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const images = form.images.filter((img) => img.trim());
    if (images.length === 0) {
      toast.error('Add at least one image URL');
      return;
    }
    setLoading(true);
    try {
      await api.post('/admin/add-product', {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        quantity: Number(form.quantity),
        category: form.category,
        images,
      });
      toast.success('Product added!');
      setTimeout(() => navigate('/admin/products'), 800);
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  // Preview the first valid image
  const previewImage = form.images.find((img) => img.trim());

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />
      <Toaster position="bottom-right" />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Add New Product</h2>
        <p className="text-gray-500 text-sm mb-8">Fill in the details below to add a new product to the store.</p>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main form */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white border border-gray-100 rounded-2xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Basic Information</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Product Name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                      placeholder="e.g., iPhone 15 Pro Max"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                    <textarea
                      value={form.description}
                      onChange={(e) => updateField('description', e.target.value)}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm resize-none"
                      placeholder="Describe the product features, specs, etc."
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Pricing & Inventory</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Price ($)</label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) => updateField('price', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Quantity</label>
                    <input
                      type="number"
                      value={form.quantity}
                      onChange={(e) => updateField('quantity', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                      min="0"
                      placeholder="0"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => updateField('category', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm bg-white"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  <HiPhotograph className="inline mr-1.5 -mt-0.5" size={18} />
                  Product Images
                </h3>
                <div className="space-y-3">
                  {form.images.map((img, i) => (
                    <div key={i} className="flex gap-2">
                      <input
                        type="url"
                        value={img}
                        onChange={(e) => updateImage(i, e.target.value)}
                        className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
                        placeholder="https://example.com/image.jpg"
                      />
                      {form.images.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, images: form.images.filter((_, j) => j !== i) })}
                          className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl cursor-pointer transition-colors"
                        >
                          <HiX size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, images: [...form.images, ''] })}
                    className="flex items-center gap-1.5 text-sm text-indigo-600 font-medium hover:text-indigo-700 cursor-pointer mt-2"
                  >
                    <HiPlus size={16} /> Add another image
                  </button>
                </div>
              </div>
            </div>

            {/* Sidebar preview */}
            <div className="lg:col-span-1">
              <div className="bg-white border border-gray-100 rounded-2xl p-6 sticky top-24">
                <h3 className="font-semibold text-gray-900 mb-4">Preview</h3>
                <div className="aspect-square bg-gray-50 rounded-xl flex items-center justify-center mb-4 overflow-hidden">
                  {previewImage ? (
                    <img src={previewImage} alt="Preview" className="max-h-full max-w-full object-contain p-4" />
                  ) : (
                    <div className="text-center text-gray-300">
                      <HiPhotograph size={40} className="mx-auto mb-2" />
                      <p className="text-xs">Add an image URL to preview</p>
                    </div>
                  )}
                </div>
                <p className="font-semibold text-gray-900 text-sm truncate">{form.name || 'Product Name'}</p>
                <p className="text-xs text-gray-400 mt-1 line-clamp-2">{form.description || 'Product description...'}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-lg font-bold text-gray-900">${form.price || '0.00'}</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{form.category}</span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-6 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3 rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Adding Product...' : 'Add Product'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
