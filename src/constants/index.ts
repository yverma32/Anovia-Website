// App constants
export const APP_NAME = 'Anovia Candles';
export const APP_DESCRIPTION = 'Luxury handmade candles with premium quality scents';
export const APP_URL = import.meta.env.VITE_APP_URL || 'http://localhost:5173';

// Razorpay
export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || '';
export const TAX_PERCENTAGE = 18; // GST

// Shipping
export const SHIPPING_COST = 50;
export const FREE_SHIPPING_THRESHOLD = 1499;

// Pagination
export const DEFAULT_PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 20;

// Product categories
export const PRODUCT_CATEGORIES = [
  'Scented Candles',
  'Luxury Candles',
  'Home Fragrance',
  'Aromatherapy',
  'Seasonal',
  'Gift Sets',
];

// Order statuses
export const ORDER_STATUSES = [
  { value: 'placed', label: 'Order Placed', color: 'blue' },
  { value: 'processing', label: 'Processing', color: 'yellow' },
  { value: 'shipped', label: 'Shipped', color: 'purple' },
  { value: 'delivered', label: 'Delivered', color: 'green' },
  { value: 'cancelled', label: 'Cancelled', color: 'red' },
];

// Payment statuses
export const PAYMENT_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'yellow' },
  { value: 'completed', label: 'Completed', color: 'green' },
  { value: 'failed', label: 'Failed', color: 'red' },
];

// Validation rules
export const VALIDATION_RULES = {
  PASSWORD_MIN_LENGTH: 8,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
  ADDRESS_MIN_LENGTH: 5,
  ADDRESS_MAX_LENGTH: 200,
};

// Routes
export const ROUTES = {
  HOME: '/',
  SHOP: '/shop',
  ABOUT: '/about',
  CUSTOMER_SERVICE: '/customer-service',
  PRODUCT_DETAIL: '/product/:id',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDER_CONFIRMATION: '/order-confirmation/:id',
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    PRODUCTS: '/admin/products',
    PRODUCT_CREATE: '/admin/products/create',
    PRODUCT_EDIT: '/admin/products/:id/edit',
    ORDERS: '/admin/orders',
    ORDER_DETAIL: '/admin/orders/:id',
  },
  ACCOUNT: {
    PROFILE: '/account/profile',
    ORDERS: '/account/orders',
    ORDER_DETAIL: '/account/orders/:id',
    WISHLIST: '/account/wishlist',
  },
};

// Toast messages
export const TOAST_MESSAGES = {
  PRODUCT_ADDED: 'Product added to cart',
  PRODUCT_REMOVED: 'Product removed from cart',
  CART_CLEARED: 'Cart cleared',
  WISHLIST_ADDED: 'Added to wishlist',
  WISHLIST_REMOVED: 'Removed from wishlist',
  LOGIN_SUCCESS: 'Logged in successfully',
  LOGOUT_SUCCESS: 'Logged out successfully',
  SIGNUP_SUCCESS: 'Account created successfully',
  ORDER_SUCCESS: 'Order placed successfully',
  PAYMENT_SUCCESS: 'Payment successful',
  PAYMENT_FAILED: 'Payment failed',
  ERROR_GENERIC: 'Something went wrong. Please try again.',
};

// Image sizes
export const IMAGE_SIZES = {
  THUMBNAIL: 'w-20 h-20',
  PRODUCT_GRID: 'w-full h-64',
  PRODUCT_DETAIL: 'w-full h-96',
  HERO: 'w-full h-96',
};

// Debounce delays (in milliseconds)
export const DEBOUNCE_DELAYS = {
  SEARCH: 300,
  RESIZE: 500,
  INPUT: 200,
};

// Animation durations
export const ANIMATION_DURATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 600,
};

// Local storage keys
export const STORAGE_KEYS = {
  CART: 'anovia-cart',
  WISHLIST: 'anovia-wishlist',
  AUTH: 'anovia-auth',
  THEME: 'anovia-theme',
  USER_PREFERENCES: 'anovia-preferences',
};

// Social links
export const SOCIAL_LINKS = {
  INSTAGRAM: 'https://instagram.com/anoviacandles',
  FACEBOOK: 'https://facebook.com/anoviacandles',
  TWITTER: 'https://twitter.com/anoviacandles',
  PINTEREST: 'https://pinterest.com/anoviacandles',
};

// Contact information
export const CONTACT_INFO = {
  EMAIL: 'hello@anoviacandles.com',
  PHONE: '+91-XXXXXXXXXX',
  ADDRESS: 'Anovia Candles, [City], [State], [Postal Code], India',
};

// Testimonials
export const TESTIMONIALS = [
  {
    id: '1',
    text: 'The quality of these candles is exceptional. The scents are so luxurious and long-lasting!',
    author: 'Sarah Johnson',
    rating: 5,
  },
  {
    id: '2',
    text: 'I love the packaging and the candles smell amazing. Definitely recommending to friends.',
    author: 'Emily Davis',
    rating: 5,
  },
  {
    id: '3',
    text: 'Best purchase ever. The burn time is exactly as described and the scent is divine.',
    author: 'Michael Chen',
    rating: 5,
  },
];
