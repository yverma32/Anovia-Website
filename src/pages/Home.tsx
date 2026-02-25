import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  ShoppingCart,
  Flame,
  Truck,
  ShieldCheck,
  Leaf,
  Gift,
  ArrowRight,
  Heart,
  Sparkles,
  Quote,
} from 'lucide-react';
import { Button } from '../components/common';
import { Card, CardBody } from '../components/common';
import { formatCurrency, getDiscountPercentage } from '../utils/helpers';
import { getProducts } from '../services/products/productService';
import { useCart } from '../hooks';
import { ROUTES, PRODUCT_CATEGORIES } from '../constants';
import toast from 'react-hot-toast';
import type { Product } from '../types';

// Category images/icons mapping
const categoryIcons: Record<string, React.ReactNode> = {
  'Scented Candles': <Flame size={32} />,
  'Luxury Candles': <Sparkles size={32} />,
  'Home Fragrance': <Heart size={32} />,
  'Aromatherapy': <Leaf size={32} />,
  'Seasonal': <Star size={32} />,
  'Gift Sets': <Gift size={32} />,
};

const testimonials = [
  {
    name: 'Priya Sharma',
    location: 'Mumbai',
    text: 'The scent of their lavender candle fills my entire living room. Absolutely love the quality and the burn time is incredible!',
    rating: 5,
  },
  {
    name: 'Rahul Mehta',
    location: 'Delhi',
    text: 'Bought the gift set for my wife and she was thrilled. Beautiful packaging and the candles smell divine. Will order again!',
    rating: 5,
  },
  {
    name: 'Ananya Patel',
    location: 'Bangalore',
    text: 'I\'ve tried many candle brands but Anovia stands out. The hand-poured quality is noticeable and the scents are so soothing.',
    rating: 4,
  },
];

