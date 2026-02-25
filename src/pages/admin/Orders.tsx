import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Search,
  Eye,
  ChevronDown,
  Loader2,
  Inbox,
} from 'lucide-react';
import { ROUTES } from '../../constants';
import { getAllOrders, updateOrderStatus } from '../../services/orders/orderService';
import { formatCurrency } from '../../utils/helpers';
import type { Order } from '../../types';
import toast from 'react-hot-toast';

const STATUS_OPTIONS: Order['orderStatus'][] = [
  'placed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const statusColor: Record<string, string> = {
  placed: 'bg-blue-100 text-blue-700',
  processing: 'bg-amber-100 text-amber-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const paymentColor: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  refunded: 'bg-gray-100 text-gray-700',
};

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getAllOrders();
        setOrders(data);
      } catch {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: Order['orderStatus']) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, orderStatus: newStatus } : o))
      );
      toast.success(`Order status → ${newStatus}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = orders.filter((o) => {
    const matchesSearch =
      !search ||
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || o.orderStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const toDate = (v: unknown): Date => {
    if (!v) return new Date();
    if (v instanceof Date) return v;
    if (typeof v === 'object' && v !== null && 'toDate' in v) return (v as { toDate: () => Date }).toDate();
    return new Date(v as string);
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center h-64">
        <Loader2 size={28} className="animate-spin text-accent-500" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-primary-900">Orders</h1>
          <p className="text-sm text-primary-500">{orders.length} total orders</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID or email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
          />
        </div>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none px-4 py-2.5 pr-10 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 cursor-pointer transition-all"
          >
            <option value="all">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-400 pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-primary-100 p-12 text-center">
          <Inbox size={40} className="mx-auto text-primary-200 mb-3" />
          <p className="text-primary-500 font-medium">No orders found</p>
          <p className="text-sm text-primary-400 mt-1">
            {search || statusFilter !== 'all' ? 'Try adjusting your filters' : 'Orders will appear here when customers place them'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-primary-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-primary-100">
                  <th className="text-left px-5 py-3 font-semibold text-primary-600">Order ID</th>
                  <th className="text-left px-5 py-3 font-semibold text-primary-600">Customer</th>
                  <th className="text-left px-5 py-3 font-semibold text-primary-600">Date</th>
                  <th className="text-left px-5 py-3 font-semibold text-primary-600">Items</th>
                  <th className="text-left px-5 py-3 font-semibold text-primary-600">Total</th>
                  <th className="text-left px-5 py-3 font-semibold text-primary-600">Payment</th>
                  <th className="text-left px-5 py-3 font-semibold text-primary-600">Status</th>
                  <th className="text-left px-5 py-3 font-semibold text-primary-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-50">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-primary-50/50 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-primary-600">
                      {order.id.slice(0, 10)}…
                    </td>
                    <td className="px-5 py-3 text-primary-700">{order.email}</td>
                    <td className="px-5 py-3 text-primary-500 text-xs whitespace-nowrap">
                      {toDate(order.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1 text-primary-600">
                        <Package size={13} />
                        {order.items.length}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-semibold text-primary-800">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${paymentColor[order.paymentStatus] || 'bg-gray-100 text-gray-600'}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="relative">
                        <select
                          value={order.orderStatus}
                          disabled={updatingId === order.id}
                          onChange={(e) => handleStatusChange(order.id, e.target.value as Order['orderStatus'])}
                          className={`appearance-none text-xs font-semibold rounded-full px-3 py-1 pr-7 border-0 cursor-pointer ${statusColor[order.orderStatus] || 'bg-gray-100 text-gray-600'}`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                          ))}
                        </select>
                        {updatingId === order.id && (
                          <Loader2 size={12} className="absolute right-2 top-1/2 -translate-y-1/2 animate-spin" />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <Link
                        to={ROUTES.ADMIN.ORDER_DETAIL.replace(':id', order.id)}
                        className="text-accent-600 hover:text-accent-700 font-medium text-xs inline-flex items-center gap-1"
                      >
                        <Eye size={13} /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
