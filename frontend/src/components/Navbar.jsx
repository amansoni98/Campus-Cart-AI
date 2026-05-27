import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setDropdownOpen(false);
  };

  return (
    <header className="h-14 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center px-4 gap-4 sticky top-0 z-40">
      {/* hamburger for mobile */}
      <button
        onClick={onMenuClick}
        className="lg:hidden text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 p-1"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* logo (mobile) */}
      <Link to="/dashboard" className="lg:hidden font-bold text-indigo-600 dark:text-indigo-400">
        🛒 CampusCart
      </Link>

      <div className="flex-1" />

      {/* theme toggle */}
      <button
        onClick={toggleTheme}
        className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-base"
        title="Toggle theme"
      >
        {isDark ? '☀️' : '🌙'}
      </button>

      {/* sell button */}
      {user && (
        <Link
          to="/add-product"
          className="hidden sm:flex items-center gap-1.5 bg-indigo-600 text-white text-sm px-3 py-1.5 rounded-xl hover:bg-indigo-700 transition font-medium"
        >
          <span>+</span> Sell
        </Link>
      )}

      {/* user menu */}
      {user ? (
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
              {user.name?.charAt(0)?.toUpperCase()}
            </div>
            <span className="hidden sm:block max-w-[100px] truncate">{user.name}</span>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-10 w-44 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-lg overflow-hidden z-50">
              <Link
                to="/profile"
                onClick={() => setDropdownOpen(false)}
                className="block px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                👤 Profile
              </Link>
              <Link
                to="/wishlist"
                onClick={() => setDropdownOpen(false)}
                className="block px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                ❤️ Wishlist
              </Link>
              <hr className="border-gray-100 dark:border-gray-700" />
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex gap-2">
          <Link to="/login" className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 px-3 py-1.5">
            Login
          </Link>
          <Link to="/register" className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-xl hover:bg-indigo-700 transition">
            Sign Up
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;
