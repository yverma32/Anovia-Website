import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ChevronRight,
  MapPin,
  CreditCard,
  ShoppingBag,
  Truck,
  Shield,
  Tag,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Plus,
  LogIn,
  UserPlus,
} from 'lucide-react';
import {
  ROUTES,
  APP_NAME,
  RAZORPAY_KEY_ID,
  SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  TAX_PERCENTAGE,
} from '../constants';
import { useCart, useAuth } from '../hooks';
import { formatCurrency } from '../utils/helpers';
import { createOrder } from '../services/orders/orderService';
import toast from 'react-hot-toast';
import type { OrderAddress } from '../types';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry',
];

type CheckoutStep = 'address' | 'review' | 'payment';

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const {
    items,
    totalItems,
    subtotal,
    tax,
    clearCart,
  } = useCart();

  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const grandTotal = subtotal + tax + shippingCost;

  const [step, setStep] = useState<CheckoutStep>('address');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof OrderAddress, string>>>({});
  const paymentCompleteRef = React.useRef(false);

  // Saved addresses from localStorage
  const [savedAddresses, setSavedAddresses] = useState<OrderAddress[]>([]);
  const [addressMode, setAddressMode] = useState<'pick' | 'new'>('new');
  const [selectedSavedIdx, setSelectedSavedIdx] = useState<number | null>(null);

  const [address, setAddress] = useState<OrderAddress>({
    fullName: user?.displayName || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
  });

  // Redirect if cart is empty (but not after successful payment)
  useEffect(() => {
    if (items.length === 0 && !paymentCompleteRef.current) {
      navigate(ROUTES.CART);
    }
  }, [items, navigate]);

  // Load saved addresses
  useEffect(() => {
    try {
      const raw = localStorage.getItem('anovia-saved-addresses');
      const addrs: OrderAddress[] = raw ? JSON.parse(raw) : [];
      setSavedAddresses(addrs);
      if (addrs.length > 0) {
        setAddressMode('pick');
        setSelectedSavedIdx(0);
        setAddress(addrs[0]);
      }
    } catch {
      // ignore
    }
  }, []);

  // Pre-fill user data
  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.displayName || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  const updateField = (field: keyof OrderAddress, value: string) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateAddress = (): boolean => {
    const newErrors: Partial<Record<keyof OrderAddress, string>> = {};

    if (!address.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!address.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email))
      newErrors.email = 'Invalid email address';
    if (!address.phone.trim()) newErrors.phone = 'Phone number is required';
    else if (!/^[6-9]\d{9}$/.test(address.phone.replace(/\D/g, '')))
      newErrors.phone = 'Enter a valid 10-digit phone number';
    if (!address.address.trim()) newErrors.address = 'Address is required';
    if (!address.city.trim()) newErrors.city = 'City is required';
    if (!address.state) newErrors.state = 'State is required';
    if (!address.zipCode.trim()) newErrors.zipCode = 'PIN code is required';
    else if (!/^\d{6}$/.test(address.zipCode))
      newErrors.zipCode = 'Enter a valid 6-digit PIN code';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddressContinue = () => {
    if (validateAddress()) {
      setStep('review');
      window.scrollTo(0, 0);
    }
  };

  const handlePayment = async () => {
    if (!window.Razorpay) {
      toast.error('Payment gateway not loaded. Please refresh and try again.');
      return;
    }

    setIsProcessing(true);

    try {
      // Build order data (but don't save to Firestore yet)
      const orderData = {
        userId: user?.uid,
        email: address.email,
        items: items.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.discountedPrice || item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        shippingAddress: address,
        subtotal,
        tax,
        shippingCost,
        discount: items.reduce(
          (acc, i) => acc + (i.discountedPrice ? (i.price - i.discountedPrice) * i.quantity : 0),
          0
        ),
        total: grandTotal,
      };

      // Open Razorpay checkout
      const options: RazorpayOptions = {
        key: RAZORPAY_KEY_ID,
        amount: Math.round(grandTotal * 100), // Razorpay expects paise
        currency: 'INR',
        name: APP_NAME,
        description: 'Anovia Candles Order',
        prefill: {
          name: address.fullName,
          email: address.email,
          contact: address.phone,
        },
        theme: {
          color: '#0d0d12',
        },
        handler: async (response) => {
          // Payment successful — NOW create order in Firestore
          try {
            const orderId = await createOrder({
              ...orderData,
              paymentId: response.razorpay_payment_id,
              paymentSignature: response.razorpay_signature,
              paymentStatus: 'completed',
              orderStatus: 'placed',
            });

            toast.success(`Order #${orderId.slice(-8).toUpperCase()} placed!`);
            paymentCompleteRef.current = true;
            clearCart();
            navigate(ROUTES.ACCOUNT.ORDERS, { replace: true });
          } catch {
            toast.error('Payment succeeded but order saving failed. Please contact support.');
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            toast.error('Payment cancelled');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Failed to initiate payment. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) return null;

  const steps: { key: CheckoutStep; label: string; icon: React.ReactNode }[] = [
    { key: 'address', label: 'Shipping', icon: <MapPin size={16} /> },
    { key: 'review', label: 'Review', icon: <ShoppingBag size={16} /> },
    { key: 'payment', label: 'Payment', icon: <CreditCard size={16} /> },
  ];

  const stepIndex = steps.findIndex((s) => s.key === step);

  return (
    <div className="min-h-screen bg-warm-50">
      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-primary-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-primary-400">
            <Link to={ROUTES.HOME} className="hover:text-accent-600 transition-colors">Home</Link>
            <ChevronRight size={14} />
            <Link to={ROUTES.CART} className="hover:text-accent-600 transition-colors">Cart</Link>
            <ChevronRight size={14} />
            <span className="text-primary-700 font-medium">Checkout</span>
          </nav>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* ── Auth Gate ── */}
        {!isAuthenticated ? (
          <div className="max-w-md mx-auto text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-100 mb-6">
              <LogIn size={36} className="text-primary-400" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-primary-900 mb-3">
              Sign in to continue
            </h2>
            <p className="text-primary-500 mb-8">
              Please sign in or create an account to place your order. This helps us track your order and keep your information secure.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to={`${ROUTES.AUTH.LOGIN}?redirect=${encodeURIComponent(ROUTES.CHECKOUT)}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm transition-all"
              >
                <LogIn size={18} />
                Sign In
              </Link>
              <Link
                to={`${ROUTES.AUTH.SIGNUP}?redirect=${encodeURIComponent(ROUTES.CHECKOUT)}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-primary-200 hover:border-primary-300 text-primary-700 rounded-full font-semibold text-sm transition-all"
              >
                <UserPlus size={18} />
                Create Account
              </Link>
            </div>
          </div>
        ) : (
        <>
        {/* ── Step Indicator ── */}
        <div className="flex items-center justify-center mb-10">
          {steps.map((s, i) => (
            <React.Fragment key={s.key}>
              <button
                onClick={() => {
                  if (i < stepIndex) setStep(s.key);
                }}
                disabled={i > stepIndex}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  i === stepIndex
                    ? 'bg-primary-900 text-white shadow-md'
                    : i < stepIndex
                    ? 'bg-green-100 text-green-700 cursor-pointer hover:bg-green-200'
                    : 'bg-primary-100 text-primary-400 cursor-default'
                }`}
              >
                {i < stepIndex ? <CheckCircle size={16} /> : s.icon}
                <span className="hidden sm:inline">{s.label}</span>
              </button>
              {i < steps.length - 1 && (
                <div
                  className={`w-12 sm:w-20 h-0.5 mx-1 ${
                    i < stepIndex ? 'bg-green-300' : 'bg-primary-200'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* ── Left Column ── */}
          <div className="lg:col-span-2">
            {/* ═══ STEP 1: Address ═══ */}
            {step === 'address' && (
              <div className="bg-white rounded-xl border border-primary-100 p-6 sm:p-8">
                <h2 className="font-serif text-xl font-bold text-primary-900 mb-6 flex items-center gap-2">
                  <MapPin size={20} className="text-accent-600" />
                  Shipping Address
                </h2>

                {/* ── Saved Address Picker ── */}
                {savedAddresses.length > 0 && (
                  <div className="mb-6">
                    <p className="text-sm font-medium text-primary-600 mb-3">Choose a saved address or enter a new one</p>
                    <div className="space-y-2">
                      {savedAddresses.map((sa, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setAddressMode('pick');
                            setSelectedSavedIdx(idx);
                            setAddress({ ...sa });
                            setErrors({});
                          }}
                          className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                            addressMode === 'pick' && selectedSavedIdx === idx
                              ? 'border-accent-500 bg-accent-50/40 ring-1 ring-accent-300'
                              : 'border-primary-100 hover:border-primary-200 bg-white'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                              addressMode === 'pick' && selectedSavedIdx === idx
                                ? 'border-accent-500'
                                : 'border-primary-300'
                            }`}>
                              {addressMode === 'pick' && selectedSavedIdx === idx && (
                                <div className="w-2 h-2 rounded-full bg-accent-500" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-primary-900">{sa.fullName}</p>
                              <p className="text-xs text-primary-500 mt-0.5">
                                {sa.address}, {sa.city}, {sa.state} — {sa.zipCode}
                              </p>
                              <p className="text-xs text-primary-400 mt-0.5">{sa.phone}</p>
                            </div>
                          </div>
                        </button>
                      ))}

                      {/* Enter new address option */}
                      <button
                        type="button"
                        onClick={() => {
                          setAddressMode('new');
                          setSelectedSavedIdx(null);
                          setAddress({
                            fullName: user?.displayName || '',
                            email: user?.email || '',
                            phone: '',
                            address: '',
                            city: '',
                            state: '',
                            zipCode: '',
                            country: 'India',
                          });
                          setErrors({});
                        }}
                        className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                          addressMode === 'new'
                            ? 'border-accent-500 bg-accent-50/40 ring-1 ring-accent-300'
                            : 'border-primary-100 hover:border-primary-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                            addressMode === 'new' ? 'border-accent-500' : 'border-primary-300'
                          }`}>
                            {addressMode === 'new' && (
                              <div className="w-2 h-2 rounded-full bg-accent-500" />
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-sm font-semibold text-primary-700">
                            <Plus size={14} />
                            Enter a new address
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* If a saved address is selected, show continue button directly */}
                    {addressMode === 'pick' && selectedSavedIdx !== null && (
                      <div className="mt-6 flex justify-end">
                        <button
                          onClick={handleAddressContinue}
                          className="flex items-center gap-2 px-8 py-3 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all shadow-lg shadow-primary-900/20"
                        >
                          Continue to Review
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    )}

                    {addressMode === 'new' && (
                      <div className="mt-6 pt-6 border-t border-primary-100" />
                    )}
                  </div>
                )}

                {/* ── Address Form (shown when no saved addresses or 'new' selected) ── */}
                {(savedAddresses.length === 0 || addressMode === 'new') && (
                <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-primary-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={address.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="John Doe"
                      className={`w-full px-4 py-3 rounded-lg border text-sm text-primary-900 placeholder:text-primary-300 bg-warm-50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        errors.fullName
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-primary-200 focus:ring-accent-200 focus:border-accent-400'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                        <AlertTriangle size={12} /> {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-1.5">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={address.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="john@example.com"
                      className={`w-full px-4 py-3 rounded-lg border text-sm text-primary-900 placeholder:text-primary-300 bg-warm-50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        errors.email
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-primary-200 focus:ring-accent-200 focus:border-accent-400'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                        <AlertTriangle size={12} /> {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={address.phone}
                      onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="9876543210"
                      className={`w-full px-4 py-3 rounded-lg border text-sm text-primary-900 placeholder:text-primary-300 bg-warm-50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        errors.phone
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-primary-200 focus:ring-accent-200 focus:border-accent-400'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                        <AlertTriangle size={12} /> {errors.phone}
                      </p>
                    )}
                  </div>

                  {/* Address */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-primary-700 mb-1.5">
                      Street Address *
                    </label>
                    <textarea
                      value={address.address}
                      onChange={(e) => updateField('address', e.target.value)}
                      placeholder="House no., street, area, landmark"
                      rows={3}
                      className={`w-full px-4 py-3 rounded-lg border text-sm text-primary-900 placeholder:text-primary-300 bg-warm-50 focus:bg-white focus:outline-none focus:ring-2 transition-all resize-none ${
                        errors.address
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-primary-200 focus:ring-accent-200 focus:border-accent-400'
                      }`}
                    />
                    {errors.address && (
                      <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                        <AlertTriangle size={12} /> {errors.address}
                      </p>
                    )}
                  </div>

                  {/* City */}
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-1.5">
                      City *
                    </label>
                    <input
                      type="text"
                      value={address.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="Mumbai"
                      className={`w-full px-4 py-3 rounded-lg border text-sm text-primary-900 placeholder:text-primary-300 bg-warm-50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        errors.city
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-primary-200 focus:ring-accent-200 focus:border-accent-400'
                      }`}
                    />
                    {errors.city && (
                      <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                        <AlertTriangle size={12} /> {errors.city}
                      </p>
                    )}
                  </div>

                  {/* State */}
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-1.5">
                      State *
                    </label>
                    <select
                      value={address.state}
                      onChange={(e) => updateField('state', e.target.value)}
                      className={`w-full px-4 py-3 rounded-lg border text-sm text-primary-900 bg-warm-50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        errors.state
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-primary-200 focus:ring-accent-200 focus:border-accent-400'
                      } ${!address.state ? 'text-primary-300' : ''}`}
                    >
                      <option value="">Select state</option>
                      {INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {errors.state && (
                      <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                        <AlertTriangle size={12} /> {errors.state}
                      </p>
                    )}
                  </div>

                  {/* PIN Code */}
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-1.5">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      value={address.zipCode}
                      onChange={(e) => updateField('zipCode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="400001"
                      className={`w-full px-4 py-3 rounded-lg border text-sm text-primary-900 placeholder:text-primary-300 bg-warm-50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        errors.zipCode
                          ? 'border-red-300 focus:ring-red-200'
                          : 'border-primary-200 focus:ring-accent-200 focus:border-accent-400'
                      }`}
                    />
                    {errors.zipCode && (
                      <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                        <AlertTriangle size={12} /> {errors.zipCode}
                      </p>
                    )}
                  </div>

                  {/* Country (disabled) */}
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-1.5">
                      Country
                    </label>
                    <input
                      type="text"
                      value="India"
                      disabled
                      className="w-full px-4 py-3 rounded-lg border border-primary-200 text-sm text-primary-500 bg-primary-50 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    onClick={handleAddressContinue}
                    className="flex items-center gap-2 px-8 py-3 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all shadow-lg shadow-primary-900/20"
                  >
                    Continue to Review
                    <ChevronRight size={16} />
                  </button>
                </div>
                </>
                )}
              </div>
            )}

            {/* ═══ STEP 2: Review ═══ */}
            {step === 'review' && (
              <div className="space-y-6">
                {/* Shipping Address Summary */}
                <div className="bg-white rounded-xl border border-primary-100 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-serif text-lg font-bold text-primary-900 flex items-center gap-2">
                      <MapPin size={18} className="text-accent-600" />
                      Shipping To
                    </h3>
                    <button
                      onClick={() => setStep('address')}
                      className="text-sm font-medium text-accent-600 hover:text-accent-700 transition-colors"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="text-sm text-primary-600 space-y-0.5">
                    <p className="font-semibold text-primary-900">{address.fullName}</p>
                    <p>{address.address}</p>
                    <p>{address.city}, {address.state} — {address.zipCode}</p>
                    <p>{address.phone} · {address.email}</p>
                  </div>
                </div>

                {/* Order Items */}
                <div className="bg-white rounded-xl border border-primary-100 p-6">
                  <h3 className="font-serif text-lg font-bold text-primary-900 mb-4 flex items-center gap-2">
                    <ShoppingBag size={18} className="text-accent-600" />
                    Order Items ({totalItems})
                  </h3>
                  <div className="divide-y divide-primary-100">
                    {items.map((item) => {
                      const effPrice = item.discountedPrice || item.price;
                      return (
                        <div key={item.productId} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                          <div className="w-16 h-16 rounded-lg overflow-hidden bg-primary-50 flex-shrink-0">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-primary-900 line-clamp-1">{item.name}</p>
                            <p className="text-xs text-primary-400 mt-0.5">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-sm font-bold text-primary-900 flex-shrink-0">
                            {formatCurrency(effPrice * item.quantity)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={() => setStep('address')}
                    className="text-sm font-medium text-primary-500 hover:text-accent-600 transition-colors"
                  >
                    ← Back to Address
                  </button>
                  <button
                    onClick={() => {
                      setStep('payment');
                      window.scrollTo(0, 0);
                    }}
                    className="flex items-center gap-2 px-8 py-3 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all shadow-lg shadow-primary-900/20"
                  >
                    Continue to Payment
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* ═══ STEP 3: Payment ═══ */}
            {step === 'payment' && (
              <div className="space-y-6">
                {/* Summary cards */}
                <div className="bg-white rounded-xl border border-primary-100 p-6">
                  <h3 className="font-serif text-lg font-bold text-primary-900 mb-4 flex items-center gap-2">
                    <CreditCard size={18} className="text-accent-600" />
                    Payment
                  </h3>
                  <p className="text-sm text-primary-500 mb-6">
                    You'll be redirected to Razorpay's secure checkout. Supports UPI, cards, net banking, and wallets.
                  </p>

                  {/* Payment methods visual */}
                  <div className="flex flex-wrap gap-3 mb-6">
                    {['UPI', 'Cards', 'Net Banking', 'Wallets'].map((method) => (
                      <span
                        key={method}
                        className="text-xs font-medium text-primary-600 bg-primary-50 px-3 py-1.5 rounded-full border border-primary-100"
                      >
                        {method}
                      </span>
                    ))}
                  </div>

                  <div className="bg-accent-50 border border-accent-100 rounded-lg p-4 text-sm text-accent-700 flex items-start gap-2">
                    <Shield size={16} className="flex-shrink-0 mt-0.5" />
                    <p>
                      Your payment is secured by Razorpay with 256-bit SSL encryption. We never store your card details.
                    </p>
                  </div>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={() => setStep('review')}
                    className="text-sm font-medium text-primary-500 hover:text-accent-600 transition-colors"
                  >
                    ← Back to Review
                  </button>
                  <button
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-10 py-3.5 bg-green-600 hover:bg-green-700 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all shadow-lg shadow-green-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Pay {formatCurrency(grandTotal)}
                        <CreditCard size={16} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Right Column — Order Summary ── */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-primary-100 sticky top-24 overflow-hidden">
              <div className="px-6 py-4 border-b border-primary-100 bg-primary-50/50">
                <h2 className="font-serif text-lg font-bold text-primary-900">Order Summary</h2>
              </div>

              <div className="p-6 space-y-3">
                {/* Mini item list */}
                <div className="space-y-2 pb-3 border-b border-primary-100">
                  {items.map((item) => (
                    <div key={item.productId} className="flex justify-between text-sm">
                      <span className="text-primary-500 truncate max-w-[180px]">
                        {item.name} × {item.quantity}
                      </span>
                      <span className="text-primary-700 font-medium flex-shrink-0 ml-2">
                        {formatCurrency((item.discountedPrice || item.price) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-primary-500">Subtotal</span>
                  <span className="font-medium text-primary-800">{formatCurrency(subtotal)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-primary-500">Shipping</span>
                  {shippingCost === 0 ? (
                    <span className="font-medium text-green-600">Free</span>
                  ) : (
                    <span className="font-medium text-primary-800">{formatCurrency(shippingCost)}</span>
                  )}
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-primary-500">GST ({TAX_PERCENTAGE}%)</span>
                  <span className="font-medium text-primary-800">{formatCurrency(tax)}</span>
                </div>

                {/* Savings */}
                {items.some((i) => i.discountedPrice) && (
                  <div className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 rounded-lg px-3 py-2 border border-green-100">
                    <Tag size={12} />
                    <span>
                      Saving{' '}
                      <strong>
                        {formatCurrency(
                          items.reduce(
                            (acc, i) =>
                              acc + (i.discountedPrice ? (i.price - i.discountedPrice) * i.quantity : 0),
                            0
                          )
                        )}
                      </strong>
                    </span>
                  </div>
                )}

                <div className="border-t border-primary-100 pt-3">
                  <div className="flex justify-between">
                    <span className="font-semibold text-primary-900">Total</span>
                    <span className="text-xl font-bold text-primary-900">
                      {formatCurrency(grandTotal)}
                    </span>
                  </div>
                </div>

                {/* Trust */}
                <div className="pt-3 flex flex-col gap-2 text-xs text-primary-400">
                  <div className="flex items-center gap-2">
                    <Truck size={13} className="text-accent-600" />
                    <span>Estimated delivery: 3-5 business days</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield size={13} className="text-accent-600" />
                    <span>Secure payment via Razorpay</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
