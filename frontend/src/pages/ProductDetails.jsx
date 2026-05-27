import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import productService from "../services/productService";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import formatPrice from "../utils/formatPrice";
import { useAuth } from "../context/AuthContext";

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

  const [editingPrice, setEditingPrice] = useState(false);
  const [newPrice, setNewPrice] = useState("");
  const [updatingPrice, setUpdatingPrice] = useState(false);

  const [editingDescription, setEditingDescription] = useState(false);
  const [newDescription, setNewDescription] = useState("");
  const [updatingDescription, setUpdatingDescription] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await productService.getProductById(id);
        setData(res);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchData();
  }, [id]);

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader size="lg" text="Loading product..." />
      </div>
    );

  if (!data)
    return (
      <div className="text-center py-20 text-gray-400">
        <p className="text-4xl">😕</p>
        <p className="mt-2">Product not found</p>
        <Link
          to="/dashboard"
          className="text-indigo-500 text-sm mt-2 inline-block"
        >
          ← Back to Marketplace
        </Link>
      </div>
    );

  const { product, related } = data;
  const isOwner = user && user._id === product.seller?._id;
  const isWishlisted = user?.wishlist?.includes(product._id);

  // ── delete ────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this listing?"))
      return;
    setDeleting(true);
    try {
      await productService.deleteProduct(product._id);
      navigate("/dashboard");
    } catch (err) {
      alert("Failed to delete");
    }
    setDeleting(false);
  };

  // ── edit price ────────────────────────────────────────────────────────────
  const handlePriceUpdate = async () => {
    if (!newPrice || parseFloat(newPrice) <= 0) return;
    setUpdatingPrice(true);
    try {
      const formData = new FormData();
      formData.append("price", newPrice);
      const updated = await productService.updateProduct(product._id, formData);
      setData((prev) => ({ ...prev, product: updated }));
      setEditingPrice(false);
    } catch (error) {
      console.error(error);
    } finally {
      setUpdatingPrice(false);
    }
  };

  const handleDescriptionUpdate = async () => {
    if (!newDescription.trim()) return;

    setUpdatingDescription(true);

    try {
      const formData = new FormData();

      formData.append("description", newDescription);

      const updated = await productService.updateProduct(product._id, formData);

      setData((prev) => ({
        ...prev,
        product: updated,
      }));

      setEditingDescription(false);
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingDescription(false);
    }
  };

  // ── wishlist ──────────────────────────────────────────────────────────────
  const handleWishlist = async () => {
    if (!user) return alert("Please login");
    setWishlistLoading(true);
    try {
      const res = await productService.toggleWishlist(product._id);
      updateWishlist(res.wishlist);
    } catch (err) {
      console.error(err);
    }
    setWishlistLoading(false);
  };

  // ── mark sold ─────────────────────────────────────────────────────────────
  const handleMarkSold = async () => {
    setMarkSoldLoading(true);
    try {
      const fd = new FormData();
      fd.append("isSold", !product.isSold);
      await productService.updateProduct(product._id, fd);
      setData((prev) => ({
        ...prev,
        product: { ...prev.product, isSold: !prev.product.isSold },
      }));
    } catch (err) {
      console.error(err);
    }
    setMarkSoldLoading(false);
  };

  const images =
    product.images?.length > 0
      ? product.images
      : ["https://via.placeholder.com/600x400?text=No+Image"];

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      <Link
        to="/dashboard"
        className="text-sm text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 mb-4 inline-block"
      >
        ← Back to Marketplace
      </Link>

      <div className="grid md:grid-cols-2 gap-8 mt-2">
        {/* ── images ── */}
        <div>
          <div className="rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 h-64 md:h-80">
            <img
              src={images[activeImg]}
              alt={product.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src =
                  "https://via.placeholder.com/600x400?text=No+Image";
              }}
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 mt-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition ${
                    activeImg === i
                      ? "border-indigo-500"
                      : "border-gray-200 dark:border-gray-700"
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── details ── */}
        <div>
          {product.isSold && (
            <span className="inline-block bg-red-500 text-white text-xs px-2 py-1 rounded-lg mb-2">
              SOLD
            </span>
          )}

          <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            {product.title}
          </h1>

          {product.aiCaption && (
            <p className="text-sm text-indigo-500 dark:text-indigo-400 italic mb-3">
              🤖 AI: {product.aiCaption}
            </p>
          )}

          {/* ── price block ── */}
          <div className="mb-4">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                {formatPrice(product.price)}
              </span>
              {product.predictedPrice > 0 &&
                product.predictedPrice !== product.price && (
                  <span className="text-sm text-gray-400 dark:text-gray-500">
                    💡 Fair: {formatPrice(product.predictedPrice)}
                  </span>
                )}
            </div>

            {/* ── edit price (owner only) ── */}
            {isOwner && (
              <div className="mt-3">
                {!editingPrice ? (
                  <button
                    onClick={() => {
                      setNewPrice(product.price);
                      setEditingPrice(true);
                    }}
                    className="px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 rounded-lg text-sm font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition"
                  >
                    ✏️ Edit Price
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      ₹
                    </span>
                    <input
                      type="number"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      min="1"
                      className="w-28 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      onClick={handlePriceUpdate}
                      disabled={updatingPrice}
                      className="px-3 py-1.5 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white rounded-lg text-sm font-medium transition"
                    >
                      {updatingPrice ? "Saving…" : "Save"}
                    </button>
                    <button
                      onClick={() => setEditingPrice(false)}
                      className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg text-sm transition"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── category + condition ── */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs px-3 py-1 rounded-full font-medium">
              {product.category}
            </span>
            <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs px-3 py-1 rounded-full font-medium">
              {product.condition}
            </span>
          </div>

          {/* ── description ── */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Description
              </h3>

              {isOwner && !editingDescription && (
                <button
                  onClick={() => {
                    setNewDescription(product.description || "");
                    setEditingDescription(true);
                  }}
                  className="text-xs px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition"
                >
                  ✏️ Edit
                </button>
              )}
            </div>

            {!editingDescription ? (
              <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                {product.description}
              </p>
            ) : (
              <div className="space-y-3">
                <textarea
                  rows={5}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <div className="flex gap-2">
                  <button
                    onClick={handleDescriptionUpdate}
                    disabled={updatingDescription}
                    className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm transition"
                  >
                    {updatingDescription ? "Saving..." : "Save"}
                  </button>

                  <button
                    onClick={() => setEditingDescription(false)}
                    className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── seller info + contact ── */}
          {!isOwner && (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-4 mb-4">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Seller Info
              </h3>

              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-base shrink-0">
                  {product.seller?.name?.charAt(0)?.toUpperCase()}
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">
                    {product.seller?.name}
                  </p>

                  {product.seller?.college && (
                    <p className="text-xs text-indigo-400 truncate">
                      🎓 {product.seller.college}
                    </p>
                  )}

                  <p className="text-xs text-gray-400 truncate">
                    {product.seller?.email}
                  </p>
                </div>
              </div>

              {product.seller?.phone ? (
                <a
                  href={`https://wa.me/91${product.seller.phone}?text=${encodeURIComponent(
                    `Hi ${product.seller.name}! I saw your listing on CampusCart AI.\n\n📦 *Product:* ${product.title}\n💰 *Price:* ₹${product.price}\n\nIs it still available?`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl text-sm font-semibold transition"
                >
                  Chat on WhatsApp
                </a>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2 w-full py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 rounded-xl text-sm cursor-not-allowed">
                    📵 WhatsApp not available
                  </div>

                  <a
                    href={`mailto:${product.seller?.email}`}
                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 rounded-xl text-sm font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition"
                  >
                    📧 Contact via Email
                  </a>
                </div>
              )}
            </div>
          )}

          {/* ── owner actions / wishlist ── */}
          {isOwner ? (
            <div className="flex gap-3">
              <button
                onClick={handleMarkSold}
                disabled={markSoldLoading}
                className="flex-1 py-2 border border-indigo-400 text-indigo-600 dark:text-indigo-400 rounded-xl text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition disabled:opacity-60"
              >
                {markSoldLoading
                  ? "Updating…"
                  : product.isSold
                    ? "Mark Available"
                    : "Mark as Sold"}
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-2 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition disabled:opacity-60"
              >
                {deleting ? "Deleting…" : "🗑️ Delete"}
              </button>
            </div>
          ) : (
            <button
              onClick={handleWishlist}
              disabled={wishlistLoading}
              className={`w-full py-2.5 rounded-xl text-sm font-medium transition ${
                isWishlisted
                  ? "bg-red-50 dark:bg-red-900/20 text-red-500 border border-red-200 dark:border-red-800 hover:bg-red-100"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              {isWishlisted ? "❤️ Remove from Wishlist" : "🤍 Save to Wishlist"}
            </button>
          )}
        </div>
      </div>

      {/* ── related products ── */}
      {related && related.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">
            Related Products
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
