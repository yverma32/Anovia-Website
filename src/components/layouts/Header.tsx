import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Menu, X, LogOut, User } from 'lucide-react';
import { useAuth, useCart } from '../../hooks';
import { useWishlistStore } from '../../store/wishlistStore';
import { ROUTES } from '../../constants';
import { Button } from '../common';

export const Header: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const { user, isAuthenticated, logout, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate(ROUTES.HOME);
      setIsMobileMenuOpen(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-primary-950/95 backdrop-blur-md border-b border-primary-800/50">
      <nav className="container-custom flex items-center justify-between h-18">
        {/* Logo */}
        <Link to={ROUTES.HOME} className="flex items-center gap-3 group">
          <div className="h-9 w-9 rounded-full bg-linear-to-br from-accent-400 to-accent-600 group-hover:shadow-lg group-hover:shadow-accent-500/20 transition-shadow duration-300" />
          <span className="font-serif text-2xl font-bold text-white tracking-wide hidden sm:inline">
            Anovia
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-10">
          <Link to={ROUTES.HOME} className="text-sm uppercase tracking-[0.15em] text-primary-300 hover:text-accent-400 transition-colors duration-300">
            Home
          </Link>
          <Link to={ROUTES.SHOP} className="text-sm uppercase tracking-[0.15em] text-primary-300 hover:text-accent-400 transition-colors duration-300">
            Shop
          </Link>
          <Link to={ROUTES.ABOUT} className="text-sm uppercase tracking-[0.15em] text-primary-300 hover:text-accent-400 transition-colors duration-300">
            About
          </Link>
          {isAdmin && (
            <Link to={ROUTES.ADMIN.DASHBOARD} className="text-sm uppercase tracking-[0.15em] text-primary-300 hover:text-accent-400 transition-colors duration-300">
              Admin
            </Link>
          )}
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-4">
          {/* Wishlist */}
          <Link
            to={ROUTES.ACCOUNT.WISHLIST}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-primary-300 hover:text-red-400 hover:bg-primary-800/50 transition-all duration-300"
          >
            <Heart size={20} />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            to={ROUTES.CART}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-primary-300 hover:text-accent-400 hover:bg-primary-800/50 transition-all duration-300"
          >
            <ShoppingCart size={20} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent-500 text-primary-950 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Auth Actions */}
          {isAuthenticated ? (
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => navigate('/account/profile')}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-primary-300 hover:text-white hover:bg-primary-800/50 transition-all duration-300"
              >
                <User size={18} />
                <span className="text-sm">{user?.displayName || user?.email}</span>
              </button>
              <button
                onClick={() => navigate('/account/orders')}
                className="inline-flex items-center gap-2 px-3 py-2 text-primary-400 hover:text-accent-400 hover:bg-primary-800/50 rounded-full transition-all duration-300"
              >
                <span className="text-sm">My Orders</span>
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-3 py-2 text-primary-400 hover:text-red-400 hover:bg-red-950/30 rounded-full transition-all duration-300"
              >
                <LogOut size={18} />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(ROUTES.AUTH.LOGIN)}
                className="text-primary-300! hover:text-white! hover:bg-primary-800/50!"
              >
                Sign In
              </Button>
              <Button
                variant="accent"
                size="sm"
                onClick={() => navigate(ROUTES.AUTH.SIGNUP)}
              >
                Sign Up
              </Button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden text-primary-300 hover:text-white transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-primary-800/50 bg-primary-950/98 backdrop-blur-md animate-slideDown">
          <div className="container-custom py-6 space-y-1">
            <Link
              to={ROUTES.HOME}
              className="block py-3 px-4 text-sm uppercase tracking-[0.15em] text-primary-300 hover:text-accent-400 hover:bg-primary-900/50 rounded-lg transition-all"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to={ROUTES.SHOP}
              className="block py-3 px-4 text-sm uppercase tracking-[0.15em] text-primary-300 hover:text-accent-400 hover:bg-primary-900/50 rounded-lg transition-all"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Shop
            </Link>
            <Link
              to={ROUTES.ABOUT}
              className="block py-3 px-4 text-sm uppercase tracking-[0.15em] text-primary-300 hover:text-accent-400 hover:bg-primary-900/50 rounded-lg transition-all"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              About
            </Link>
            {isAdmin && (
              <Link
                to={ROUTES.ADMIN.DASHBOARD}
                className="block py-3 px-4 text-sm uppercase tracking-[0.15em] text-primary-300 hover:text-accent-400 hover:bg-primary-900/50 rounded-lg transition-all"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Admin
              </Link>
            )}
            <div className="border-t border-primary-800/50 my-3" />
            {isAuthenticated ? (
              <>
                <Link
                  to="/account/profile"
                  className="block py-3 px-4 text-sm text-primary-300 hover:text-accent-400 hover:bg-primary-900/50 rounded-lg transition-all"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  My Profile
                </Link>
                <Link
                  to="/account/orders"
                  className="block py-3 px-4 text-sm text-primary-300 hover:text-accent-400 hover:bg-primary-900/50 rounded-lg transition-all"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  My Orders
                </Link>
                <Link
                  to={ROUTES.ACCOUNT.WISHLIST}
                  className="block py-3 px-4 text-sm text-primary-300 hover:text-accent-400 hover:bg-primary-900/50 rounded-lg transition-all"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  My Wishlist
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left py-3 px-4 text-sm text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded-lg transition-all"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="space-y-3 pt-2">
                <Button
                  variant="ghost"
                  size="md"
                  fullWidth
                  className="text-primary-300! hover:text-white! hover:bg-primary-800/50!"
                  onClick={() => {
                    navigate(ROUTES.AUTH.LOGIN);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  Sign In
                </Button>
                <Button
                  variant="accent"
                  size="md"
                  fullWidth
                  onClick={() => {
                    navigate(ROUTES.AUTH.SIGNUP);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
