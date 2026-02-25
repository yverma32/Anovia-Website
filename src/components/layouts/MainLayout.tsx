import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { LayoutDashboard, Package, ShoppingCart, ArrowLeft } from 'lucide-react';
import { ROUTES } from '../../constants';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};

const adminNav = [
  { to: ROUTES.ADMIN.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
  { to: ROUTES.ADMIN.PRODUCTS, label: 'Products', icon: Package },
  { to: ROUTES.ADMIN.ORDERS, label: 'Orders', icon: ShoppingCart },
];

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { pathname } = useLocation();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex-1 flex">
        {/* Sidebar */}
        <aside className="hidden lg:flex w-60 flex-shrink-0 flex-col bg-primary-950 border-r border-primary-800/50">
          <div className="px-5 py-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-primary-500 font-semibold mb-4">Admin Panel</p>
            <nav className="space-y-1">
              {adminNav.map((item) => {
                const active = pathname === item.to || (item.to !== ROUTES.ADMIN.DASHBOARD && pathname.startsWith(item.to));
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      active
                        ? 'bg-accent-600/20 text-accent-400'
                        : 'text-primary-400 hover:text-white hover:bg-primary-800/50'
                    }`}
                  >
                    <item.icon size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="mt-auto px-5 pb-6">
            <Link
              to={ROUTES.HOME}
              className="flex items-center gap-2 text-sm text-primary-500 hover:text-accent-400 transition-colors"
            >
              <ArrowLeft size={15} />
              Back to Store
            </Link>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 bg-warm-50 overflow-auto">{children}</main>
      </div>
    </div>
  );
};
