import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/purchases', label: 'Purchases', icon: '🛒' },
    { path: '/sales', label: 'Sales', icon: '💰' },
    { path: '/waste', label: 'Waste', icon: '🗑️' },
    { path: '/expenses', label: 'Expenses', icon: '💸' },
    { path: '/company', label: 'Company', icon: '🏢' },
    { path: '/stock', label: 'Stock', icon: '📦' },
    { path: '/reports', label: 'Reports', icon: '📈' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-primary-600 text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">🥩 Butcher Shop</h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-primary-700 rounded-lg text-sm font-medium hover:bg-primary-800 active:bg-primary-900"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {children}
      </main>

      {/* Bottom Navigation - Mobile First */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
        <div className="grid grid-cols-4 gap-1 px-2 py-2">
          {menuItems.slice(0, 4).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-xs font-medium transition-colors ${
                location.pathname === item.path
                  ? 'bg-primary-100 text-primary-600'
                  : 'text-gray-600 hover:bg-gray-100 active:bg-gray-200'
              }`}
            >
              <span className="text-lg mb-1">{item.icon}</span>
              <span className="text-center leading-tight">{item.label}</span>
            </Link>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-1 px-2 pb-2">
          {menuItems.slice(4).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-xs font-medium transition-colors ${
                location.pathname === item.path
                  ? 'bg-primary-100 text-primary-600'
                  : 'text-gray-600 hover:bg-gray-100 active:bg-gray-200'
              }`}
            >
              <span className="text-lg mb-1">{item.icon}</span>
              <span className="text-center leading-tight">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Layout;

