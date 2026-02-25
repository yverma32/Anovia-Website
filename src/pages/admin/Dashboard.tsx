import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Plus,
  Eye,
  Clock,
  CheckCircle,
  Truck,
  ArrowRight,
  LayoutDashboard,
  XCircle,
} from 'lucide-react';
import { ROUTES } from '../../constants';
import { getProducts } from '../../services/products/productService';
import { getAllOrders } from '../../services/orders/orderService';
import { formatCurrency, formatDate } from '../../utils/helpers';
import type { Product, Order } from '../../types';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, ordRes] = await Promise.all([
          getProducts(1, 999),
          getAllOrders(),
        ]);
        setProducts(prodRes.items);
        setOrders(ordRes);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const totalRevenue = orders
    .filter((o) => o.paymentStatus === 'completed')
    .reduce((sum, o) => sum + o.total, 0);

  const recentOrders = orders.slice(0, 5);

  const statusIcon: Record<string, React.ReactNode> = {
    placed: <Clock size={14} className="text-blue-500" />,
    processing: <Package size={14} className="text-amber-500" />,
    shipped: <Truck size={14} className="text-purple-500" />,
    delivered: <CheckCircle size={14} className="text-green-500" />,
    cancelled: <XCircle size={14} className="text-red-500" />,
  };

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 max-w-6xl animate-pulse space-y-6">
        <div className="h-6 w-40 bg-primary-100 rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white rounded-xl border border-primary-100" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-6xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <LayoutDashboard size={22} className="text-accent-600" />
          <h1 className="font-serif text-2xl font-bold text-primary-900">Dashboard</h1>
        </div>
        <p className="text-sm text-primary-500">Overview of your store</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Products', value: String(products.length), icon: <Package size={20} />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Total Orders', value: String(orders.length), icon: <ShoppingCart size={20} />, color: 'text-purple-600 bg-purple-50' },
          { label: 'Revenue', value: formatCurrency(totalRevenue), icon: <DollarSign size={20} />, color: 'text-green-600 bg-green-50' },
          { label: 'Avg. Order', value: orders.length > 0 ? formatCurrency(totalRevenue / orders.length) : '₹0', icon: <TrendingUp size={20} />, color: 'text-amber-600 bg-amber-50' },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-primary-100 p-5 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-lg ${c.color} flex items-center justify-center mb-3`}>{c.icon}</div>
            <p className="text-xs uppercase tracking-wider text-primary-400 font-medium">{c.label}</p>
            <p className="text-xl font-bold text-primary-900 mt-0.5">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-primary-100 p-5">
          <h2 className="font-serif text-lg font-bold text-primary-900 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <button onClick={() => navigate(ROUTES.ADMIN.PRODUCT_CREATE)} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold text-white bg-primary-900 hover:bg-primary-800 transition-all">
              <Plus size={16} /> Add New Product
            </button>
            <button onClick={() => navigate(ROUTES.ADMIN.PRODUCTS)} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 transition-all">
              <Package size={16} /> Manage Products
            </button>
            <button onClick={() => navigate(ROUTES.ADMIN.ORDERS)} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 transition-all">
              <ShoppingCart size={16} /> Manage Orders
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-primary-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-primary-50 flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-primary-900">Recent Orders</h2>
            <Link to={ROUTES.ADMIN.ORDERS} className="text-sm font-semibold text-accent-600 hover:text-accent-700 flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-primary-400">No orders yet</div>
          ) : (
            <div className="divide-y divide-primary-50">
              {recentOrders.map((order) => (
                <Link key={order.id} to={`/admin/orders/${order.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-primary-50/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-primary-900">#{order.id.slice(-8).toUpperCase()}</span>
                      <span className="inline-flex items-center gap-1 text-xs text-primary-500 capitalize">{statusIcon[order.orderStatus]} {order.orderStatus}</span>
                    </div>
                    <p className="text-xs text-primary-400 mt-0.5">{formatDate(order.createdAt)} &middot; {order.items.length} items</p>
                  </div>
                  <span className="text-sm font-bold text-primary-900">{formatCurrency(order.total)}</span>
                  <Eye size={16} className="text-primary-300" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
