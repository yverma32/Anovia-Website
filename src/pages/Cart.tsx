import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowLeft,
  Tag,
  Truck,
  Shield,
  ChevronRight,
  Flame,
  X,
} from 'lucide-react';
import { ROUTES, SHIPPING_COST, FREE_SHIPPING_THRESHOLD, TAX_PERCENTAGE } from '../constants';
import { useCart } from '../hooks';
import { formatCurrency, getDiscountPercentage } from '../utils/helpers';
import toast from 'react-hot-toast';

const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    items,
    totalItems,
    subtotal,
    tax,
    total,
    removeFromCart,
    updateCartQuantity,
    clearCart,
  } = useCart();

  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const grandTotal = total + shippingCost;

  const handleRemove = (productId: string, name: string) => {
    removeFromCart(productId);
    toast.success(`${name} removed from cart`);
  };

  const handleClearCart = () => {
    clearCart();
    toast.success('Cart cleared');
  };

  // ── Empty Cart ──
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-warm-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-primary-100 flex items-center justify-center">
            <ShoppingBag size={40} className="text-primary-300" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-primary-900 mb-3">
            Your Cart is Empty
          </h1>
          <p className="text-primary-500 mb-8">
            Looks like you haven't added any candles yet. Explore our collection and find your perfect scent.
          </p>
          <button
            onClick={() => navigate(ROUTES.SHOP)}
            className="inline-flex items-center gap-2 px-8 py-3 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all shadow-lg shadow-primary-900/20"
          >
            <Flame size={16} />
            Browse Collection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-50">
      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-primary-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-primary-400">
            <Link to={ROUTES.HOME} className="hover:text-accent-600 transition-colors">
              Home
            </Link>
            <ChevronRight size={14} />
            <span className="text-primary-700 font-medium">Shopping Cart</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold text-primary-900">Shopping Cart</h1>
            <p className="text-sm text-primary-500 mt-1">
              {totalItems} {totalItems === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            onClick={handleClearCart}
            className="text-sm text-primary-400 hover:text-red-500 transition-colors flex items-center gap-1.5"
          >
            <Trash2 size={14} />
            Clear Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* ── Cart Items ── */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const effectivePrice = item.discountedPrice || item.price;
              const discount = item.discountedPrice
                ? getDiscountPercentage(item.price, item.discountedPrice)
                : 0;
              const lineTotal = effectivePrice * item.quantity;

              return (
                <div
                  key={item.productId}
                  className="bg-white rounded-xl border border-primary-100 p-4 sm:p-5 flex gap-4 sm:gap-5 group hover:shadow-md hover:shadow-primary-50 transition-all"
                >
                  {/* Image */}
                  <Link
                    to={`/product/${item.productId}`}
                    className="flex-shrink-0 w-24 h-24 sm:w-32 sm:h-32 rounded-lg overflow-hidden bg-primary-50"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/product/${item.productId}`}
                          className="font-semibold text-primary-900 hover:text-accent-700 transition-colors text-sm sm:text-base line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        {/* Price per unit */}
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="text-sm font-medium text-primary-700">
                            {formatCurrency(effectivePrice)}
                          </span>
                          {item.discountedPrice && (
                            <>
                              <span className="text-xs text-primary-400 line-through">
                                {formatCurrency(item.price)}
                              </span>
                              <span className="text-[11px] font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
                                −{discount}%
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Remove button */}
                      <button
                        onClick={() => handleRemove(item.productId, item.name)}
                        className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-primary-300 hover:text-red-500 hover:bg-red-50 transition-all"
                        title="Remove"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="mt-auto pt-3 flex items-center justify-between">
                      {/* Quantity selector */}
                      <div className="flex items-center border border-primary-200 rounded-full overflow-hidden bg-warm-50">
                        <button
                          onClick={() =>
                            updateCartQuantity(item.productId, item.quantity - 1)
                          }
                          className="w-9 h-9 flex items-center justify-center text-primary-600 hover:bg-primary-100 transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-10 text-center font-semibold text-primary-900 text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateCartQuantity(item.productId, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stock}
                          className="w-9 h-9 flex items-center justify-center text-primary-600 hover:bg-primary-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {/* Line total */}
                      <span className="font-bold text-primary-900 text-sm sm:text-base">
                        {formatCurrency(lineTotal)}
                      </span>
                    </div>

                    {/* Low stock warning */}
                    {item.stock > 0 && item.stock <= 5 && (
                      <p className="mt-2 text-[11px] text-amber-600 font-medium">
                        ⚡ Only {item.stock} left in stock
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Continue Shopping Link */}
            <div className="pt-2">
              <button
                onClick={() => navigate(ROUTES.SHOP)}
                className="inline-flex items-center gap-2 text-sm font-medium text-primary-500 hover:text-accent-600 transition-colors"
              >
                <ArrowLeft size={16} />
                Continue Shopping
              </button>
            </div>
          </div>

          {/* ── Order Summary ── */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-primary-100 sticky top-24 overflow-hidden">
              {/* Header */}
              <div className="px-6 py-4 border-b border-primary-100 bg-primary-50/50">
                <h2 className="font-serif text-lg font-bold text-primary-900">
                  Order Summary
                </h2>
              </div>

              <div className="p-6 space-y-4">
                {/* Subtotal */}
                <div className="flex justify-between text-sm">
                  <span className="text-primary-500">
                    Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                  </span>
                  <span className="font-medium text-primary-800">
                    {formatCurrency(subtotal)}
                  </span>
                </div>

                {/* Shipping */}
                <div className="flex justify-between text-sm">
                  <span className="text-primary-500">Shipping</span>
                  {shippingCost === 0 ? (
                    <span className="font-medium text-green-600">Free</span>
                  ) : (
                    <span className="font-medium text-primary-800">
                      {formatCurrency(shippingCost)}
                    </span>
                  )}
                </div>

                {/* Tax */}
                <div className="flex justify-between text-sm">
                  <span className="text-primary-500">GST ({TAX_PERCENTAGE}%)</span>
                  <span className="font-medium text-primary-800">
                    {formatCurrency(tax)}
                  </span>
                </div>

                {/* Free shipping progress */}
                {shippingCost > 0 && (
                  <div className="bg-accent-50 rounded-lg p-3 border border-accent-100">
                    <div className="flex items-center gap-2 text-xs text-accent-700 mb-2">
                      <Truck size={14} />
                      <span>
                        Add{' '}
                        <strong>
                          {formatCurrency(FREE_SHIPPING_THRESHOLD - subtotal)}
                        </strong>{' '}
                        more for free shipping
                      </span>
                    </div>
                    <div className="w-full bg-accent-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-accent-500 h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Divider */}
                <div className="border-t border-primary-100 pt-4">
                  <div className="flex justify-between">
                    <span className="font-semibold text-primary-900">Total</span>
                    <span className="text-xl font-bold text-primary-900">
                      {formatCurrency(grandTotal)}
                    </span>
                  </div>
                </div>

                {/* Savings */}
                {items.some((i) => i.discountedPrice) && (
                  <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 rounded-lg px-3 py-2 border border-green-100">
                    <Tag size={14} />
                    <span>
                      You're saving{' '}
                      <strong>
                        {formatCurrency(
                          items.reduce(
                            (acc, i) =>
                              acc +
                              (i.discountedPrice
                                ? (i.price - i.discountedPrice) * i.quantity
                                : 0),
                            0
                          )
                        )}
                      </strong>{' '}
                      on this order!
                    </span>
                  </div>
                )}

                {/* Checkout Button */}
                <button
                  onClick={() => navigate(ROUTES.CHECKOUT)}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all shadow-lg shadow-primary-900/20 hover:shadow-xl hover:shadow-primary-900/30"
                >
                  Proceed to Checkout
                  <ChevronRight size={16} />
                </button>

                {/* Trust Badges */}
                <div className="pt-3 flex flex-col gap-2.5 text-xs text-primary-400">
                  <div className="flex items-center gap-2">
                    <Shield size={14} className="text-accent-600 flex-shrink-0" />
                    <span>Secure checkout with 256-bit SSL encryption</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck size={14} className="text-accent-600 flex-shrink-0" />
                    <span>Free shipping on orders above {formatCurrency(FREE_SHIPPING_THRESHOLD)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
