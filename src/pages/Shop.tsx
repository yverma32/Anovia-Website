import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  Star,
  ShoppingCart,
  Flame,
  ChevronDown,
  Grid3X3,
  LayoutList,
  ArrowUpDown,
  Heart,
} from 'lucide-react';
import { Button } from '../components/common';
import { formatCurrency, getDiscountPercentage } from '../utils/helpers';
import { getProducts, getProductsByCategory, searchProducts } from '../services/products/productService';
import { useCart } from '../hooks';
import { useWishlistStore } from '../store/wishlistStore';
import { PRODUCT_CATEGORIES, DEFAULT_PAGE_SIZE } from '../constants';
import toast from 'react-hot-toast';
import type { Product } from '../types';

type ViewMode = 'grid' | 'list';
type SortOption = 'newest' | 'price-low' | 'price-high' | 'rating';

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price-low', label: 'Price: Low → High' },
  { value: 'price-high', label: 'Price: High → Low' },
  { value: 'rating', label: 'Top Rated' },
];

const priceRanges = [
  { label: 'All Prices', min: 0, max: Infinity },
  { label: 'Under ₹300', min: 0, max: 300 },
  { label: '₹300 – ₹500', min: 300, max: 500 },
  { label: '₹500 – ₹1000', min: 500, max: 1000 },
  { label: '₹1000+', min: 1000, max: Infinity },
];

