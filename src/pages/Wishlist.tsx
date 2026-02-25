import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingCart, Flame, ArrowLeft } from 'lucide-react';
import { useWishlistStore } from '../store/wishlistStore';
import { useCartStore } from '../store/cartStore';
import { formatCurrency } from '../utils/helpers';
import { ROUTES } from '../constants';
import { Button } from '../components/common';
import toast from 'react-hot-toast';

const WishlistPage: React.FC = () => {
  const wishlistStore = useWishlistStore();
  const cartStore = useCartStore();
  const items = wishlistStore.items;

  const handleAddToCart = (item: typeof items[0]) => {
    cartStore.addItem({
      productId: item.productId,
      name: item.name,
      price: item.price,
      discountedPrice: item.discountedPrice,
      quantity: 1,
      image: item.image,
      stock: 99, // fallback — real stock checked on product page
    });
    toast.success(`${item.name} added to cart`);
  };

  const handleRemove = (productId: string, name: string) => {
    wishlistStore.removeItem(productId);
    toast.success(`${name} removed from wishlist`);
  };

  const handleMoveAllToCart = () => {
    items.forEach((item) => {
      cartStore.addItem({
        productId: item.productId,
        name: item.name,
        price: item.price,
        discountedPrice: item.discountedPrice,
        quantity: 1,
        image: item.image,
        stock: 99,
      });
    });
    wishlistStore.clearWishlist();
    toast.success('All items moved to cart');
  };

  return (
    <div className="min-h-screen bg-warm-50">
      {/* Hero */}
      <div className="bg-primary-950 py-12">
        <div className="container-custom">
          <div className="flex items-center gap-2 text-sm text-primary-400 mb-4">
            <Link to={ROUTES.HOME} className="hover:text-accent-400 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-primary-200">Wishlist</span>
          </div>
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-white">
            My Wishlist
          </h1>
          <p className="text-primary-400 mt-2">
            {items.length} {items.length === 1 ? 'item' : 'items'} saved
          </p>
        </div>
      </div>

      <div className="container-custom py-10">
        {items.length === 0 ? (
          /* ── Empty State ── */
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary-100 mb-6">
              <Heart size={40} className="text-primary-300" />
            </div>
            <h2 className="font-serif text-2xl text-primary-900 mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-primary-500 mb-8 max-w-md mx-auto">
              Save your favourite candles here to find them easily later.
            </p>
            <Link to={ROUTES.SHOP}>
              <Button variant="primary" size="lg">
                <Flame size={18} />
                Browse Collection
              </Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Actions bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
              <Link
                to={ROUTES.SHOP}
                className="inline-flex items-center gap-2 text-sm text-primary-500 hover:text-accent-600 transition-colors"
              >
                <ArrowLeft size={16} />
                Continue Shopping
              </Link>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleMoveAllToCart}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-900 hover:bg-primary-800 text-white rounded-full text-sm font-semibold transition-all"
                >
                  <ShoppingCart size={16} />
                  Move All to Cart
                </button>
                <button
                  onClick={() => {
                    wishlistStore.clearWishlist();
                    toast.success('Wishlist cleared');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-primary-200 text-primary-500 hover:text-red-500 hover:border-red-200 rounded-full text-sm font-semibold transition-all"
                >
                  <Trash2 size={16} />
                  Clear All
                </button>
              </div>
            </div>

            {/* Wishlist Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="bg-white rounded-2xl border border-warm-200 overflow-hidden hover:shadow-xl hover:shadow-primary-900/5 transition-all duration-500 group"
                >
                  {/* Image */}
                  <Link to={`/product/${item.productId}`}>
                    <div className="relative overflow-hidden bg-warm-100 h-60">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full bg-primary-950">
                          <Flame size={48} className="text-accent-500/30" />
                        </div>
                      )}

                      {/* Discount badge */}
                      {item.discountedPrice && (
                        <span className="absolute top-3 left-3 bg-primary-950 text-accent-400 text-xs font-semibold px-3 py-1 rounded-full tracking-wide">
                          -{Math.round(((item.price - item.discountedPrice) / item.price) * 100)}%
                        </span>
                      )}
                    </div>
                  </Link>

                  {/* Info */}
                  <div className="p-5">
                    <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-[0.2em] mb-1.5">
                      {item.category}
                    </p>
                    <Link to={`/product/${item.productId}`}>
                      <h3 className="font-serif text-lg font-semibold text-primary-900 mb-3 group-hover:text-accent-700 transition-colors line-clamp-1">
                        {item.name}
                      </h3>
                    </Link>

                    {/* Price */}
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-lg font-bold text-primary-900">
                        {formatCurrency(item.discountedPrice || item.price)}
                      </span>
                      {item.discountedPrice && (
                        <span className="text-sm text-primary-400 line-through">
                          {formatCurrency(item.price)}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAddToCart(item)}
                        className="flex-1 inline-flex items-center justify-center gap-2 bg-primary-950 text-accent-400 px-4 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider hover:bg-accent-500 hover:text-primary-950 transition-colors"
                      >
                        <ShoppingCart size={14} />
                        Add to Cart
                      </button>
                      <button
                        onClick={() => handleRemove(item.productId, item.name)}
                        className="p-2.5 rounded-full border border-primary-200 text-primary-400 hover:text-red-500 hover:border-red-200 transition-all"
                        title="Remove from wishlist"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
