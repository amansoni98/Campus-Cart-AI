import { useState, useEffect } from 'react';
import productService from '../services/productService';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import Loader from '../components/Loader';

const categories = ['All', 'Books', 'Electronics', 'Hostel Items', 'Notes', 'Furniture', 'Gaming Accessories', 'Other'];
const conditions = ['All', 'Like New', 'Good', 'Fair', 'Poor'];

const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]); // for fuse.js
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [condition, setCondition] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProducts = async (searchVal = '') => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (category !== 'All') params.category = category;
      if (condition !== 'All') params.condition = condition;
      if (searchVal) params.search = searchVal;

      const data = await productService.getProducts(params);
      setProducts(data.products);
      setTotalPages(data.pages);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // fetch all for fuse search suggestions (no pagination)
  const fetchAllForSearch = async () => {
    try {
      const data = await productService.getProducts({ limit: 100 });
      setAllProducts(data.products);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts(search);
  }, [category, condition, page]);

  useEffect(() => {
    fetchAllForSearch();
  }, []);

  const handleSearch = (val) => {
    setSearch(val);
    setPage(1);
    fetchProducts(val);
  };

  const handleClearSearch = () => {
    setSearch('');
    setPage(1);
    fetchProducts('');
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      {/* header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Marketplace 🛒</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Find deals from students around you</p>
      </div>

      {/* search */}
      <div className="mb-5">
        <SearchBar products={allProducts} onSearch={handleSearch} onClear={handleClearSearch} />
      </div>

      {/* category filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => { setCategory(cat); setPage(1); }}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
              category === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-indigo-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* condition filter */}
      <div className="flex gap-2 mb-6">
        {conditions.map(c => (
          <button
            key={c}
            onClick={() => { setCondition(c); setPage(1); }}
            className={`shrink-0 px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
              condition === c
                ? 'bg-amber-500 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* products grid */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader size="lg" text="Loading products..." />
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500">
          <p className="text-4xl mb-3">📦</p>
          <p className="text-lg font-medium">No products found</p>
          <p className="text-sm mt-1">Try a different search or category</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {/* pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-xl text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:border-indigo-400 transition text-gray-700 dark:text-gray-300"
              >
                ← Prev
              </button>
              <span className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-xl text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:border-indigo-400 transition text-gray-700 dark:text-gray-300"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
