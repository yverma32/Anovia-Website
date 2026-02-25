import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '../types';

interface CartStore {
  items: CartItem[];
  lastUpdated: Date;
  // Actions
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Computed values
  getTotalItems: () => number;
  getSubtotal: () => number;
  getTax: () => number;
  getTotal: () => number;
  getItemCount: (productId: string) => number;
  getItem: (productId: string) => CartItem | undefined;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      lastUpdated: new Date(),

      addItem: (item: CartItem) => {
        set((state) => {
          const existingItem = state.items.find((i: CartItem) => i.productId === item.productId);

          if (existingItem) {
            // Check if adding more would exceed stock
            if (existingItem.quantity + item.quantity > item.stock) {
              return {
                items: state.items.map((i: CartItem) =>
                  i.productId === item.productId
                    ? { ...i, quantity: i.stock }
                    : i
                ),
                lastUpdated: new Date(),
              };
            }

            return {
              items: state.items.map((i: CartItem) =>
                i.productId === item.productId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
              lastUpdated: new Date(),
            };
          }

          return {
            items: [...state.items, item],
            lastUpdated: new Date(),
          };
        });
      },

      removeItem: (productId: string) => {
        set((state) => ({
          items: state.items.filter((item: CartItem) => item.productId !== productId),
          lastUpdated: new Date(),
        }));
      },

      updateQuantity: (productId: string, quantity: number) => {
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((item: CartItem) => item.productId !== productId),
              lastUpdated: new Date(),
            };
          }

          return {
            items: state.items.map((item: CartItem) =>
              item.productId === productId
                ? { ...item, quantity: Math.min(quantity, item.stock) }
                : item
            ),
            lastUpdated: new Date(),
          };
        });
      },

      clearCart: () => {
        set({
          items: [],
          lastUpdated: new Date(),
        });
      },

      getTotalItems: () => {
        return get().items.reduce((total: number, item: CartItem) => total + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce((total: number, item: CartItem) => {
          const price = item.discountedPrice || item.price;
          return total + price * item.quantity;
        }, 0);
      },

      getTax: () => {
        // Assuming 18% GST for India
        const subtotal = get().getSubtotal();
        return subtotal * 0.18;
      },

      getTotal: () => {
        return get().getSubtotal() + get().getTax();
      },

      getItemCount: (productId: string) => {
        const item = get().items.find((i: CartItem) => i.productId === productId);
        return item?.quantity || 0;
      },

      getItem: (productId: string) => {
        return get().items.find((i: CartItem) => i.productId === productId);
      },
    }),
    {
      name: 'anovia-cart',
      version: 1,
    }
  )
);
