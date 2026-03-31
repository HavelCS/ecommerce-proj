import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import toast, { Toaster } from 'react-hot-toast';
import { HiShoppingCart, HiStar, HiArrowLeft, HiLocationMarker } from 'react-icons/hi';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [myRating, setMyRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/api/product/${id}`);
      setProduct(res.data);
      const existingRating = res.data.ratings?.find((r) => r.userId === user?._id);
      if (existingRating) setMyRating(existingRating.rating);
    } catch {} finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await addToCart(product);
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Failed to add');
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    try {
      await addToCart(product);
      navigate('/cart');
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Failed');
    }
  };

  const handleRate = async (rating) => {
    try {
      await api.post('/api/rate-product', { id: product._id, rating });
      setMyRating(rating);
      toast.success('Thanks for rating!');
      fetchProduct();
    } catch {
      toast.error('Failed to submit rating');
    }
  };

  const avgRating = product?.ratings?.length
    ? (product.ratings.reduce((s, r) => s + r.rating, 0) / product.ratings.length).toFixed(1)
    : null;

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

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">Product not found</p>
          <button onClick={() => navigate('/')} className="text-indigo-600 mt-2 hover:underline cursor-pointer">Go back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Toaster position="bottom-right" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-600 mb-6 cursor-pointer transition-colors"
        >
          <HiArrowLeft size={16} /> Back to products
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <div className="bg-white border border-gray-100 rounded-2xl p-8 flex items-center justify-center aspect-square">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-3 mt-4">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 rounded-xl border-2 p-2 flex items-center justify-center cursor-pointer transition-all ${
                      selectedImage === i ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <img src={img} alt="" className="max-h-full max-w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <span className="text-sm font-medium text-indigo-500">{product.category}</span>
            <h1 className="text-3xl font-bold text-gray-900 mt-1">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mt-3">
              {avgRating && (
                <div className="flex items-center gap-1 bg-green-50 px-2.5 py-1 rounded-lg">
                  <HiStar className="text-green-600" size={16} />
                  <span className="text-sm font-bold text-green-700">{avgRating}</span>
                  <span className="text-xs text-green-600 ml-0.5">({product.ratings.length} ratings)</span>
                </div>
              )}
              {product.quantity > 0 ? (
                <span className="text-sm text-green-600 font-medium">In Stock ({product.quantity})</span>
              ) : (
                <span className="text-sm text-red-500 font-medium">Out of Stock</span>
              )}
            </div>

            {/* Price */}
            <div className="mt-6 pb-6 border-b border-gray-200">
              <span className="text-4xl font-bold text-gray-900">${product.price}</span>
              <p className="text-sm text-gray-400 mt-1">Inclusive of all taxes</p>
            </div>

            {/* Description */}
            <div className="mt-6 pb-6 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
            </div>

            {/* Delivery info */}
            <div className="mt-6 pb-6 border-b border-gray-200">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <HiLocationMarker className="text-indigo-500" size={18} />
                <span>Free delivery on orders above $50</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="mt-8 flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={adding || product.quantity === 0}
                className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-indigo-500 text-indigo-600 font-semibold py-3.5 rounded-xl hover:bg-indigo-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <HiShoppingCart size={20} />
                {adding ? 'Adding...' : 'Add to Cart'}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.quantity === 0}
                className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3.5 rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Buy Now
              </button>
            </div>

            {/* Rate this product */}
            <div className="mt-8 bg-gray-50 rounded-xl p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Rate this product</h3>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => handleRate(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                  >
                    <HiStar
                      size={32}
                      className={
                        star <= (hoverRating || myRating)
                          ? 'text-amber-400'
                          : 'text-gray-300'
                      }
                    />
                  </button>
                ))}
                {myRating > 0 && (
                  <span className="text-sm text-gray-500 ml-2">You rated {myRating}/5</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
