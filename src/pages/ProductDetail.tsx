import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  ShoppingCart,
  Minus,
  Plus,
  Flame,
  Clock,
  Weight,
  Sparkles,
  Leaf,
  Tag,
  ChevronRight,
  Heart,
  Share2,
  Check,
  Package,
  Truck,
  Shield,
} from 'lucide-react';
import { ROUTES, FREE_SHIPPING_THRESHOLD } from '../constants';
import { getProductById, getProductsByCategory } from '../services/products/productService';
import { useCart } from '../hooks';
import { useWishlistStore } from '../store/wishlistStore';
import { formatCurrency, getDiscountPercentage } from '../utils/helpers';
import toast from 'react-hot-toast';
import type { Product } from '../types';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, items: cartItems } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'details' | 'shipping'>('description');
  const wishlistItems = useWishlistStore((s) => s.items);
  const isInWishlist = (productId: string) => wishlistItems.some((i) => i.productId === productId);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Fetch product
  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        setImageLoaded(false);
        setSelectedImage(0);
        setQuantity(1);
        const data = await getProductById(id);
        setProduct(data);

        // Fetch related products
        const related = await getProductsByCategory(data.category, 1, 5);
        setRelatedProducts(related.items.filter((p) => p.id !== id).slice(0, 4));
      } catch (error) {
        console.error('Error fetching product:', error);
        toast.error('Product not found');
        navigate(ROUTES.SHOP);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo(0, 0);
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (!product) return;
    const existingItem = cartItems.find((item) => item.productId === product.id);
    const currentQty = existingItem?.quantity || 0;

    if (currentQty + quantity > product.stock) {
      toast.error(`Only ${product.stock - currentQty} more available`);
      return;
    }

    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    toast.success(`${quantity} × ${product.name} added to cart`);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const effectivePrice = product?.discountedPrice || product?.price || 0;
  const isInCart = cartItems.some((item) => item.productId === product?.id);

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="min-h-screen bg-warm-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Breadcrumb skeleton */}
          <div className="h-4 w-64 bg-primary-100 rounded animate-pulse mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Image skeleton */}
            <div className="aspect-square bg-primary-100 rounded-2xl animate-pulse" />
            {/* Info skeleton */}
            <div className="space-y-4">
              <div className="h-4 w-32 bg-primary-100 rounded animate-pulse" />
              <div className="h-8 w-3/4 bg-primary-100 rounded animate-pulse" />
              <div className="h-6 w-48 bg-primary-100 rounded animate-pulse" />
              <div className="h-24 w-full bg-primary-100 rounded animate-pulse mt-6" />
              <div className="h-12 w-40 bg-primary-100 rounded-full animate-pulse mt-8" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const discount = product.discountedPrice
    ? getDiscountPercentage(product.price, product.discountedPrice)
    : 0;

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
            <Link to={ROUTES.SHOP} className="hover:text-accent-600 transition-colors">
              Shop
            </Link>
            <ChevronRight size={14} />
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="hover:text-accent-600 transition-colors"
            >
              {product.category}
            </Link>
            <ChevronRight size={14} />
            <span className="text-primary-700 font-medium truncate max-w-[200px]">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
          {/* ── Image Gallery ── */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-primary-50 border border-primary-100">
              {discount > 0 && (
                <span className="absolute top-4 left-4 z-10 bg-red-500 text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full">
                  −{discount}%
                </span>
              )}
              <button
                onClick={handleShare}
                className="absolute top-4 right-16 z-10 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center text-primary-500 hover:text-accent-600 hover:bg-white transition-all shadow-sm"
                title="Share"
              >
                <Share2 size={18} />
              </button>
              <button
                onClick={() => {
                  const ws = useWishlistStore.getState();
                  const inWL = ws.isInWishlist(product.id);
                  ws.toggleItem({
                    productId: product.id,
                    name: product.name,
                    price: product.price,
                    discountedPrice: product.discountedPrice,
                    image: product.thumbnail,
                    category: product.category,
                  });
                  toast.success(inWL ? 'Removed from wishlist' : 'Added to wishlist');
                }}
                className={`absolute top-4 right-4 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm ${
                  isInWishlist(product.id)
                    ? 'bg-red-50 text-red-500'
                    : 'bg-white/80 backdrop-blur-sm text-primary-500 hover:text-red-500 hover:bg-white'
                }`}
                title="Wishlist"
              >
                <Heart size={18} fill={isInWishlist(product.id) ? 'currentColor' : 'none'} />
              </button>
              {!imageLoaded && (
                <div className="absolute inset-0 bg-primary-100 animate-pulse" />
              )}
              <img
                src={product.images[selectedImage] || product.thumbnail}
                alt={product.name}
                className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => setImageLoaded(true)}
              />
            </div>

            {/* Thumbnail Strip */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedImage(idx);
                      setImageLoaded(false);
                    }}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === idx
                        ? 'border-accent-500 ring-2 ring-accent-200'
                        : 'border-primary-200 hover:border-primary-300'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Product Info ── */}
          <div className="flex flex-col">
            {/* Category */}
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-600 hover:text-accent-700 transition-colors mb-2"
            >
              <Flame size={14} />
              {product.category}
            </Link>

            {/* Name */}
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-primary-900 leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            {product.rating && (
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={
                        i < Math.floor(product.rating!)
                          ? 'text-accent-500 fill-accent-500'
                          : 'text-primary-200'
                      }
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-primary-700">
                  {product.rating}
                </span>
                {product.reviewCount && (
                  <span className="text-sm text-primary-400">
                    ({product.reviewCount} reviews)
                  </span>
                )}
              </div>
            )}

            {/* Price */}
            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary-900">
                {formatCurrency(effectivePrice)}
              </span>
              {product.discountedPrice && (
                <>
                  <span className="text-lg text-primary-400 line-through">
                    {formatCurrency(product.price)}
                  </span>
                  <span className="text-sm font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                    Save {formatCurrency(product.price - product.discountedPrice)}
                  </span>
                </>
              )}
            </div>

            {/* Short Description */}
            <p className="mt-5 text-primary-600 leading-relaxed text-[15px]">
              {product.description}
            </p>

            {/* Quick Specs */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              {product.scent && (
                <div className="flex items-center gap-2.5 bg-white rounded-xl px-4 py-3 border border-primary-100">
                  <Sparkles size={16} className="text-accent-500 flex-shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-primary-400 font-medium">Scent</p>
                    <p className="text-sm font-medium text-primary-800">{product.scent}</p>
                  </div>
                </div>
              )}
              {product.burn_time && (
                <div className="flex items-center gap-2.5 bg-white rounded-xl px-4 py-3 border border-primary-100">
                  <Clock size={16} className="text-accent-500 flex-shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-primary-400 font-medium">Burn Time</p>
                    <p className="text-sm font-medium text-primary-800">{product.burn_time}</p>
                  </div>
                </div>
              )}
              {product.weight && (
                <div className="flex items-center gap-2.5 bg-white rounded-xl px-4 py-3 border border-primary-100">
                  <Weight size={16} className="text-accent-500 flex-shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-primary-400 font-medium">Weight</p>
                    <p className="text-sm font-medium text-primary-800">{product.weight}</p>
                  </div>
                </div>
              )}
              {product.ingredients && (
                <div className="flex items-center gap-2.5 bg-white rounded-xl px-4 py-3 border border-primary-100">
                  <Leaf size={16} className="text-accent-500 flex-shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-primary-400 font-medium">Made With</p>
                    <p className="text-sm font-medium text-primary-800 truncate max-w-[150px]" title={product.ingredients}>
                      {product.ingredients.split(',')[0]}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="my-6 border-t border-primary-100" />

            {/* Quantity + Add to Cart */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Quantity Selector */}
              <div className="flex items-center border border-primary-200 rounded-full overflow-hidden bg-white">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-11 h-11 flex items-center justify-center text-primary-600 hover:bg-primary-50 transition-colors"
                  disabled={quantity <= 1}
                >
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center font-semibold text-primary-900 text-sm">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-11 h-11 flex items-center justify-center text-primary-600 hover:bg-primary-50 transition-colors"
                  disabled={quantity >= product.stock}
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Add to Cart Button */}
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-2.5 px-8 py-3 rounded-full font-semibold text-sm uppercase tracking-wider transition-all duration-300 ${
                  product.stock === 0
                    ? 'bg-primary-200 text-primary-400 cursor-not-allowed'
                    : isInCart
                    ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20'
                    : 'bg-primary-900 hover:bg-primary-800 text-white shadow-lg shadow-primary-900/20 hover:shadow-xl hover:shadow-primary-900/30'
                }`}
              >
                {product.stock === 0 ? (
                  'Out of Stock'
                ) : isInCart ? (
                  <>
                    <Check size={18} />
                    Add More to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart size={18} />
                    Add to Cart
                  </>
                )}
              </button>

              {/* Wishlist Button */}
              <button
                onClick={() => {
                  if (!product) return;
                  const ws = useWishlistStore.getState();
                  const inWL = ws.isInWishlist(product.id);
                  ws.toggleItem({
                    productId: product.id,
                    name: product.name,
                    price: product.price,
                    discountedPrice: product.discountedPrice,
                    image: product.thumbnail,
                    category: product.category,
                  });
                  toast.success(inWL ? 'Removed from wishlist' : 'Added to wishlist');
                }}
                className={`p-3 rounded-full border transition-all duration-300 ${
                  isInWishlist(product.id)
                    ? 'border-red-200 bg-red-50 text-red-500'
                    : 'border-primary-200 text-primary-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50'
                }`}
                title={isInWishlist(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart
                  size={20}
                  className={isInWishlist(product.id) ? 'fill-red-500' : ''}
                />
              </button>
            </div>

            {/* Stock Status */}
            <div className="mt-4">
              {product.stock > 0 && product.stock <= 5 ? (
                <p className="text-sm text-amber-600 font-medium">
                  ⚡ Only {product.stock} left in stock — order soon!
                </p>
              ) : product.stock > 0 ? (
                <p className="text-sm text-green-600 font-medium flex items-center gap-1.5">
                  <Check size={14} /> In Stock
                </p>
              ) : null}
            </div>

            {/* Trust Badges */}
            <div className="mt-6 flex flex-wrap gap-4 text-xs text-primary-500">
              <div className="flex items-center gap-1.5">
                <Truck size={14} className="text-accent-600" />
                {effectivePrice >= FREE_SHIPPING_THRESHOLD ? (
                  <span className="text-green-600 font-medium">Free Shipping</span>
                ) : (
                  <span>Free shipping over {formatCurrency(FREE_SHIPPING_THRESHOLD)}</span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <Package size={14} className="text-accent-600" />
                <span>Dispatched in 1-2 days</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Shield size={14} className="text-accent-600" />
                <span>100% Authentic</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Tabs Section ── */}
        <div className="mt-16">
          <div className="flex border-b border-primary-200">
            {(
              [
                { key: 'description', label: 'Description' },
                { key: 'details', label: 'Product Details' },
                { key: 'shipping', label: 'Shipping & Returns' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-6 py-3 text-sm font-semibold uppercase tracking-wider transition-all border-b-2 -mb-[2px] ${
                  activeTab === tab.key
                    ? 'text-accent-600 border-accent-500'
                    : 'text-primary-400 border-transparent hover:text-primary-600 hover:border-primary-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-8">
            {activeTab === 'description' && (
              <div className="max-w-3xl">
                <p className="text-primary-600 leading-relaxed text-[15px] whitespace-pre-line">
                  {product.description}
                </p>
                {product.tags.length > 0 && (
                  <div className="mt-6 flex items-center gap-2 flex-wrap">
                    <Tag size={14} className="text-primary-400" />
                    {product.tags.map((tag) => (
                      <Link
                        key={tag}
                        to={`/shop?q=${encodeURIComponent(tag)}`}
                        className="text-xs font-medium text-primary-500 bg-primary-50 hover:bg-accent-50 hover:text-accent-700 px-3 py-1 rounded-full border border-primary-100 hover:border-accent-200 transition-colors"
                      >
                        {tag}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'details' && (
              <div className="max-w-2xl">
                <table className="w-full">
                  <tbody className="divide-y divide-primary-100">
                    {[
                      { label: 'Category', value: product.category },
                      { label: 'Scent', value: product.scent },
                      { label: 'Burn Time', value: product.burn_time },
                      { label: 'Weight', value: product.weight },
                      { label: 'Ingredients', value: product.ingredients },
                    ]
                      .filter((row) => row.value)
                      .map((row) => (
                        <tr key={row.label}>
                          <td className="py-3 pr-8 text-sm font-medium text-primary-500 w-36">
                            {row.label}
                          </td>
                          <td className="py-3 text-sm text-primary-800">
                            {row.value}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="max-w-2xl space-y-6 text-sm text-primary-600 leading-relaxed">
                <div>
                  <h3 className="font-semibold text-primary-900 mb-2">Shipping</h3>
                  <ul className="space-y-1.5 list-disc list-inside">
                    <li>Free shipping on orders above {formatCurrency(FREE_SHIPPING_THRESHOLD)}</li>
                    <li>Standard delivery: 3-5 business days</li>
                    <li>Express delivery: 1-2 business days (additional charges apply)</li>
                    <li>All orders are carefully packaged to ensure safe delivery</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-primary-900 mb-2">Returns</h3>
                  <ul className="space-y-1.5 list-disc list-inside">
                    <li>7-day return policy for unused and unopened products</li>
                    <li>Items must be in original packaging</li>
                    <li>Refund processed within 5-7 business days</li>
                    <li>Contact support for return authorization</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Related Products ── */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 mb-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif text-2xl font-bold text-primary-900">
                You May Also Like
              </h2>
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="text-sm font-semibold text-accent-600 hover:text-accent-700 flex items-center gap-1 transition-colors"
              >
                View All <ChevronRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
              {relatedProducts.map((related) => (
                <Link
                  key={related.id}
                  to={`/product/${related.id}`}
                  className="group bg-white rounded-xl overflow-hidden border border-primary-100 hover:shadow-lg hover:shadow-primary-100/50 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="aspect-square overflow-hidden bg-primary-50">
                    <img
                      src={related.thumbnail}
                      alt={related.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-primary-900 text-sm group-hover:text-accent-700 transition-colors line-clamp-1">
                      {related.name}
                    </h3>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="font-bold text-primary-900 text-sm">
                        {formatCurrency(related.discountedPrice || related.price)}
                      </span>
                      {related.discountedPrice && (
                        <span className="text-xs text-primary-400 line-through">
                          {formatCurrency(related.price)}
                        </span>
                      )}
                    </div>
                    {related.rating && (
                      <div className="mt-1.5 flex items-center gap-1">
                        <Star size={12} className="text-accent-500 fill-accent-500" />
                        <span className="text-xs text-primary-500">{related.rating}</span>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ── Back to Shop ── */}
        <div className="mt-8 mb-12 text-center">
          <button
            onClick={() => navigate(ROUTES.SHOP)}
            className="inline-flex items-center gap-2 text-sm font-medium text-primary-500 hover:text-accent-600 transition-colors"
          >
            <ArrowLeft size={16} />
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