const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  const wishlistItems = useWishlistStore((s) => s.items);
  const isInWishlist = (productId: string) => wishlistItems.some((i) => i.productId === productId);

  // Data state
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter state
  const initialCategory = searchParams.get('category') || '';
  const initialSearch = searchParams.get('q') || '';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [priceRangeIndex, setPriceRangeIndex] = useState(0);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);

      let response;
      if (debouncedSearch) {
        response = await searchProducts(debouncedSearch, 1, 100);
      } else if (selectedCategory) {
        response = await getProductsByCategory(selectedCategory, 1, 100);
      } else {
        response = await getProducts(1, 100);
      }

      setAllProducts(response.items);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, selectedCategory]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Update URL params
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (debouncedSearch) params.set('q', debouncedSearch);
    setSearchParams(params, { replace: true });
  }, [selectedCategory, debouncedSearch, setSearchParams]);

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    // Price filter
    const range = priceRanges[priceRangeIndex];
    if (range.min > 0 || range.max < Infinity) {
      result = result.filter((p) => {
        const price = p.discountedPrice || p.price;
        return price >= range.min && price <= range.max;
      });
    }

    // Sort
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => (a.discountedPrice || a.price) - (b.discountedPrice || b.price));
        break;
      case 'price-high':
        result.sort((a, b) => (b.discountedPrice || b.price) - (a.discountedPrice || a.price));
        break;
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
      default:
        // Already sorted by createdAt desc from Firestore
        break;
    }

    return result;
  }, [allProducts, sortBy, priceRangeIndex]);

  // Pagination
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * DEFAULT_PAGE_SIZE;
    return filteredProducts.slice(start, start + DEFAULT_PAGE_SIZE);
  }, [filteredProducts, currentPage]);

  const computedTotalPages = Math.ceil(filteredProducts.length / DEFAULT_PAGE_SIZE);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, debouncedSearch, sortBy, priceRangeIndex]);

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat === selectedCategory ? '' : cat);
    setShowMobileFilters(false);
  };

  const clearAllFilters = () => {
    setSelectedCategory('');
    setSearchQuery('');
    setDebouncedSearch('');
    setPriceRangeIndex(0);
    setSortBy('newest');
  };

  const hasActiveFilters = selectedCategory || debouncedSearch || priceRangeIndex > 0;

  return (
    <div className="bg-warm-50 min-h-screen">
      {/* ════════════════ PAGE HEADER ════════════════ */}
      <section className="bg-primary-950 py-16 md:py-20">
        <div className="container-custom text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-accent-500 mb-3">Collection</p>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-white mb-4">
            {selectedCategory || 'All Candles'}
          </h1>
          <p className="text-primary-400 max-w-lg mx-auto">
            {selectedCategory
              ? `Explore our curated ${selectedCategory.toLowerCase()} collection.`
              : 'Discover our complete range of luxury handcrafted candles.'}
          </p>

          {/* Search Bar */}
          <div className="mt-8 max-w-xl mx-auto relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-500" />
            <input
              type="text"
              placeholder="Search candles, scents, categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-10 py-3.5 rounded-full bg-primary-900/60 border border-primary-700/50 text-white placeholder-primary-500 focus:outline-none focus:ring-2 focus:ring-accent-500/40 focus:border-accent-500/40 text-sm backdrop-blur-sm transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-500 hover:text-primary-300 transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ════════════════ MAIN CONTENT ════════════════ */}
      <div className="container-custom py-10">
        <div className="flex gap-8">
          {/* ──── SIDEBAR FILTERS (Desktop) ──── */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24 space-y-8">
              {/* Categories */}
              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] text-accent-600 font-semibold mb-4">Categories</h3>
                <div className="space-y-1">
                  <button
                    onClick={() => setSelectedCategory('')}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                      !selectedCategory
                        ? 'bg-primary-950 text-accent-400 font-medium'
                        : 'text-primary-600 hover:bg-warm-100 hover:text-primary-900'
                    }`}
                  >
                    All Candles
                  </button>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => handleCategoryChange(cat)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                        selectedCategory === cat
                          ? 'bg-primary-950 text-accent-400 font-medium'
                          : 'text-primary-600 hover:bg-warm-100 hover:text-primary-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] text-accent-600 font-semibold mb-4">Price Range</h3>
                <div className="space-y-1">
                  {priceRanges.map((range, i) => (
                    <button
                      key={range.label}
                      onClick={() => setPriceRangeIndex(i)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                        priceRangeIndex === i
                          ? 'bg-primary-950 text-accent-400 font-medium'
                          : 'text-primary-600 hover:bg-warm-100 hover:text-primary-900'
                      }`}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="w-full text-center py-2.5 text-xs uppercase tracking-widest text-primary-500 hover:text-accent-600 border border-primary-200 rounded-lg hover:border-accent-500/30 transition-all"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </aside>

          {/* ──── PRODUCTS AREA ──── */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-8 gap-4">
              <div className="flex items-center gap-3">
                {/* Mobile filter trigger */}
                <button
                  onClick={() => setShowMobileFilters(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 text-sm border border-primary-200 rounded-full text-primary-700 hover:border-accent-500/30 hover:text-primary-900 transition-all"
                >
                  <SlidersHorizontal size={16} />
                  Filters
                </button>

                <p className="text-sm text-primary-500">
                  <span className="text-primary-900 font-medium">{filteredProducts.length}</span>{' '}
                  {filteredProducts.length === 1 ? 'product' : 'products'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Sort dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowSortDropdown(!showSortDropdown)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm border border-primary-200 rounded-full text-primary-700 hover:border-accent-500/30 transition-all"
                  >
                    <ArrowUpDown size={14} />
                    <span className="hidden sm:inline">{sortOptions.find((s) => s.value === sortBy)?.label}</span>
                    <ChevronDown size={14} className={`transition-transform ${showSortDropdown ? 'rotate-180' : ''}`} />
                  </button>

                  {showSortDropdown && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowSortDropdown(false)} />
                      <div className="absolute right-0 top-full mt-2 bg-white border border-warm-200 rounded-xl shadow-xl z-20 min-w-[200px] py-2 animate-slideDown">
                        {sortOptions.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => {
                              setSortBy(opt.value);
                              setShowSortDropdown(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                              sortBy === opt.value
                                ? 'text-accent-600 bg-warm-50 font-medium'
                                : 'text-primary-600 hover:bg-warm-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* View mode toggle */}
                <div className="hidden sm:flex items-center border border-primary-200 rounded-full overflow-hidden">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2.5 transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-primary-950 text-accent-400'
                        : 'text-primary-400 hover:text-primary-700'
                    }`}
                  >
                    <Grid3X3 size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2.5 transition-colors ${
                      viewMode === 'list'
                        ? 'bg-primary-950 text-accent-400'
                        : 'text-primary-400 hover:text-primary-700'
                    }`}
                  >
                    <LayoutList size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Active filter pills */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                {selectedCategory && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-950 text-accent-400 text-xs font-medium">
                    {selectedCategory}
                    <button onClick={() => setSelectedCategory('')} className="hover:text-white transition-colors">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {debouncedSearch && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-950 text-accent-400 text-xs font-medium">
                    "{debouncedSearch}"
                    <button onClick={() => { setSearchQuery(''); setDebouncedSearch(''); }} className="hover:text-white transition-colors">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {priceRangeIndex > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-950 text-accent-400 text-xs font-medium">
                    {priceRanges[priceRangeIndex].label}
                    <button onClick={() => setPriceRangeIndex(0)} className="hover:text-white transition-colors">
                      <X size={12} />
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* ──── PRODUCT GRID / LIST ──── */}
            {isLoading ? (
              <div className={viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                : 'space-y-4'
              }>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className={`bg-white rounded-2xl border border-warm-200 overflow-hidden ${viewMode === 'list' ? 'flex' : ''}`}>
                    <div className={`bg-warm-100 animate-pulse ${viewMode === 'list' ? 'w-48 h-48' : 'h-64'}`} />
                    <div className="p-6 space-y-3 flex-1">
                      <div className="h-3 bg-warm-100 rounded w-1/4 animate-pulse" />
                      <div className="h-5 bg-warm-100 rounded w-3/4 animate-pulse" />
                      <div className="h-3 bg-warm-100 rounded w-full animate-pulse" />
                      <div className="h-5 bg-warm-100 rounded w-1/3 animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : paginatedProducts.length > 0 ? (
              <div className={viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                : 'space-y-4'
              }>
                {paginatedProducts.map((product) => (
                  viewMode === 'grid' ? (
                    /* ── Grid Card ── */
                    <Link to={`/product/${product.id}`} key={product.id} className="group">
                      <div className="bg-white rounded-2xl border border-warm-200 overflow-hidden hover:shadow-xl hover:shadow-primary-900/5 transition-all duration-500">
                        {/* Image */}
                        <div className="relative overflow-hidden bg-warm-100 h-64">
                          {product.thumbnail ? (
                            <img
                              src={product.thumbnail}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                          ) : (
                            <div className="flex items-center justify-center h-full bg-primary-950">
                              <Flame size={48} className="text-accent-500/30" />
                            </div>
                          )}

                          {/* Badges */}
                          <div className="absolute top-4 left-4 flex flex-col gap-2">
                            {product.discountedPrice && (
                              <span className="bg-primary-950 text-accent-400 text-xs font-semibold px-3 py-1 rounded-full tracking-wide">
                                -{getDiscountPercentage(product.price, product.discountedPrice)}%
                              </span>
                            )}
                            {product.stock === 0 && (
                              <span className="bg-primary-800 text-primary-300 text-xs font-semibold px-3 py-1 rounded-full tracking-wide">
                                Sold Out
                              </span>
                            )}
                          </div>

                          {/* Wishlist heart */}
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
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
                            className="absolute top-4 right-4 p-2 rounded-full bg-white/80 backdrop-blur-sm shadow-sm hover:bg-white transition-all duration-300 z-10"
                          >
                            <Heart
                              size={18}
                              className={isInWishlist(product.id) ? 'fill-red-500 text-red-500' : 'text-primary-400 hover:text-red-400'}
                            />
                          </button>

                          {/* Quick add */}
                          <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                            <button
                              onClick={(e) => handleAddToCart(e, product)}
                              disabled={product.stock === 0}
                              className="inline-flex items-center gap-2 bg-primary-950 text-accent-400 px-5 py-2.5 rounded-full shadow-lg text-xs font-semibold uppercase tracking-wider hover:bg-accent-500 hover:text-primary-950 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <ShoppingCart size={14} />
                              Add
                            </button>
                          </div>
                        </div>

                        {/* Info */}
                        <div className="p-6">
                          <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-[0.2em] mb-2">
                            {product.category}
                          </p>
                          <h3 className="font-serif text-xl font-semibold text-primary-900 mb-1 group-hover:text-accent-700 transition-colors">
                            {product.name}
                          </h3>
                          <p className="text-sm text-primary-500 line-clamp-2 mb-4">
                            {product.description}
                          </p>

                          {/* Rating */}
                          <div className="flex items-center gap-1.5 mb-4">
                            <div className="flex items-center gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={13}
                                  className={
                                    i < (product.rating || 0)
                                      ? 'fill-accent-500 text-accent-500'
                                      : 'text-primary-200'
                                  }
                                />
                              ))}
                            </div>
                            <span className="text-xs text-primary-400">({product.reviewCount || 0})</span>
                          </div>

                          {/* Price */}
                          <div className="flex items-baseline gap-2">
                            <span className="text-xl font-bold text-primary-900">
                              {formatCurrency(product.discountedPrice || product.price)}
                            </span>
                            {product.discountedPrice && (
                              <span className="text-sm text-primary-400 line-through">
                                {formatCurrency(product.price)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ) : (
                    /* ── List Card ── */
                    <Link to={`/product/${product.id}`} key={product.id} className="group">
                      <div className="bg-white rounded-2xl border border-warm-200 overflow-hidden hover:shadow-xl hover:shadow-primary-900/5 transition-all duration-500 flex">
                        {/* Image */}
                        <div className="relative overflow-hidden bg-warm-100 w-48 md:w-56 flex-shrink-0">
                          {product.thumbnail ? (
                            <img
                              src={product.thumbnail}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                          ) : (
                            <div className="flex items-center justify-center h-full bg-primary-950">
                              <Flame size={36} className="text-accent-500/30" />
                            </div>
                          )}
                          {product.discountedPrice && (
                            <span className="absolute top-3 left-3 bg-primary-950 text-accent-400 text-xs font-semibold px-3 py-1 rounded-full tracking-wide">
                              -{getDiscountPercentage(product.price, product.discountedPrice)}%
                            </span>
                          )}
                          {/* Wishlist heart */}
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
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
                            className="absolute top-3 right-3 p-2 rounded-full bg-white/80 backdrop-blur-sm shadow-sm hover:bg-white transition-all duration-300 z-10"
                          >
                            <Heart
                              size={18}
                              className={isInWishlist(product.id) ? 'fill-red-500 text-red-500' : 'text-primary-400 hover:text-red-400'}
                            />
                          </button>
                        </div>

                        {/* Info */}
                        <div className="flex-1 p-6 flex flex-col justify-between">
                          <div>
                            <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-[0.2em] mb-1.5">
                              {product.category}
                            </p>
                            <h3 className="font-serif text-lg md:text-xl font-semibold text-primary-900 mb-2 group-hover:text-accent-700 transition-colors">
                              {product.name}
                            </h3>
                            <p className="text-sm text-primary-500 line-clamp-2 mb-3">
                              {product.description}
                            </p>

                            {/* Details */}
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-primary-400 mb-3">
                              {product.weight && <span>Weight: {product.weight}</span>}
                              {product.burn_time && <span>Burn: {product.burn_time}</span>}
                              {product.scent && <span>Scent: {product.scent}</span>}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={13}
                                  className={
                                    i < (product.rating || 0)
                                      ? 'fill-accent-500 text-accent-500'
                                      : 'text-primary-200'
                                  }
                                />
                              ))}
                              <span className="text-xs text-primary-400 ml-1">({product.reviewCount || 0})</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-4 pt-4 border-t border-warm-200">
                            <div className="flex items-baseline gap-2">
                              <span className="text-xl font-bold text-primary-900">
                                {formatCurrency(product.discountedPrice || product.price)}
                              </span>
                              {product.discountedPrice && (
                                <span className="text-sm text-primary-400 line-through">
                                  {formatCurrency(product.price)}
                                </span>
                              )}
                            </div>
                            <button
                              onClick={(e) => handleAddToCart(e, product)}
                              disabled={product.stock === 0}
                              className="inline-flex items-center gap-2 bg-primary-950 text-accent-400 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider hover:bg-accent-500 hover:text-primary-950 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <ShoppingCart size={14} />
                              {product.stock === 0 ? 'Sold Out' : 'Add to Cart'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </Link>
                  )
                ))}
              </div>
            ) : (
              /* ── Empty State ── */
              <div className="text-center py-24">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border border-primary-200 mb-6">
                  <Flame size={36} className="text-primary-300" />
                </div>
                <h3 className="font-serif text-2xl text-primary-900 mb-2">No products found</h3>
                <p className="text-primary-500 mb-6 max-w-md mx-auto">
                  {debouncedSearch
                    ? `No results for "${debouncedSearch}". Try a different search term.`
                    : 'No products match your current filters. Try adjusting them.'}
                </p>
                {hasActiveFilters && (
                  <Button variant="secondary" size="md" onClick={clearAllFilters}>
                    Clear All Filters
                  </Button>
                )}
              </div>
            )}

            {/* ──── PAGINATION ──── */}
            {computedTotalPages > 1 && !isLoading && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2.5 rounded-full text-sm border border-primary-200 text-primary-600 hover:border-accent-500/30 hover:text-primary-900 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {Array.from({ length: computedTotalPages }, (_, i) => i + 1)
                  .filter((page) => {
                    if (computedTotalPages <= 7) return true;
                    if (page === 1 || page === computedTotalPages) return true;
                    if (Math.abs(page - currentPage) <= 1) return true;
                    return false;
                  })
                  .map((page, idx, arr) => (
                    <React.Fragment key={page}>
                      {idx > 0 && arr[idx - 1] !== page - 1 && (
                        <span className="px-2 text-primary-400">…</span>
                      )}
                      <button
                        onClick={() => setCurrentPage(page)}
                        className={`w-10 h-10 rounded-full text-sm font-medium transition-all ${
                          currentPage === page
                            ? 'bg-primary-950 text-accent-400'
                            : 'text-primary-600 hover:bg-warm-100'
                        }`}
                      >
                        {page}
                      </button>
                    </React.Fragment>
                  ))}

                <button
                  onClick={() => setCurrentPage((p) => Math.min(computedTotalPages, p + 1))}
                  disabled={currentPage === computedTotalPages}
                  className="px-4 py-2.5 rounded-full text-sm border border-primary-200 text-primary-600 hover:border-accent-500/30 hover:text-primary-900 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ════════════════ MOBILE FILTER DRAWER ════════════════ */}
      {showMobileFilters && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setShowMobileFilters(false)}
          />
          <div className="fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-warm-50 z-50 lg:hidden overflow-y-auto animate-slideLeft shadow-2xl">
            <div className="sticky top-0 bg-warm-50 border-b border-warm-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xs uppercase tracking-[0.2em] text-accent-600 font-semibold">Filters</h2>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-warm-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* Categories */}
              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] text-primary-500 font-medium mb-3">Category</h3>
                <div className="space-y-1">
                  <button
                    onClick={() => handleCategoryChange('')}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all ${
                      !selectedCategory
                        ? 'bg-primary-950 text-accent-400 font-medium'
                        : 'text-primary-600 hover:bg-warm-100'
                    }`}
                  >
                    All Candles
                  </button>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => handleCategoryChange(cat)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all ${
                        selectedCategory === cat
                          ? 'bg-primary-950 text-accent-400 font-medium'
                          : 'text-primary-600 hover:bg-warm-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] text-primary-500 font-medium mb-3">Price Range</h3>
                <div className="space-y-1">
                  {priceRanges.map((range, i) => (
                    <button
                      key={range.label}
                      onClick={() => { setPriceRangeIndex(i); setShowMobileFilters(false); }}
                      className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all ${
                        priceRangeIndex === i
                          ? 'bg-primary-950 text-accent-400 font-medium'
                          : 'text-primary-600 hover:bg-warm-100'
                      }`}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear */}
              {hasActiveFilters && (
                <button
                  onClick={() => { clearAllFilters(); setShowMobileFilters(false); }}
                  className="w-full py-3 text-xs uppercase tracking-widest text-primary-500 hover:text-accent-600 border border-primary-200 rounded-lg hover:border-accent-500/30 transition-all"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ShopPage;
