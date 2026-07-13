import { create } from 'zustand';
import type { CartItem } from '@/types/order';

const CART_STORAGE_KEY = 'guest-cart';

function loadCartFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveCartToStorage(items: CartItem[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (id: string | number) => void;
  updateQuantity: (id: string | number, qty: number) => void;
  setItems: (items: CartItem[]) => void;
  clearCart: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: loadCartFromStorage(),
  isOpen: false,
  addItem: (item) =>
    set((state) => {
      const existing = state.items.find(
        (i) => i.productId === item.productId && i.variantId === item.variantId
      );
      let newItems: CartItem[];
      if (existing) {
        newItems = state.items.map((i) =>
          i.productId === item.productId && i.variantId === item.variantId
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        );
      } else {
        newItems = [...state.items, { ...item, id: item.id || Date.now() }];
      }
      saveCartToStorage(newItems);
      return { items: newItems };
    }),
  removeItem: (id) =>
    set((state) => {
      const newItems = state.items.filter((i) => i.id !== id);
      saveCartToStorage(newItems);
      return { items: newItems };
    }),
  updateQuantity: (id, qty) =>
    set((state) => {
      const newItems = state.items.map((i) =>
        i.id === id ? { ...i, quantity: qty } : i
      );
      saveCartToStorage(newItems);
      return { items: newItems };
    }),
  setItems: (items) => {
    saveCartToStorage(items);
    set({ items });
  },
  clearCart: () => {
    saveCartToStorage([]);
    set({ items: [] });
  },
  openDrawer: () => set({ isOpen: true }),
  closeDrawer: () => set({ isOpen: false }),
}));
