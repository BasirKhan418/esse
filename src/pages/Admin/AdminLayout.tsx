import { Link, Outlet, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Tag,
  TrendingUp,
  Briefcase,
  Image as ImageIcon,
  FileSpreadsheet,
  Star,
  FolderTree,
  Database,
  LogOut,
  Home,
  QrCode
} from 'lucide-react';

export function AdminLayout() {
  const { isAdmin, loading, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/products', icon: Package, label: 'Products' },
    { path: '/admin/categories', icon: FolderTree, label: 'Categories' },
    { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
    { path: '/admin/customers', icon: Users, label: 'Customers' },
    { path: '/admin/reviews', icon: Star, label: 'Reviews' },
    { path: '/admin/b2b-requests', icon: Briefcase, label: 'B2B Requests' },
    { path: '/admin/offers', icon: Tag, label: 'Offers' },
    { path: '/admin/hero-sections', icon: ImageIcon, label: 'Hero Sections' },
    { path: '/admin/reports', icon: FileSpreadsheet, label: 'Reports' },
    { path: '/admin/analytics', icon: TrendingUp, label: 'Analytics' },
    { path: '/admin/data-management', icon: Database, label: 'Data Management' },
    { path: '/admin/qr-payment', icon: QrCode, label: 'QR Payment' },
  ];

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <aside className="w-64 bg-white shadow-2xl flex flex-col border-r border-gray-200">
        <div className="p-6 border-b border-gray-200 flex-shrink-0 bg-gradient-to-br from-blue-50 to-white">
          <Link to="/" className="flex items-center justify-center group">
            <img
              src="/esse new logo copy.png"
              alt="ESSE Logo"
              className="h-24 w-auto transition-transform group-hover:scale-105"
            />
          </Link>
          <div className="mt-3 text-center">
            <p className="text-sm text-gray-700 font-bold tracking-wide">ADMIN PANEL</p>
            <div className="h-1 w-16 bg-gradient-to-r from-blue-500 to-green-600 mx-auto mt-2 rounded-full"></div>
          </div>
        </div>
        <nav className="p-3 flex-1 overflow-y-auto custom-scrollbar">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium group ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-lg shadow-green-200 scale-105'
                        : 'text-gray-700 hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 hover:scale-102'
                    }`}
                  >
                    <item.icon className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'animate-pulse' : ''
                    }`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="p-3 border-t border-gray-200 flex-shrink-0 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 group"
          >
            <Home className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform" />
            <span>Visit Store</span>
          </Link>
          <button
            onClick={async () => {
              await signOut();
              navigate('/login', { replace: true });
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium text-red-600 hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 group"
          >
            <LogOut className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
