import { useState, useEffect } from 'react';
import authService from '../services/authService';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import { Link } from 'react-router-dom';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const data = await authService.getProfile();
        setWishlist(data.wishlist || []);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetch();
  }, []);

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">My Wishlist ❤️</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Items you've saved</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader size="lg" text="Loading wishlist..." />
        </div>
      ) : wishlist.length === 0 ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500">
          <p className="text-4xl mb-3">🤍</p>
          <p className="text-lg font-medium">Your wishlist is empty</p>
          <p className="text-sm mt-1">Browse the marketplace and save items you like!</p>
          <Link to="/dashboard" className="mt-4 inline-block bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm hover:bg-indigo-700 transition">
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {wishlist.map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
