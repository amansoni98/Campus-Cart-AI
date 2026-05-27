import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import productService from '../services/productService';
import formatPrice from '../utils/formatPrice';
import { useState } from 'react';

const conditionColors = {
  'Like New': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'Good': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'Fair': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  'Poor': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
};

const categoryEmoji = {
  'Books': '📚',
  'Electronics': '💻',
  'Hostel Items': '🏠',
  'Notes': '📝',
  'Furniture': '🪑',
  'Gaming Accessories': '🎮',
  'Other': '📦'
};

const ProductCard = ({ product, showWishlistBtn = true }) => {
  const { user, updateWishlist } = useAuth();
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const isWishlisted = user?.wishlist?.includes(product._id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) return alert('Please login to save to wishlist');
    setWishlistLoading(true);
    try {
      const res = await productService.toggleWishlist(product._id);
      updateWishlist(res.wishlist);
    } catch (err) {
      console.error(err);
    }
    setWishlistLoading(false);
  };

  const imageUrl = product.images && product.images.length > 0
    ? product.images[0]
    : 'https://via.placeholder.com/300x200?text=No+Image';

  return (
    <Link to={`/product/${product._id}`} className="block">
      <div className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 hover:shadow-lg hover:shadow-indigo-100/50 dark:hover:shadow-indigo-900/20 transition-all duration-200 hover:-translate-y-0.5">
        {/* image */}
        <div className="relative overflow-hidden h-44 bg-gray-100 dark:bg-gray-700">
          <img
            src={imageUrl}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => { e.target.src = 'https://via.placeholder.com/300x200?text=No+Image'; }}
          />

          {/* category badge */}
          <span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-lg backdrop-blur-sm">
            {categoryEmoji[product.category]} {product.category}
          </span>

          {/* wishlist btn */}
          {showWishlistBtn && (
            <button
              onClick={handleWishlist}
              disabled={wishlistLoading}
              className="absolute top-2 right-2 bg-white dark:bg-gray-800 rounded-full p-1.5 shadow text-lg hover:scale-110 transition-transform"
            >
              {isWishlisted ? '❤️' : '🤍'}
            </button>
          )}

          {product.isSold && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="bg-red-500 text-white px-3 py-1 rounded-lg font-semibold text-sm">SOLD</span>
            </div>
          )}
        </div>

        {/* content */}
        <div className="p-3.5">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm line-clamp-2 mb-1.5">
            {product.title}
          </h3>

          {product.aiCaption && (
            <p className="text-xs text-indigo-500 dark:text-indigo-400 mb-1.5 line-clamp-1 italic">
              🤖 {product.aiCaption}
            </p>
          )}

          <div className="flex items-center justify-between mt-2">
            <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
              {formatPrice(product.price)}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${conditionColors[product.condition] || 'bg-gray-100 text-gray-600'}`}>
              {product.condition}
            </span>
          </div>

          {product.predictedPrice > 0 && product.predictedPrice !== product.price && (
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              💡 Fair price: {formatPrice(product.predictedPrice)}
            </p>
          )}

          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            by {product.seller?.name || 'Unknown'}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
