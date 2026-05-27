import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import productService from '../services/productService';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import formatPrice from '../utils/formatPrice';
import { useAuth } from '../context/AuthContext';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateWishlist } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [markSoldLoading, setMarkSoldLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await productService.getProductById(id);
        setData(res);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetch();
  }, [id]);

  if (loading) return (
    <div className="flex justify-center items-center min-h-[60vh]">
      <Loader size="lg" text="Loading product..." />
    </div>
  );

  if (!data) return (
    <div className="text-center py-20 text-gray-400">
      <p className="text-4xl">😕</p>
      <p className="mt-2">Product not found</p>
      <Link to="/dashboard" className="text-indigo-500 text-sm mt-2 inline-block">← Back to Marketplace</Link>
    </div>
  );

  const { product, related } = data;
  const isOwner = user && user._id === product.seller?._id;
  const isWishlisted = user?.wishlist?.includes(product._id);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    setDeleting(true);
    try {
      await productService.deleteProduct(product._id);
      navigate('/dashboard');
    } catch (err) {
      alert('Failed to delete');
    }
    setDeleting(false);
  };

  const handleWishlist = async () => {
    if (!user) return alert('Please login');
    setWishlistLoading(true);
    try {
      const res = await productService.toggleWishlist(product._id);
      updateWishlist(res.wishlist);
    } catch (err) {
      console.error(err);
    }
    setWishlistLoading(false);
  };

  const handleMarkSold = async () => {
    setMarkSoldLoading(true);
    try {
      const fd = new FormData();
      fd.append('isSold', !product.isSold);
      await productService.updateProduct(product._id, fd);
      setData(prev => ({ ...prev, product: { ...prev.product, isSold: !prev.product.isSold } }));
    } catch (err) {
      console.error(err);
    }
    setMarkSoldLoading(false);
  };

  const images = product.images?.length > 0
    ? product.images
    : ['https://via.placeholder.com/600x400?text=No+Image'];

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      <Link to="/dashboard" className="text-sm text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 mb-4 inline-block">
        ← Back to Marketplace
      </Link>

      <div className="grid md:grid-cols-2 gap-8 mt-2">
        {/* images */}
        <div>
          <div className="rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 h-64 md:h-80">
            <img
              src={images[activeImg]}
              alt={product.title}
              className="w-full h-full object-cover"
              onError={e => { e.target.src = 'https://via.placeholder.com/600x400?text=No+Image'; }}
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 mt-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition ${
                    activeImg === i ? 'border-indigo-500' : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* details */}
        <div>
          {product.isSold && (
            <span className="inline-block bg-red-500 text-white text-xs px-2 py-1 rounded-lg mb-2">SOLD</span>
          )}

          <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            {product.title}
          </h1>

          {product.aiCaption && (
            <p className="text-sm text-indigo-500 dark:text-indigo-400 italic mb-3">
              🤖 AI: {product.aiCaption}
            </p>
          )}

          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
              {formatPrice(product.price)}
            </span>
            {product.predictedPrice > 0 && product.predictedPrice !== product.price && (
              <span className="text-sm text-gray-400 dark:text-gray-500">
                💡 Fair: {formatPrice(product.predictedPrice)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <span className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs px-3 py-1 rounded-full font-medium">
              {product.category}
            </span>
            <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs px-3 py-1 rounded-full font-medium">
              {product.condition}
            </span>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Description</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{product.description}</p>
          </div>

          {/* seller info + contact */}
          <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-4 mb-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Seller Info</h3>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-base shrink-0">
                {product.seller?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">{product.seller?.name}</p>
                {product.seller?.college && (
                  <p className="text-xs text-indigo-400 truncate">🎓 {product.seller.college}</p>
                )}
                <p className="text-xs text-gray-400 truncate">{product.seller?.email}</p>
              </div>
            </div>

            {/* WhatsApp button */}
            {product.seller?.phone ? (
              <a
                href={`https://wa.me/91${product.seller.phone}?text=${encodeURIComponent(
                  `Hi ${product.seller.name}! I saw your listing on CampusCart AI.\n\n📦 *Product:* ${product.title}\n💰 *Price:* ₹${product.price}\n\nIs it still available?`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl text-sm font-semibold transition"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Chat on WhatsApp
              </a>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2 w-full py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 rounded-xl text-sm cursor-not-allowed">
                  📵 WhatsApp not available
                </div>
                <a
                  href={`mailto:${product.seller?.email}?subject=Interested in: ${product.title}&body=Hi ${product.seller?.name},%0A%0AI saw your listing on CampusCart AI.%0A%0AProduct: ${product.title}%0APrice: ₹${product.price}%0A%0AIs it still available?`}
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 rounded-xl text-sm font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition"
                >
                  📧 Contact via Email
                </a>
              </div>
            )}
          </div>

          {/* actions */}
          {isOwner ? (
            <div className="flex gap-3">
              <button
                onClick={handleMarkSold}
                disabled={markSoldLoading}
                className="flex-1 py-2 border border-indigo-400 text-indigo-600 dark:text-indigo-400 rounded-xl text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition"
              >
                {product.isSold ? 'Mark Available' : 'Mark as Sold'}
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-2 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : '🗑️ Delete'}
              </button>
            </div>
          ) : (
            <button
              onClick={handleWishlist}
              disabled={wishlistLoading}
              className={`w-full py-2.5 rounded-xl text-sm font-medium transition ${
                isWishlisted
                  ? 'bg-red-50 dark:bg-red-900/20 text-red-500 border border-red-200 dark:border-red-800 hover:bg-red-100'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {isWishlisted ? '❤️ Remove from Wishlist' : '🤍 Save to Wishlist'}
            </button>
          )}
        </div>
      </div>

      {/* related products */}
      {related && related.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
