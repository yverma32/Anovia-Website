import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  ChevronRight,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  Eye,
  Flame,
  AlertTriangle,
} from 'lucide-react';
import { ROUTES } from '../../constants';
import { useAuth } from '../../hooks';
import { getOrdersByUserId, getOrdersByEmail } from '../../services/orders/orderService';
import { formatCurrency, formatDate } from '../../utils/helpers';
import type { Order } from '../../types';

const statusConfig: Record<
  Order['orderStatus'],
  { icon: React.ReactNode; color: string; bg: string; label: string }
> = {
  placed: {
    icon: <Clock size={14} />,
    color: 'text-blue-600',
    bg: 'bg-blue-50 border-blue-100',
    label: 'Order Placed',
  },
  processing: {
    icon: <Package size={14} />,
    color: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-100',
    label: 'Processing',
  },
  shipped: {
    icon: <Truck size={14} />,
    color: 'text-purple-600',
    bg: 'bg-purple-50 border-purple-100',
    label: 'Shipped',
  },
  delivered: {
    icon: <CheckCircle size={14} />,
    color: 'text-green-600',
    bg: 'bg-green-50 border-green-100',
    label: 'Delivered',
  },
  cancelled: {
    icon: <XCircle size={14} />,
    color: 'text-red-600',
    bg: 'bg-red-50 border-red-100',
    label: 'Cancelled',
  },
};

const paymentBadge: Record<Order['paymentStatus'], { color: string; label: string }> = {
  pending: { color: 'text-amber-600 bg-amber-50', label: 'Payment Pending' },
  completed: { color: 'text-green-600 bg-green-50', label: 'Paid' },
  failed: { color: 'text-red-600 bg-red-50', label: 'Payment Failed' },
};

const MyOrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);
        setError(null);
        let data: Order[] = [];

        if (user?.uid) {
          data = await getOrdersByUserId(user.uid);
        }

        // Also try email-based lookup if user has email (catches guest checkout orders)
        if (user?.email && data.length === 0) {
          data = await getOrdersByEmail(user.email);
        }

        setOrders(data);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError('Unable to load your orders. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    if (isAuthenticated && user) {
      fetchOrders();
    } else {
      setIsLoading(false);
    }
  }, [user, isAuthenticated]);

  // Not logged in
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-warm-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-primary-100 flex items-center justify-center">
            <AlertTriangle size={36} className="text-primary-300" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-primary-900 mb-2">
            Sign in to View Orders
          </h1>
          <p className="text-primary-500 mb-6 text-sm">
            You need to be logged in to see your order history.
          </p>
          <button
            onClick={() => navigate(ROUTES.AUTH.LOGIN)}
            className="inline-flex items-center gap-2 px-8 py-3 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all shadow-lg shadow-primary-900/20"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  // Loading
  if (isLoading) {
    return (
      <div className="min-h-screen bg-warm-50">
        <div className="bg-white border-b border-primary-100">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="h-4 w-40 bg-primary-100 rounded animate-pulse" />
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl border border-primary-100 p-6 animate-pulse">
                <div className="flex justify-between mb-4">
                  <div className="h-5 w-32 bg-primary-100 rounded" />
                  <div className="h-5 w-24 bg-primary-100 rounded" />
                </div>
                <div className="flex gap-3">
                  <div className="w-16 h-16 bg-primary-100 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 bg-primary-100 rounded" />
                    <div className="h-4 w-1/2 bg-primary-100 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-50">
      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-primary-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-primary-400">
            <Link to={ROUTES.HOME} className="hover:text-accent-600 transition-colors">
              Home
            </Link>
            <ChevronRight size={14} />
            <span className="text-primary-700 font-medium">My Orders</span>
          </nav>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* ── Header ── */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-primary-900">My Orders</h1>
          <p className="text-sm text-primary-500 mt-1">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed
          </p>
        </div>

        {/* ── Empty State ── */}
        {orders.length === 0 && !error && (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-primary-100 flex items-center justify-center">
              <ShoppingBag size={36} className="text-primary-300" />
            </div>
            <h2 className="font-serif text-xl font-bold text-primary-900 mb-2">
              No Orders Yet
            </h2>
            <p className="text-primary-500 text-sm mb-6">
              You haven't placed any orders yet. Start shopping to see your orders here.
            </p>
            <button
              onClick={() => navigate(ROUTES.SHOP)}
              className="inline-flex items-center gap-2 px-8 py-3 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all shadow-lg shadow-primary-900/20"
            >
              <Flame size={16} />
              Browse Collection
            </button>
          </div>
        )}

        {/* ── Error State ── */}
        {error && (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-red-50 flex items-center justify-center">
              <AlertTriangle size={36} className="text-red-400" />
            </div>
            <h2 className="font-serif text-xl font-bold text-primary-900 mb-2">
              Something Went Wrong
            </h2>
            <p className="text-primary-500 text-sm mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all"
            >
              Try Again
            </button>
          </div>
        )}

        {/* ── Orders List ── */}
        {orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = statusConfig[order.orderStatus];
              const payment = paymentBadge[order.paymentStatus];
              const orderIdShort = order.id.slice(-8).toUpperCase();

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-xl border border-primary-100 overflow-hidden hover:shadow-md hover:shadow-primary-50 transition-all"
                >
                  {/* Order Header */}
                  <div className="px-5 sm:px-6 py-4 border-b border-primary-50 bg-primary-50/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-primary-400 font-medium">
                          Order
                        </p>
                        <p className="font-mono text-sm font-bold text-primary-900">
                          #{orderIdShort}
                        </p>
                      </div>
                      <div className="hidden sm:block w-px h-8 bg-primary-200" />
                      <div className="hidden sm:block">
                        <p className="text-xs uppercase tracking-wider text-primary-400 font-medium">
                          Placed on
                        </p>
                        <p className="text-sm text-primary-700">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Payment badge */}
                      <span
                        className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full ${payment.color}`}
                      >
                        {payment.label}
                      </span>
                      {/* Status badge */}
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${status.bg} ${status.color}`}
                      >
                        {status.icon}
                        {status.label}
                      </span>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="px-5 sm:px-6 py-4">
                    <div className="flex gap-3 overflow-x-auto pb-1">
                      {order.items.slice(0, 4).map((item) => (
                        <div key={item.productId} className="flex-shrink-0">
                          <div className="w-16 h-16 rounded-lg overflow-hidden bg-primary-50 border border-primary-100">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      ))}
                      {order.items.length > 4 && (
                        <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-primary-50 border border-primary-100 flex items-center justify-center">
                          <span className="text-xs font-semibold text-primary-500">
                            +{order.items.length - 4}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 flex items-center justify-between min-w-[200px] pl-3">
                        <div>
                          <p className="text-sm text-primary-500">
                            {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                          </p>
                          <p className="text-lg font-bold text-primary-900">
                            {formatCurrency(order.total)}
                          </p>
                        </div>

                        <Link
                          to={`/order-confirmation/${order.id}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-accent-600 hover:text-accent-700 hover:bg-accent-50 rounded-full transition-all"
                        >
                          <Eye size={15} />
                          View Details
                        </Link>
                      </div>
                    </div>

                    {/* Mobile date */}
                    <p className="sm:hidden text-xs text-primary-400 mt-3">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrdersPage;