const HomePage: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addToCart } = useCart();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const response = await getProducts(1, 6);
        setFeaturedProducts(response.items);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      toast.success('Thank you for subscribing!');
      setNewsletterEmail('');
    }
  };

  return (
    <div className="bg-warm-50">
      {/* ════════════════ HERO SECTION ════════════════ */}
      <section className="relative overflow-hidden bg-primary-950">
        {/* Ambient glow effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-accent-500/5 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-accent-400/5 blur-3xl" />
        </div>

        <div className="container-custom relative z-10 py-24 md:py-32 lg:py-40">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="text-center md:text-left animate-fadeIn">
              <p className="text-xs uppercase tracking-[0.3em] text-accent-500 mb-6 font-medium">
                Handcrafted Luxury
              </p>
              <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-8 leading-[1.1]">
                Illuminate Your
                <br />
                <span className="text-gradient">Moments</span>
              </h1>
              <p className="text-lg text-primary-300 mb-10 max-w-lg mx-auto md:mx-0 leading-relaxed">
                Premium soy wax candles, meticulously hand-poured with captivating fragrances. 
                Transform any space into a sanctuary of warmth.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Link to={ROUTES.SHOP}>
                  <Button variant="accent" size="lg">
                    Shop Collection
                    <ArrowRight size={18} />
                  </Button>
                </Link>
                <Link to={ROUTES.SHOP}>
                  <Button variant="secondary" size="lg" className="bg-transparent! border-primary-600! text-primary-200! hover:bg-primary-900! hover:text-white!">
                    Explore Scents
                  </Button>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="mt-12 flex items-center gap-8 justify-center md:justify-start text-xs uppercase tracking-[0.15em] text-primary-500">
                <div className="flex items-center gap-2">
                  <Truck size={14} className="text-accent-600" />
                  <span>Free Shipping ₹1,499+</span>
                </div>
                <div className="flex items-center gap-2">
                  <Leaf size={14} className="text-accent-600" />
                  <span>100% Natural</span>
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="relative animate-slideUp">
              <div className="relative aspect-square max-w-lg mx-auto flex items-center justify-center">
                {/* Glowing ring */}
                <div className="absolute inset-8 rounded-full border border-accent-500/20 animate-glow" />
                <div className="absolute inset-16 rounded-full border border-accent-400/10" />
                
                {/* Central Icon */}
                <div className="relative z-10 text-center">
                  <div className="inline-flex items-center justify-center w-32 h-32 md:w-40 md:h-40 rounded-full bg-primary-900/80 border border-accent-500/30 shadow-2xl shadow-accent-500/10 mb-6">
                    <Flame size={60} className="text-accent-500" />
                  </div>
                  <p className="font-serif text-3xl font-bold text-white">Anovia</p>
                  <p className="text-xs uppercase tracking-[0.3em] text-accent-500 mt-2">Luxury Candles</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-linear-to-t from-warm-50 to-transparent" />
      </section>

      {/* ════════════════ USP / FEATURES BAR ════════════════ */}
      <section className="py-16 bg-warm-50">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {[
              { icon: <Leaf size={24} />, title: 'Natural Soy Wax', desc: 'Clean-burning & eco-friendly' },
              { icon: <Flame size={24} />, title: 'Hand-Poured', desc: 'Crafted with care, every time' },
              { icon: <Truck size={24} />, title: 'Free Delivery', desc: 'On orders above ₹1,499' },
              { icon: <ShieldCheck size={24} />, title: 'Premium Quality', desc: 'Satisfaction guaranteed' },
            ].map((feature) => (
              <div key={feature.title} className="text-center group">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-accent-500/30 text-accent-600 mb-4 group-hover:bg-accent-500/10 transition-all duration-300">
                  {feature.icon}
                </div>
                <h3 className="font-medium text-primary-900 text-sm tracking-wide">{feature.title}</h3>
                <p className="text-xs text-primary-500 mt-1">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════ SHOP BY CATEGORY ════════════════ */}
      <section className="py-20 md:py-24 bg-warm-50">
        <div className="container-custom">
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-[0.3em] text-accent-600 mb-3">Browse</p>
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-primary-900 mb-4">
              Shop by Category
            </h2>
            <div className="elegant-divider mt-4" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
            {PRODUCT_CATEGORIES.map((category) => (
              <Link
                key={category}
                to={`${ROUTES.SHOP}?category=${encodeURIComponent(category)}`}
                className="group flex flex-col items-center p-6 bg-white rounded-2xl border border-warm-200 hover:border-accent-400/50 hover:shadow-lg hover:shadow-accent-500/5 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-full bg-primary-950 flex items-center justify-center text-accent-500 group-hover:bg-primary-900 transition-all duration-300 mb-4">
                  {categoryIcons[category] || <Flame size={28} />}
                </div>
                <span className="text-sm font-medium text-primary-700 group-hover:text-primary-900 text-center transition-colors">
                  {category}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════ FEATURED PRODUCTS ════════════════ */}
      <section className="py-20 md:py-24 bg-white">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-14">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-accent-600 mb-3">Curated</p>
              <h2 className="font-serif text-3xl md:text-5xl font-bold text-primary-900">
                Featured Collection
              </h2>
            </div>
            <Link
              to={ROUTES.SHOP}
              className="hidden md:inline-flex items-center gap-2 text-sm uppercase tracking-[0.15em] text-accent-600 hover:text-accent-500 font-medium transition-colors"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardBody className="p-0">
                    <div className="h-64 bg-warm-100 rounded-t-xl animate-pulse" />
                    <div className="p-6 space-y-3">
                      <div className="h-4 bg-warm-100 rounded w-3/4 animate-pulse" />
                      <div className="h-3 bg-warm-100 rounded w-full animate-pulse" />
                      <div className="h-3 bg-warm-100 rounded w-1/2 animate-pulse" />
                      <div className="h-10 bg-warm-100 rounded animate-pulse" />
                    </div>
                  </CardBody>
                </Card>
              ))
            ) : featuredProducts.length > 0 ? (
              featuredProducts.map((product) => (
                <Link to={`/product/${product.id}`} key={product.id} className="group">
                  <div className="bg-white rounded-2xl border border-warm-200 overflow-hidden hover:shadow-xl hover:shadow-primary-900/5 transition-all duration-500">
                      {/* Product Image */}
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

                        {/* Quick add button */}
                        <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                          <button
                            onClick={(e) => handleAddToCart(e, product)}
                            disabled={product.stock === 0}
                            className="inline-flex items-center gap-2 bg-primary-950 text-accent-400 px-5 py-2.5 rounded-full shadow-lg text-xs font-semibold uppercase tracking-wider hover:bg-accent-500 hover:text-primary-950 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <ShoppingCart size={14} />
                            Add to Cart
                          </button>
                        </div>
                      </div>

                      {/* Product Info */}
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
                          <span className="text-xs text-primary-400">
                            ({product.reviewCount || 0})
                          </span>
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
              ))
            ) : (
              <div className="col-span-full text-center py-20">
                <Flame size={48} className="mx-auto text-primary-200 mb-4" />
                <p className="text-primary-600 text-lg font-serif mb-2">No products yet</p>
                <p className="text-primary-400 text-sm">Products will appear here once added to the store.</p>
              </div>
            )}
          </div>

          {/* Mobile View All */}
          <div className="mt-10 text-center md:hidden">
            <Link to={ROUTES.SHOP}>
              <Button variant="secondary" size="md">
                View All Products <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════ HIGHLIGHT BANNER ════════════════ */}
      <section className="relative overflow-hidden bg-primary-950 text-white py-24 md:py-28">
        {/* Ambient glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 rounded-full bg-accent-500/5 blur-3xl" />
        </div>
        <div className="container-custom relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="text-center md:text-left">
              <p className="text-xs uppercase tracking-[0.3em] text-accent-500 mb-4">Gift with Intention</p>
              <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6 leading-tight">
                The Perfect Gift for
                <br />
                <span className="text-gradient">Every Occasion</span>
              </h2>
              <p className="text-primary-400 text-lg leading-relaxed mb-8 max-w-md mx-auto md:mx-0">
                Surprise your loved ones with handcrafted candles. Curated gift sets 
                with elegant packaging — ready to delight.
              </p>
              <Link to={`${ROUTES.SHOP}?category=${encodeURIComponent('Gift Sets')}`}>
                <Button variant="accent" size="lg">
                  <Gift size={18} />
                  Shop Gift Sets
                </Button>
              </Link>
            </div>
            <div className="flex justify-center">
              <div className="grid grid-cols-2 gap-5">
                {[
                  { value: '500+', label: 'Happy Customers' },
                  { value: '50+', label: 'Unique Scents' },
                  { value: '100%', label: 'Natural Wax' },
                  { value: '4.9★', label: 'Average Rating' },
                ].map((stat) => (
                  <div key={stat.label} className="border border-primary-800 rounded-2xl p-7 text-center hover:border-accent-500/30 transition-colors duration-300">
                    <p className="text-3xl font-serif font-bold text-accent-400">{stat.value}</p>
                    <p className="text-xs uppercase tracking-[0.15em] text-primary-500 mt-2">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════ TESTIMONIALS ════════════════ */}
      <section className="py-20 md:py-24 bg-warm-50">
        <div className="container-custom">
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-[0.3em] text-accent-600 mb-3">Testimonials</p>
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-primary-900 mb-4">
              What Our Customers Say
            </h2>
            <div className="elegant-divider mt-4" />
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="bg-white rounded-2xl p-8 border border-warm-200 hover:shadow-lg hover:shadow-primary-900/5 transition-all duration-300"
              >
                <Quote size={24} className="text-accent-500/40 mb-5" />
                <p className="text-primary-600 leading-relaxed mb-6 italic font-light">"{t.text}"</p>
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={13}
                      className={
                        i < t.rating ? 'fill-accent-500 text-accent-500' : 'text-primary-200'
                      }
                    />
                  ))}
                </div>
                <div className="border-t border-warm-200 pt-4">
                  <p className="font-semibold text-primary-900 text-sm">{t.name}</p>
                  <p className="text-xs text-primary-500 uppercase tracking-wider">{t.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════ NEWSLETTER CTA ════════════════ */}
      <section className="py-20 md:py-24 bg-white">
        <div className="container-custom">
          <div className="bg-primary-950 rounded-3xl p-10 md:p-16 lg:p-20 text-center relative overflow-hidden">
            {/* Ambient glow */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-accent-500/5 blur-3xl" />
            </div>
            
            <div className="relative z-10">
              <Sparkles size={28} className="text-accent-500 mx-auto mb-5" />
              <h2 className="font-serif text-3xl md:text-5xl font-bold text-white mb-4 text-center">
                Stay in the Glow
              </h2>
              <p className="text-primary-400 max-w-lg mx-auto mb-10 leading-relaxed">
                Subscribe for exclusive offers, early access to new scents, and candle care tips
                delivered to your inbox.
              </p>
              <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  required
                  className="flex-1 px-5 py-3.5 rounded-full bg-primary-900 border border-primary-700 text-white placeholder-primary-500 focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500/50 text-sm"
                />
                <Button variant="accent" size="md" type="submit">
                  Subscribe
                </Button>
              </form>
              <p className="text-[11px] text-primary-600 mt-5 uppercase tracking-wider">No spam, ever. Unsubscribe anytime.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
