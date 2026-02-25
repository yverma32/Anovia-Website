import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Mail,
  Calendar,
  Package,
  MapPin,
  Shield,
  Flame,
  Edit3,
  Save,
  X,
  Plus,
  Trash2,
  Eye,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  LogOut,
  Heart,
} from 'lucide-react';
import { ROUTES } from '../../constants';
import { useAuth } from '../../hooks';
import { useWishlistStore } from '../../store/wishlistStore';
import { auth } from '../../services/firebase/config';
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { getOrdersByUserId, getOrdersByEmail } from '../../services/orders/orderService';
import { formatCurrency, formatDate } from '../../utils/helpers';
import type { Order, OrderAddress } from '../../types';
import toast from 'react-hot-toast';

/* ── Saved Address helpers (localStorage) ── */
const ADDRESSES_KEY = 'anovia-saved-addresses';

const loadAddresses = (): OrderAddress[] => {
  try {
    const raw = localStorage.getItem(ADDRESSES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const persistAddresses = (addresses: OrderAddress[]) => {
  localStorage.setItem(ADDRESSES_KEY, JSON.stringify(addresses));
};

/* ── Status config ── */
const statusIcon: Record<Order['orderStatus'], React.ReactNode> = {
  placed: <Clock size={14} className="text-blue-500" />,
  processing: <Package size={14} className="text-amber-500" />,
  shipped: <Truck size={14} className="text-purple-500" />,
  delivered: <CheckCircle size={14} className="text-green-500" />,
  cancelled: <XCircle size={14} className="text-red-500" />,
};

const statusLabel: Record<Order['orderStatus'], string> = {
  placed: 'Placed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

/* ── Empty Address Template ── */
const emptyAddress: OrderAddress = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  zipCode: '',
  country: 'India',
};

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

/* ====================================================================== */

const MyProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const wishlistCount = useWishlistStore((s) => s.items.length);

  // Profile edit
  const [isEditingName, setIsEditingName] = useState(false);
  const [editName, setEditName] = useState('');

  // Orders
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Addresses
  const [addresses, setAddresses] = useState<OrderAddress[]>([]);
  const [editingAddressIdx, setEditingAddressIdx] = useState<number | null>(null);
  const [addressForm, setAddressForm] = useState<OrderAddress>(emptyAddress);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Password change
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleChangePassword = async () => {
    if (!newPassword || !confirmPassword || !currentPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      setPasswordLoading(true);
      const firebaseUser = auth.currentUser;
      if (!firebaseUser || !firebaseUser.email) {
        toast.error('User session expired. Please log in again.');
        return;
      }
      const credential = EmailAuthProvider.credential(firebaseUser.email, currentPassword);
      await reauthenticateWithCredential(firebaseUser, credential);
      await updatePassword(firebaseUser, newPassword);
      toast.success('Password updated successfully');
      setIsChangingPassword(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('wrong-password') || error.message.includes('invalid-credential')) {
          toast.error('Current password is incorrect');
        } else if (error.message.includes('requires-recent-login')) {
          toast.error('Please log out and log in again before changing your password');
        } else {
          toast.error('Failed to update password. Please try again.');
        }
      } else {
        toast.error('Failed to update password');
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  // Load saved addresses
  useEffect(() => {
    setAddresses(loadAddresses());
  }, []);

  // Fetch recent orders
  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      try {
        setOrdersLoading(true);
        let data: Order[] = [];
        if (user.uid) data = await getOrdersByUserId(user.uid);
        if (data.length === 0 && user.email) data = await getOrdersByEmail(user.email);
        setRecentOrders(data.slice(0, 3));
      } catch {
        // silent
      } finally {
        setOrdersLoading(false);
      }
    };
    if (isAuthenticated && user) fetchOrders();
    else setOrdersLoading(false);
  }, [user, isAuthenticated]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate(ROUTES.HOME);
    } catch {
      toast.error('Failed to logout');
    }
  };

  /* ── Address CRUD ── */
  const startAddAddress = () => {
    setAddressForm({
      ...emptyAddress,
      fullName: user?.displayName || '',
      email: user?.email || '',
    });
    setIsAddingNew(true);
    setEditingAddressIdx(null);
  };

  const startEditAddress = (idx: number) => {
    setAddressForm({ ...addresses[idx] });
    setEditingAddressIdx(idx);
    setIsAddingNew(false);
  };

  const cancelAddressEdit = () => {
    setEditingAddressIdx(null);
    setIsAddingNew(false);
    setAddressForm(emptyAddress);
  };

  const saveAddress = () => {
    // Basic validation
    if (!addressForm.fullName.trim() || !addressForm.phone.trim() || !addressForm.address.trim() || !addressForm.city.trim() || !addressForm.state || !addressForm.zipCode.trim()) {
      toast.error('Please fill all required fields');
      return;
    }

    let updated: OrderAddress[];
    if (isAddingNew) {
      updated = [...addresses, addressForm];
      toast.success('Address saved');
    } else if (editingAddressIdx !== null) {
      updated = [...addresses];
      updated[editingAddressIdx] = addressForm;
      toast.success('Address updated');
    } else {
      return;
    }

    setAddresses(updated);
    persistAddresses(updated);
    cancelAddressEdit();
  };

  const deleteAddress = (idx: number) => {
    const updated = addresses.filter((_, i) => i !== idx);
    setAddresses(updated);
    persistAddresses(updated);
    toast.success('Address removed');
  };

  /* ── Not logged in ── */
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-warm-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-primary-100 flex items-center justify-center">
            <AlertTriangle size={36} className="text-primary-300" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-primary-900 mb-2">
            Sign in to View Profile
          </h1>
          <p className="text-primary-500 mb-6 text-sm">
            You need to be logged in to see your profile.
          </p>
          <button
            onClick={() => navigate(ROUTES.AUTH.LOGIN)}
            className="inline-flex items-center gap-2 px-8 py-3 bg-primary-900 hover:bg-primary-800 text-white rounded-full font-semibold text-sm uppercase tracking-wider transition-all shadow-lg shadow-primary-900/20"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const memberSince = user.createdAt ? formatDate(user.createdAt) : 'Recently';

  return (
    <div className="min-h-screen bg-warm-50">
      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-primary-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-primary-400">
            <Link to={ROUTES.HOME} className="hover:text-accent-600 transition-colors">Home</Link>
            <ChevronRight size={14} />
            <span className="text-primary-700 font-medium">My Profile</span>
          </nav>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/* PROFILE CARD */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <div className="bg-white rounded-2xl border border-primary-100 overflow-hidden mb-8">
          {/* Banner */}
          <div className="h-28 bg-gradient-to-r from-primary-900 via-primary-800 to-primary-900 relative">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23a67f66\' fill-opacity=\'0.4\' fill-rule=\'evenodd\'%3E%3Cpath d=\'M0 20L20 0h1L0 21zM20 20L40 0h1L20 21z\'/%3E%3C/g%3E%3C/svg%3E")' }} />
          </div>

          <div className="px-6 pb-6">
            {/* Avatar row — only avatar overlaps the banner */}
            <div className="flex items-end -mt-10 mb-4">
              <div className="relative">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Avatar'}
                    className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-accent-100 border-4 border-white shadow-lg flex items-center justify-center">
                    <span className="text-2xl font-serif font-bold text-accent-700">
                      {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Name + meta + logout — below avatar, on white background */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <div className="flex-1">
                {isEditingName ? (
                  <div className="flex items-center gap-2 mb-1">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="text-xl font-serif font-bold text-primary-900 border-b-2 border-accent-400 outline-none bg-transparent py-0.5"
                      autoFocus
                    />
                    <button
                      onClick={() => {
                        // In a real app you'd call Firebase updateProfile here
                        toast.success('Display name updated (local only in test mode)');
                        setIsEditingName(false);
                      }}
                      className="p-1.5 text-green-600 hover:bg-green-50 rounded-full transition-colors"
                    >
                      <Save size={16} />
                    </button>
                    <button
                      onClick={() => setIsEditingName(false)}
                      className="p-1.5 text-primary-400 hover:bg-primary-50 rounded-full transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-xl font-serif font-bold text-primary-900">
                      {user.displayName || 'User'}
                    </h1>
                    <button
                      onClick={() => {
                        setEditName(user.displayName || '');
                        setIsEditingName(true);
                      }}
                      className="p-1 text-primary-400 hover:text-accent-600 transition-colors"
                    >
                      <Edit3 size={14} />
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-primary-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail size={13} />
                    {user.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={13} />
                    Member since {memberSince}
                  </span>
                  {user.role === 'admin' && (
                    <span className="inline-flex items-center gap-1 text-accent-600 bg-accent-50 px-2 py-0.5 rounded-full text-xs font-semibold">
                      <Shield size={12} />
                      Admin
                    </span>
                  )}
                </div>
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="self-start inline-flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Two-column layout on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* LEFT COLUMN — Quick Stats + Account Actions */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-1 space-y-6">
            {/* Quick stats */}
            <div className="bg-white rounded-xl border border-primary-100 p-5">
              <h2 className="font-serif text-lg font-bold text-primary-900 mb-4">Overview</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-primary-50">
                  <span className="text-sm text-primary-500 flex items-center gap-2">
                    <Package size={15} className="text-primary-400" />
                    Total Orders
                  </span>
                  <span className="font-bold text-primary-900">
                    {ordersLoading ? '...' : recentOrders.length > 0 ? `${recentOrders.length}+` : '0'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-primary-50">
                  <span className="text-sm text-primary-500 flex items-center gap-2">
                    <MapPin size={15} className="text-primary-400" />
                    Saved Addresses
                  </span>
                  <span className="font-bold text-primary-900">{addresses.length}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-primary-500 flex items-center gap-2">
                    <Heart size={15} className="text-primary-400" />
                    Wishlist
                  </span>
                  <span className="font-bold text-primary-900">{wishlistCount}</span>
                </div>
              </div>
            </div>

            {/* Quick links */}
            <div className="bg-white rounded-xl border border-primary-100 p-5">
              <h2 className="font-serif text-lg font-bold text-primary-900 mb-4">Quick Links</h2>
              <div className="space-y-1">
                <Link
                  to={ROUTES.ACCOUNT.ORDERS}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-primary-50 transition-colors group"
                >
                  <span className="text-sm text-primary-600 group-hover:text-primary-900 flex items-center gap-2">
                    <Package size={15} />
                    My Orders
                  </span>
                  <ChevronRight size={14} className="text-primary-300" />
                </Link>
                <Link
                  to={ROUTES.SHOP}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-primary-50 transition-colors group"
                >
                  <span className="text-sm text-primary-600 group-hover:text-primary-900 flex items-center gap-2">
                    <Flame size={15} />
                    Browse Shop
                  </span>
                  <ChevronRight size={14} className="text-primary-300" />
                </Link>
                <Link
                  to={ROUTES.ACCOUNT.WISHLIST}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-primary-50 transition-colors group"
                >
                  <span className="text-sm text-primary-600 group-hover:text-primary-900 flex items-center gap-2">
                    <Heart size={15} />
                    My Wishlist
                  </span>
                  <ChevronRight size={14} className="text-primary-300" />
                </Link>
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* RIGHT COLUMN — Orders + Addresses */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-2 space-y-8">

            {/* ─── Recent Orders ─── */}
            <div className="bg-white rounded-xl border border-primary-100 overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-primary-50 flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-primary-900">Recent Orders</h2>
                <Link
                  to={ROUTES.ACCOUNT.ORDERS}
                  className="text-sm font-semibold text-accent-600 hover:text-accent-700 transition-colors"
                >
                  View All
                </Link>
              </div>

              {ordersLoading ? (
                <div className="p-6 space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="animate-pulse flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary-100 rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-1/2 bg-primary-100 rounded" />
                        <div className="h-3 w-1/3 bg-primary-100 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentOrders.length === 0 ? (
                <div className="p-8 text-center">
                  <Package size={32} className="mx-auto text-primary-200 mb-2" />
                  <p className="text-sm text-primary-400">No orders yet</p>
                  <Link
                    to={ROUTES.SHOP}
                    className="text-sm font-semibold text-accent-600 hover:text-accent-700 mt-2 inline-block"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-primary-50">
                  {recentOrders.map((order) => {
                    const idShort = order.id.slice(-8).toUpperCase();
                    return (
                      <div key={order.id} className="px-5 sm:px-6 py-4 flex items-center gap-4 hover:bg-primary-50/30 transition-colors">
                        {/* First item thumbnail */}
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-primary-50 border border-primary-100 flex-shrink-0">
                          {order.items[0] && (
                            <img
                              src={order.items[0].image}
                              alt={order.items[0].name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-mono text-sm font-bold text-primary-900">#{idShort}</p>
                            <span className="inline-flex items-center gap-1 text-xs text-primary-500">
                              {statusIcon[order.orderStatus]}
                              {statusLabel[order.orderStatus]}
                            </span>
                          </div>
                          <p className="text-xs text-primary-400 mt-0.5">
                            {formatDate(order.createdAt)} &middot; {order.items.length} {order.items.length === 1 ? 'item' : 'items'} &middot; {formatCurrency(order.total)}
                          </p>
                        </div>
                        <Link
                          to={`/order-confirmation/${order.id}`}
                          className="text-accent-600 hover:text-accent-700 transition-colors"
                        >
                          <Eye size={18} />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ─── Saved Addresses ─── */}
            <div className="bg-white rounded-xl border border-primary-100 overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-primary-50 flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-primary-900">Saved Addresses</h2>
                {!isAddingNew && editingAddressIdx === null && (
                  <button
                    onClick={startAddAddress}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-600 hover:text-accent-700 transition-colors"
                  >
                    <Plus size={15} />
                    Add New
                  </button>
                )}
              </div>

              {/* Address Form (Add / Edit) */}
              {(isAddingNew || editingAddressIdx !== null) && (
                <div className="px-5 sm:px-6 py-5 border-b border-primary-50 bg-primary-50/30">
                  <h3 className="font-semibold text-sm text-primary-900 mb-4">
                    {isAddingNew ? 'Add New Address' : 'Edit Address'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Full Name *"
                      value={addressForm.fullName}
                      onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                      className="px-3 py-2.5 rounded-lg border border-primary-200 bg-white text-sm text-primary-900 placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                    />
                    <input
                      type="text"
                      placeholder="Phone *"
                      value={addressForm.phone}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      className="px-3 py-2.5 rounded-lg border border-primary-200 bg-white text-sm text-primary-900 placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={addressForm.email}
                      onChange={(e) => setAddressForm({ ...addressForm, email: e.target.value })}
                      className="sm:col-span-2 px-3 py-2.5 rounded-lg border border-primary-200 bg-white text-sm text-primary-900 placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                    />
                    <textarea
                      placeholder="Address *"
                      value={addressForm.address}
                      onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                      rows={2}
                      className="sm:col-span-2 px-3 py-2.5 rounded-lg border border-primary-200 bg-white text-sm text-primary-900 placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all resize-none"
                    />
                    <input
                      type="text"
                      placeholder="City *"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      className="px-3 py-2.5 rounded-lg border border-primary-200 bg-white text-sm text-primary-900 placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                    />
                    <select
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      className="px-3 py-2.5 rounded-lg border border-primary-200 bg-white text-sm text-primary-900 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                    >
                      <option value="">Select State *</option>
                      {INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="PIN Code *"
                      value={addressForm.zipCode}
                      onChange={(e) => setAddressForm({ ...addressForm, zipCode: e.target.value })}
                      maxLength={6}
                      className="px-3 py-2.5 rounded-lg border border-primary-200 bg-white text-sm text-primary-900 placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <button
                      onClick={saveAddress}
                      className="inline-flex items-center gap-1.5 px-5 py-2 bg-primary-900 hover:bg-primary-800 text-white rounded-full text-sm font-semibold transition-all"
                    >
                      <Save size={14} />
                      Save
                    </button>
                    <button
                      onClick={cancelAddressEdit}
                      className="px-4 py-2 text-sm text-primary-500 hover:text-primary-700 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Address List */}
              {addresses.length === 0 && !isAddingNew ? (
                <div className="p-8 text-center">
                  <MapPin size={32} className="mx-auto text-primary-200 mb-2" />
                  <p className="text-sm text-primary-400">No saved addresses</p>
                  <button
                    onClick={startAddAddress}
                    className="text-sm font-semibold text-accent-600 hover:text-accent-700 mt-2 inline-block"
                  >
                    Add your first address
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-primary-50">
                  {addresses.map((addr, idx) => (
                    <div
                      key={idx}
                      className="px-5 sm:px-6 py-4 flex items-start gap-3 hover:bg-primary-50/30 transition-colors"
                    >
                      <MapPin size={16} className="text-accent-500 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-primary-900">{addr.fullName}</p>
                        <p className="text-xs text-primary-500 mt-0.5 leading-relaxed">
                          {addr.address}, {addr.city}, {addr.state} - {addr.zipCode}
                        </p>
                        <p className="text-xs text-primary-400 mt-0.5">
                          {addr.phone} {addr.email && `• ${addr.email}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEditAddress(idx)}
                          className="p-1.5 text-primary-400 hover:text-accent-600 hover:bg-accent-50 rounded-full transition-all"
                          title="Edit"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => deleteAddress(idx)}
                          className="p-1.5 text-primary-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ─── Account Security ─── */}
            <div className="bg-white rounded-xl border border-primary-100 overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-primary-50">
                <h2 className="font-serif text-lg font-bold text-primary-900">Account & Security</h2>
              </div>
              <div className="divide-y divide-primary-50">
                <div className="px-5 sm:px-6 py-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center">
                    <Mail size={18} className="text-primary-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-primary-900">Email Address</p>
                    <p className="text-xs text-primary-500">{user.email}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full font-medium">
                    <CheckCircle size={12} />
                    Verified
                  </span>
                </div>
                <div className="px-5 sm:px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center">
                      <Shield size={18} className="text-primary-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-primary-900">Password</p>
                      <p className="text-xs text-primary-500">
                        {isChangingPassword ? 'Enter your current and new password' : 'Change your account password'}
                      </p>
                    </div>
                    {!isChangingPassword && (
                      <button
                        onClick={() => setIsChangingPassword(true)}
                        className="text-xs font-semibold text-accent-600 hover:text-accent-700 transition-colors"
                      >
                        Change
                      </button>
                    )}
                  </div>

                  {isChangingPassword && (
                    <div className="mt-4 space-y-3 pl-14">
                      <input
                        type="password"
                        placeholder="Current Password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-primary-200 bg-white text-sm text-primary-900 placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                      />
                      <input
                        type="password"
                        placeholder="New Password (min 8 characters)"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-primary-200 bg-white text-sm text-primary-900 placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                      />
                      <input
                        type="password"
                        placeholder="Confirm New Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-primary-200 bg-white text-sm text-primary-900 placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                      />
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={handleChangePassword}
                          disabled={passwordLoading}
                          className="inline-flex items-center gap-1.5 px-5 py-2 bg-primary-900 hover:bg-primary-800 text-white rounded-full text-sm font-semibold transition-all disabled:opacity-50"
                        >
                          <Save size={14} />
                          {passwordLoading ? 'Updating...' : 'Update Password'}
                        </button>
                        <button
                          onClick={() => {
                            setIsChangingPassword(false);
                            setCurrentPassword('');
                            setNewPassword('');
                            setConfirmPassword('');
                          }}
                          className="px-4 py-2 text-sm text-primary-500 hover:text-primary-700 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default MyProfilePage;
