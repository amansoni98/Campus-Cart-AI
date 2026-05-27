import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import productService from '../services/productService';
import authService from '../services/authService';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import formatPrice from '../utils/formatPrice';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();
  const [myProducts, setMyProducts] = useState([]);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('listings');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [products, profile] = await Promise.all([
          productService.getMyProducts(),
          authService.getProfile()
        ]);
        setMyProducts(products);
        setProfileData(profile);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const totalValue = myProducts.reduce((sum, p) => sum + p.price, 0);
  const activeListing = myProducts.filter(p => !p.isSold).length;

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      {/* profile card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-2xl font-bold">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{user?.name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
            {user?.college && (
              <p className="text-sm text-indigo-500 dark:text-indigo-400 mt-0.5">🎓 {user.college}</p>
            )}
            {user?.phone && (
              <p className="text-sm text-green-500 dark:text-green-400 mt-0.5">
                📱 +91 {user.phone}
              </p>
            )}
            {!user?.phone && (
              <p className="text-xs text-yellow-500 dark:text-yellow-400 mt-1">
                ⚠️ No WhatsApp number — buyers can't contact you directly
              </p>
            )}
          </div>
          <Link
            to="/add-product"
            className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-xl hover:bg-indigo-700 transition"
          >
            + Sell Item
          </Link>
        </div>

        {/* stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
          <div className="text-center">
            <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{myProducts.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Total Listings</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-green-500">{activeListing}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Active</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-amber-500">{formatPrice(totalValue)}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Total Value</p>
          </div>
        </div>
      </div>

      {/* tabs */}
      <div className="flex gap-2 mb-5">
        <button
          onClick={() => setActiveTab('listings')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
            activeTab === 'listings'
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
          }`}
        >
          My Listings ({myProducts.length})
        </button>
        <button
          onClick={() => setActiveTab('sold')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
            activeTab === 'sold'
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
          }`}
        >
          Sold ({myProducts.filter(p => p.isSold).length})
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader size="md" text="Loading..." />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {(activeTab === 'listings'
            ? myProducts.filter(p => !p.isSold)
            : myProducts.filter(p => p.isSold)
          ).map(product => (
            <ProductCard key={product._id} product={product} showWishlistBtn={false} />
          ))}

          {((activeTab === 'listings' && myProducts.filter(p => !p.isSold).length === 0) ||
            (activeTab === 'sold' && myProducts.filter(p => p.isSold).length === 0)) && (
            <div className="col-span-full text-center py-12 text-gray-400 dark:text-gray-500">
              <p className="text-3xl mb-2">📦</p>
              <p>No {activeTab === 'sold' ? 'sold' : 'active'} listings yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Profile;
