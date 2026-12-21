import type { CartItem, Ebook } from '../types';

const CART_STORAGE_KEY = 'noteorbit_cart_items';

export const cartService = {
  load(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as CartItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  save(items: CartItem[]): void {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  },

  clear(): void {
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  },

  addItem(items: CartItem[], ebook: Ebook): CartItem[] {
    const existing = items.find((item) => item.ebook.id === ebook.id);
    if (existing) {
      return items;
    }
    return [...items, { ebook, quantity: 1, addedAt: new Date().toISOString() }];
  },

  removeItem(items: CartItem[], ebookId: string): CartItem[] {
    return items.filter((item) => item.ebook.id !== ebookId);
  },

  updateQuantity(items: CartItem[], ebookId: string, quantity: number): CartItem[] {
    if (quantity <= 0) {
      return cartService.removeItem(items, ebookId);
    }
    const clamped = Math.min(Math.max(1, Math.round(quantity)), 10);
    return items.map((item) => (item.ebook.id === ebookId ? { ...item, quantity: clamped } : item));
  },
};
