import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/add-product', label: 'Sell Item', icon: '➕' },
  { to: '/wishlist', label: 'Wishlist', icon: '❤️' },
  { to: '/profile', label: 'Profile', icon: '👤' }
];

const Sidebar = ({ onClose }) => {
  const { user } = useAuth();
  const location = useLocation();

  return (
    <aside className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 w-60 py-6 px-4">
      {/* logo */}
      <div className="mb-8 px-2">
        <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">🛒 CampusCart</span>
        <p className="text-xs text-gray-400 mt-0.5">AI Marketplace</p>
      </div>

      {/* nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`
            }
          >
            <span>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* user info at bottom */}
      {user && (
        <div className="mt-4 px-3 py-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
          <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{user.name}</p>
          <p className="text-xs text-gray-400 truncate">{user.email}</p>
          {user.college && <p className="text-xs text-indigo-400 mt-0.5 truncate">{user.college}</p>}
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
