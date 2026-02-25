import { useCallback, useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import {
  registerUser,
  loginUser,
  signOutUser,
  onAuthChange,
  signInWithGoogle,
} from '../services/auth/authService';

// Module-level flag so the auth listener is only set up once
let authListenerInitialized = false;

/**
 * Save current user's data to user-specific localStorage keys
 */
const saveUserData = (uid: string) => {
  const cart = useCartStore.getState().items;
  const wishlist = useWishlistStore.getState().items;
  const addresses = localStorage.getItem('anovia-saved-addresses');

  if (cart.length > 0) localStorage.setItem(`anovia-cart-${uid}`, JSON.stringify(cart));
  if (wishlist.length > 0) localStorage.setItem(`anovia-wishlist-${uid}`, JSON.stringify(wishlist));
  if (addresses) localStorage.setItem(`anovia-saved-addresses-${uid}`, addresses);
};

/**
 * Restore user data from user-specific localStorage keys
 */
const restoreUserData = (uid: string) => {
  try {
    const cart = localStorage.getItem(`anovia-cart-${uid}`);
    const wishlist = localStorage.getItem(`anovia-wishlist-${uid}`);
    const addresses = localStorage.getItem(`anovia-saved-addresses-${uid}`);

    if (cart) {
      const items = JSON.parse(cart);
      // Replace the persisted store items directly
      useCartStore.setState({ items, lastUpdated: new Date() });
    }
    if (wishlist) {
      const items = JSON.parse(wishlist);
      useWishlistStore.setState({ items });
    }
    if (addresses) {
      localStorage.setItem('anovia-saved-addresses', addresses);
    }
  } catch {
    // Ignore parse errors
  }
};

/**
 * Initialize the auth listener once at app level
 */
export const initAuthListener = () => {
  if (authListenerInitialized) return;
  authListenerInitialized = true;

  onAuthChange((user) => {
    useAuthStore.getState().setUser(user);
    if (user) {
      restoreUserData(user.uid);
    }
  });
};

/**
 * Auth hook
 */
export const useAuth = () => {
  const authStore = useAuthStore();

  // Ensure the auth listener is running (idempotent)
  useEffect(() => {
    initAuthListener();
  }, []);

  const signup = useCallback(
    async (email: string, password: string, displayName: string) => {
      try {
        authStore.setLoading(true);
        const user = await registerUser(email, password, displayName);
        // setUser is handled by the onAuthChange listener
        return user;
      } catch (error) {
        authStore.setLoading(false);
        throw error;
      }
    },
    [authStore]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        authStore.setLoading(true);
        const user = await loginUser(email, password);
        // setUser is handled by the onAuthChange listener
        return user;
      } catch (error) {
        authStore.setLoading(false);
        throw error;
      }
    },
    [authStore]
  );

  const loginWithGoogle = useCallback(
    async () => {
      try {
        authStore.setLoading(true);
        const user = await signInWithGoogle();
        // setUser is handled by the onAuthChange listener
        return user;
      } catch (error) {
        authStore.setLoading(false);
        throw error;
      }
    },
    [authStore]
  );

  const logout = useCallback(async () => {
    try {
      authStore.setLoading(true);
      // Save user data before clearing
      if (authStore.user?.uid) {
        saveUserData(authStore.user.uid);
      }
      await signOutUser();
      authStore.reset();
      // Clear active stores
      useCartStore.getState().clearCart();
      useWishlistStore.getState().clearWishlist();
      localStorage.removeItem('anovia-saved-addresses');
    } finally {
      authStore.setLoading(false);
    }
  }, [authStore]);

  return {
    user: authStore.user,
    isAuthenticated: authStore.isAuthenticated,
    isLoading: authStore.isLoading,
    isAdmin: authStore.isAdmin(),
    signup,
    login,
    loginWithGoogle,
    logout,
  };
};

/**
 * Cart hook
 */
export const useCart = () => {
  const cartStore = useCartStore();

  const addToCart = useCallback(
    (product: { id: string; name: string; price: number; discountedPrice?: number; thumbnail: string; stock: number; images?: string[] }) => {
      cartStore.addItem({
        productId: product.id,
        name: product.name,
        price: product.price,
        discountedPrice: product.discountedPrice,
        quantity: 1,
        image: product.thumbnail || product.images?.[0] || '',
        stock: product.stock,
      });
    },
    [cartStore]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      cartStore.removeItem(productId);
    },
    [cartStore]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number) => {
      cartStore.updateQuantity(productId, quantity);
    },
    [cartStore]
  );

  return {
    items: cartStore.items,
    totalItems: cartStore.getTotalItems(),
    subtotal: cartStore.getSubtotal(),
    tax: cartStore.getTax(),
    total: cartStore.getTotal(),
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart: cartStore.clearCart,
    getItemCount: cartStore.getItemCount,
  };
};

/**
 * Local storage hook
 */
export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((value: T) => T)) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue] as const;
};

/**
 * Debounce hook
 */
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

/**
 * Previous value hook
 */
export const usePrevious = <T>(value: T): T | undefined => {
  const [prevValue, setPrevValue] = useState<T | undefined>();

  useEffect(() => {
    setPrevValue(value);
  }, [value]);

  return prevValue;
};

/**
 * Async operations hook
 */
export const useAsync = <T, E = Error>(
  asyncFunction: () => Promise<T>,
  immediate = true
) => {
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const [value, setValue] = useState<T | null>(null);
  const [error, setError] = useState<E | null>(null);

  const execute = useCallback(async () => {
    setStatus('pending');
    setValue(null);
    setError(null);

    try {
      const response = await asyncFunction();
      setValue(response);
      setStatus('success');
      return response;
    } catch (error) {
      setError(error as E);
      setStatus('error');
    }
  }, [asyncFunction]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { execute, status, value, error };
};

/**
 * Media query hook
 */
export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(
    () => window.matchMedia(query).matches
  );

  useEffect(() => {
    const mediaQueryList = window.matchMedia(query);
    const listener = (e: MediaQueryListEvent) => setMatches(e.matches);

    mediaQueryList.addEventListener('change', listener);
    return () => mediaQueryList.removeEventListener('change', listener);
  }, [query]);

  return matches;
};

/**
 * Mobile hook
 */
export const useIsMobile = (): boolean => {
  return useMediaQuery('(max-width: 768px)');
};
