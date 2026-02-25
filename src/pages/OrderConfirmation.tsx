import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  Package,
  MapPin,
  Truck,
  ArrowRight,
  Copy,
  Check,
} from 'lucide-react';
import { ROUTES } from '../constants';
import { getOrderById } from '../services/orders/orderService';
import { formatCurrency, formatDate } from '../utils/helpers';
import type { Order } from '../types';

const OrderConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        const data = await getOrderById(id);
        setOrder(data);
      } catch (error) {
        console.error('Error fetching order:', error);
        navigate(ROUTES.HOME);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrder();
  }, [id, navigate]);

  const handleCopyOrderId = async () => {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(order.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // silent fail
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-warm-50 flex items-center justify-center">
        <div className="animate-pulse space-y-4 text-center">
          <div className="w-20 h-20 bg-primary-100 rounded-full mx-auto" />
          <div className="h-6 w-48 bg-primary-100 rounded mx-auto" />
          <div className="h-4 w-64 bg-primary-100 rounded mx-auto" />
        </div>
      </div>
    );
  }

  if (!order) return null;

  const orderIdShort = order.id.slice(-8).toUpperCase();

  return (
    <div className="min-h-screen bg-warm-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* ── Success Header ── */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-green-100 flex items-center justify-center animate-[fadeIn_0.5s_ease-out]">
            <CheckCircle size={40} className="text-green-600" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-primary-900 mb-2">
            Order Confirmed!
          </h1>
          <p className="text-primary-500 text-sm sm:text-base">
            Thank you for your purchase. Your order has been placed successfully.
          </p>
        </div>

        {/* ── Order ID Card ── */}
        <div className="bg-white rounded-xl border border-primary-100 p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-primary-400 font-medium mb-1">
                Order Number
              </p>
              <div className="flex items-center gap-2">
                <span className="font-mono text-lg font-bold text-primary-900">
                  #{orderIdShort}
                </span>
                <button
                  onClick={handleCopyOrderId}
                  className="text-primary-400 hover:text-accent-600 transition-colors"
                  title="Copy full order ID"
                >
                  {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                </button>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wider text-primary-400 font-medium mb-1">
                Date
              </p>
              <p className="text-sm font-medium text-primary-700">
                {formatDate(order.createdAt)}
              </p>
            </div>
          </div>

          {/* Status bar */}
          <div className="mt-5 pt-5 border-t border-primary-100">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-semibold text-green-700">
                  Payment {order.paymentStatus === 'completed' ? 'Successful' : 'Pending'}
                </span>
              </div>
              <span className="text-primary-300">·</span>
              <span className="text-sm text-primary-500 capitalize">
                Order {order.orderStatus}
              </span>
            </div>
            {order.paymentId && (
              <p className="text-xs text-primary-400 mt-1">
                Payment ID: {order.paymentId}
              </p>
            )}
          </div>
        </div>

        {/* ── Items + Address Grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          {/* Items */}
          <div className="bg-white rounded-xl border border-primary-100 p-5">
            <h3 className="text-sm font-bold text-primary-900 mb-3 flex items-center gap-2">
              <Package size={15} className="text-accent-600" />
              Items Ordered ({order.items.length})
            </h3>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.productId} className="flex gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-primary-50 flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-primary-800 line-clamp-1">{item.name}</p>
                    <p className="text-xs text-primary-400">
                      {item.quantity} × {formatCurrency(item.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-xl border border-primary-100 p-5">
            <h3 className="text-sm font-bold text-primary-900 mb-3 flex items-center gap-2">
              <MapPin size={15} className="text-accent-600" />
              Shipping Address
            </h3>
            <div className="text-sm text-primary-600 space-y-0.5">
              <p className="font-semibold text-primary-800">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.address}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
                {order.shippingAddress.zipCode}
              </p>
              <p className="pt-1 text-primary-400">
                {order.shippingAddress.phone} · {order.shippingAddress.email}
              </p>
            </div>
          </div>
        </div>

        {/* ── Price Summary ── */}
        <div className="bg-white rounded-xl border border-primary-100 p-5 mb-8">
          <h3 className="text-sm font-bold text-primary-900 mb-3">Payment Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-primary-500">Subtotal</span>
              <span className="text-primary-800">{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-primary-500">Shipping</span>
              <span className={order.shippingCost === 0 ? 'text-green-600 font-medium' : 'text-primary-800'}>
                {order.shippingCost === 0 ? 'Free' : formatCurrency(order.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-primary-500">Tax (GST)</span>
              <span className="text-primary-800">{formatCurrency(order.tax)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>−{formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="border-t border-primary-100 pt-2 flex justify-between">
              <span className="font-bold text-primary-900">Total Paid</span>
              <span className="text-lg font-bold text-primary-900">
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>
        </div>

        {/* ── Delivery note ── */}
        <div className="bg-accent-50 rounded-xl border border-accent-100 p-5 mb-8 flex items-start gap-3">
          <Truck size={20} className="text-accent-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-accent-800">
            <p className="font-semibold mb-1">Estimated Delivery: 3-5 business days</p>
            <p className="text-accent-600">
              We'll send you an email confirmation and shipping updates to{' '}
              <strong>{order.shippingAddress.email}</strong>.
            </p>
          </div>
        </div>

        {/* ── Actions ── */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to={ROUTES.ACCOUNT.ORDERS}
            className="inline-flex items-center gap-2 px-8 py-3 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all shadow-lg shadow-primary-900/20"
          >
            <Package size={16} />
            View My Orders
          </Link>
          <Link
            to={ROUTES.SHOP}
            className="text-sm font-medium text-primary-500 hover:text-accent-600 transition-colors flex items-center gap-1"
          >
            Continue Shopping
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
