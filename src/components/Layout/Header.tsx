import { Link } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Menu, X, Package } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useState } from 'react';

export function Header() {
  const { user, profile, signOut, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="relative sticky top-0 z-50">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-600 opacity-95 backdrop-blur-lg"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent"></div>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-400 shadow-lg shadow-blue-500/50"></div>

      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex justify-between items-center h-20 lg:h-28">
          <Link to="/" className="flex items-center flex-shrink-0 group">
            <img
              src="/esse new logo copy.png"
              alt="ESSE Logo"
              className="h-16 lg:h-24 w-auto transition-all duration-300 group-hover:scale-110 drop-shadow-2xl group-hover:drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]"
            />
          </Link>

          <div className="hidden lg:flex items-center space-x-1 xl:space-x-2">
            <Link to="/products" className="relative px-4 py-2.5 text-sm font-semibold text-white/95 hover:text-white transition-all duration-300 group rounded-xl hover:bg-white/15 hover:shadow-lg hover:shadow-white/20">
              Products
              <span className="absolute bottom-1.5 left-4 right-4 h-0.5 bg-gradient-to-r from-white via-blue-100 to-white scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left shadow-[0_0_10px_rgba(255,255,255,0.5)]"></span>
            </Link>
            <Link to="/categories" className="relative px-4 py-2.5 text-sm font-semibold text-white/95 hover:text-white transition-all duration-300 group rounded-xl hover:bg-white/15 hover:shadow-lg hover:shadow-white/20">
              Categories
              <span className="absolute bottom-1.5 left-4 right-4 h-0.5 bg-gradient-to-r from-white via-blue-100 to-white scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left shadow-[0_0_10px_rgba(255,255,255,0.5)]"></span>
            </Link>
            {user && profile?.role === 'b2b_client' && (
              <Link to="/b2b" className="relative px-4 py-2.5 text-sm font-semibold text-white/95 hover:text-white transition-all duration-300 group rounded-xl hover:bg-white/15 hover:shadow-lg hover:shadow-white/20">
                B2B Portal
                <span className="absolute bottom-1.5 left-4 right-4 h-0.5 bg-gradient-to-r from-white via-blue-100 to-white scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left shadow-[0_0_10px_rgba(255,255,255,0.5)]"></span>
              </Link>
            )}
            <Link to="/about" className="relative px-4 py-2.5 text-sm font-semibold text-white/95 hover:text-white transition-all duration-300 group rounded-xl hover:bg-white/15 hover:shadow-lg hover:shadow-white/20">
              About
              <span className="absolute bottom-1.5 left-4 right-4 h-0.5 bg-gradient-to-r from-white via-blue-100 to-white scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left shadow-[0_0_10px_rgba(255,255,255,0.5)]"></span>
            </Link>
            <Link to="/contact" className="relative px-4 py-2.5 text-sm font-semibold text-white/95 hover:text-white transition-all duration-300 group rounded-xl hover:bg-white/15 hover:shadow-lg hover:shadow-white/20">
              Contact
              <span className="absolute bottom-1.5 left-4 right-4 h-0.5 bg-gradient-to-r from-white via-blue-100 to-white scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left shadow-[0_0_10px_rgba(255,255,255,0.5)]"></span>
            </Link>
          </div>

          <div className="hidden lg:flex items-center space-x-2">
            {user ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="px-4 py-2 text-sm bg-white text-blue-600 rounded-xl hover:bg-gradient-to-r hover:from-white hover:to-blue-50 hover:scale-105 transition-all duration-300 font-bold shadow-lg hover:shadow-xl shadow-white/30"
                  >
                    Admin
                  </Link>
                )}
                <Link to="/orders" className="p-2.5 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 hover:scale-110 hover:shadow-lg shadow-white/20" title="My Orders">
                  <Package className="w-5 h-5" />
                </Link>
                <Link to="/cart" className="p-2.5 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 hover:scale-110 hover:shadow-lg shadow-white/20" title="Shopping Cart">
                  <ShoppingCart className="w-5 h-5" />
                </Link>
                <Link to="/profile" className="p-2.5 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 hover:scale-110 hover:shadow-lg shadow-white/20" title="Profile">
                  <User className="w-5 h-5" />
                </Link>
                <button
                  onClick={() => signOut()}
                  className="p-2.5 text-white hover:text-blue-100 hover:bg-blue-500/30 rounded-xl transition-all duration-300 hover:scale-110 hover:shadow-lg shadow-blue-500/20"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-5 py-2 text-sm text-white hover:text-white font-semibold transition-all duration-300 hover:bg-white/15 rounded-xl hover:shadow-lg shadow-white/20"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-5 py-2 text-sm bg-gradient-to-r from-white to-blue-50 text-blue-600 rounded-xl hover:from-blue-50 hover:to-white hover:scale-105 transition-all duration-300 font-bold shadow-lg hover:shadow-xl shadow-white/30"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            className="lg:hidden p-2.5 text-white hover:bg-white/15 rounded-xl flex-shrink-0 transition-all duration-300 hover:scale-110 hover:shadow-lg shadow-white/20"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden py-6 border-t border-white/20 animate-fade-in bg-gradient-to-b from-blue-600/95 to-cyan-600/95 backdrop-blur-md">
            <div className="flex flex-col space-y-3">
              <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="px-5 py-3 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 font-semibold hover:shadow-lg shadow-white/20">
                Products
              </Link>
              <Link to="/categories" onClick={() => setMobileMenuOpen(false)} className="px-5 py-3 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 font-semibold hover:shadow-lg shadow-white/20">
                Categories
              </Link>
              {user && profile?.role === 'b2b_client' && (
                <Link to="/b2b" onClick={() => setMobileMenuOpen(false)} className="px-5 py-3 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 font-semibold hover:shadow-lg shadow-white/20">
                  B2B Portal
                </Link>
              )}
              <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="px-5 py-3 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 font-semibold hover:shadow-lg shadow-white/20">
                About
              </Link>
              <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="px-5 py-3 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 font-semibold hover:shadow-lg shadow-white/20">
                Contact
              </Link>
              {user ? (
                <>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="px-5 py-3 bg-white text-blue-600 rounded-xl font-bold shadow-lg">
                      Admin Panel
                    </Link>
                  )}
                  <Link to="/orders" onClick={() => setMobileMenuOpen(false)} className="px-5 py-3 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 font-semibold hover:shadow-lg shadow-white/20">
                    My Orders
                  </Link>
                  <Link to="/cart" onClick={() => setMobileMenuOpen(false)} className="px-5 py-3 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 font-semibold hover:shadow-lg shadow-white/20">
                    Cart
                  </Link>
                  <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="px-5 py-3 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 font-semibold hover:shadow-lg shadow-white/20">
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      signOut();
                      setMobileMenuOpen(false);
                    }}
                    className="px-5 py-3 text-left text-blue-100 hover:bg-blue-500/30 rounded-xl transition-all duration-300 font-semibold hover:shadow-lg shadow-blue-500/20"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="px-5 py-3 text-white hover:text-white hover:bg-white/15 rounded-xl transition-all duration-300 font-semibold hover:shadow-lg shadow-white/20">
                    Login
                  </Link>
                  <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="px-5 py-3 bg-gradient-to-r from-white to-blue-50 text-blue-600 rounded-xl font-bold text-center shadow-lg">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
