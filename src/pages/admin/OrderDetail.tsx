import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  Truck,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { ROUTES } from '../../constants';
import { getOrderById, updateOrderStatus, updatePaymentStatus } from '../../services/orders/orderService';
import { formatCurrency } from '../../utils/helpers';
import type { Order } from '../../types';
import toast from 'react-hot-toast';

const STATUS_OPTIONS: Order['orderStatus'][] = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];
const PAYMENT_OPTIONS: Order['paymentStatus'][] = ['pending', 'completed', 'failed'];

const statusIcon: Record<string, React.ReactNode> = {
  placed: <Clock size={16} className="text-blue-500" />,
  processing: <Package size={16} className="text-amber-500" />,
  shipped: <Truck size={16} className="text-purple-500" />,
  delivered: <CheckCircle2 size={16} className="text-green-500" />,
  cancelled: <XCircle size={16} className="text-red-500" />,
};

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
};

const AdminOrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingPayment, setUpdatingPayment] = useState(false);

  const toDate = (v: unknown): Date => {
    if (!v) return new Date();
    if (v instanceof Date) return v;
    if (typeof v === 'object' && v !== null && 'toDate' in v) return (v as { toDate: () => Date }).toDate();
    return new Date(v as string);
  };

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const data = await getOrderById(id);
        setOrder(data);
      } catch {
        toast.error('Order not found');
        navigate(ROUTES.ADMIN.ORDERS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  const handleStatusChange = async (newStatus: Order['orderStatus']) => {
    if (!order) return;
    setUpdatingStatus(true);
    try {
      await updateOrderStatus(order.id, newStatus);
      setOrder((prev) => prev ? { ...prev, orderStatus: newStatus } : prev);
      toast.success(`Order status → ${newStatus}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePaymentChange = async (newStatus: Order['paymentStatus']) => {
    if (!order) return;
    setUpdatingPayment(true);
    try {
      await updatePaymentStatus(order.id, newStatus);
      setOrder((prev) => prev ? { ...prev, paymentStatus: newStatus } : prev);
      toast.success(`Payment status → ${newStatus}`);
    } catch {
      toast.error('Failed to update payment');
    } finally {
      setUpdatingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center h-64">
        <Loader2 size={28} className="animate-spin text-accent-500" />
      </div>
    );
  }

  if (!order) return null;

  const addr = order.shippingAddress;

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate(ROUTES.ADMIN.ORDERS)}
          className="p-2 text-primary-400 hover:text-primary-900 hover:bg-primary-100 rounded-lg transition-all"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-serif text-2xl font-bold text-primary-900">Order Detail</h1>
          <p className="text-sm text-primary-500 font-mono mt-0.5 truncate">#{order.id}</p>
        </div>
        <div className="flex items-center gap-2">
          {statusIcon[order.orderStatus]}
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColor[order.orderStatus]}`}>
            {order.orderStatus.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left column: Items + Address ── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-xl border border-primary-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-primary-100">
              <h2 className="font-semibold text-primary-900 flex items-center gap-2">
                <Package size={18} /> Items ({order.items.length})
              </h2>
            </div>
            <div className="divide-y divide-primary-50">
              {order.items.map((item, idx) => (
                <div key={idx} className="px-5 py-4 flex items-center gap-4">
                  <img
                    src={item.image || '/placeholder.png'}
                    alt={item.name}
                    className="w-14 h-14 rounded-lg object-cover border border-primary-100"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://placehold.co/56x56/f7f7f8/cccccc?text=No+Img';
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-primary-900 text-sm truncate">{item.name}</p>
                    <p className="text-xs text-primary-400">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-primary-800 whitespace-nowrap">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-xl border border-primary-100 p-5">
            <h2 className="font-semibold text-primary-900 flex items-center gap-2 mb-3">
              <MapPin size={18} /> Shipping Address
            </h2>
            <div className="text-sm text-primary-600 space-y-1">
              <p className="font-medium text-primary-800">{addr.fullName}</p>
              <p>{addr.address}</p>
              <p>{addr.city}, {addr.state} — {addr.zipCode}</p>
              <p>{addr.country}</p>
              <p className="text-primary-400">📧 {addr.email} &nbsp;·&nbsp; 📱 {addr.phone}</p>
            </div>
          </div>
        </div>

        {/* ── Right column: Summary + Status controls ── */}
        <div className="space-y-6">
          {/* Price Summary */}
          <div className="bg-white rounded-xl border border-primary-100 p-5">
            <h2 className="font-semibold text-primary-900 flex items-center gap-2 mb-4">
              <CreditCard size={18} /> Payment Summary
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-primary-600">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-primary-600">
                <span>Tax</span>
                <span>{formatCurrency(order.tax)}</span>
              </div>
              <div className="flex justify-between text-primary-600">
                <span>Shipping</span>
                <span>{order.shippingCost === 0 ? 'FREE' : formatCurrency(order.shippingCost)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="border-t border-primary-100 pt-2 flex justify-between text-primary-900 font-bold text-base">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
            {order.paymentId && (
              <p className="mt-3 text-xs text-primary-400 font-mono break-all">
                Payment ID: {order.paymentId}
              </p>
            )}
          </div>

          {/* Status Management */}
          <div className="bg-white rounded-xl border border-primary-100 p-5 space-y-4">
            <h2 className="font-semibold text-primary-900">Manage Status</h2>

            {/* Order status */}
            <div>
              <label className="block text-xs font-medium text-primary-500 mb-1.5">Order Status</label>
              <div className="relative">
                <select
                  value={order.orderStatus}
                  disabled={updatingStatus}
                  onChange={(e) => handleStatusChange(e.target.value as Order['orderStatus'])}
                  className="w-full appearance-none px-4 py-2.5 rounded-lg border border-primary-200 bg-warm-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 cursor-pointer transition-all"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
                {updatingStatus && (
                  <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-primary-400" />
                )}
              </div>
            </div>

            {/* Payment status */}
            <div>
              <label className="block text-xs font-medium text-primary-500 mb-1.5">Payment Status</label>
              <div className="relative">
                <select
                  value={order.paymentStatus}
                  disabled={updatingPayment}
                  onChange={(e) => handlePaymentChange(e.target.value as Order['paymentStatus'])}
                  className="w-full appearance-none px-4 py-2.5 rounded-lg border border-primary-200 bg-warm-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 cursor-pointer transition-all"
                >
                  {PAYMENT_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
                {updatingPayment && (
                  <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-primary-400" />
                )}
              </div>
              <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-semibold ${paymentColor[order.paymentStatus]}`}>
                {order.paymentStatus}
              </span>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl border border-primary-100 p-5">
            <h2 className="font-semibold text-primary-900 mb-3">Timeline</h2>
            <div className="text-sm text-primary-600 space-y-2">
              <div className="flex justify-between">
                <span>Created</span>
                <span className="text-primary-500 text-xs">
                  {toDate(order.createdAt).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Updated</span>
                <span className="text-primary-500 text-xs">
                  {toDate(order.updatedAt).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Back link */}
          <Link
            to={ROUTES.ADMIN.ORDERS}
            className="block text-center text-sm text-accent-600 hover:text-accent-700 font-medium"
          >
            ← Back to all orders
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetail;
