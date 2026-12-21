import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { cartService } from '../services/cartService';
import { couponService } from '../services/couponService';
import { calculateFinalTotal, calculateSavingsFromList, calculateSubtotal } from '../utils/commerce';
import type { AppliedCoupon, CartItem, Ebook } from '../types';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  listSavings: number;
  appliedCoupon: AppliedCoupon | null;
  couponError: string | null;
  couponLoading: boolean;
  total: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (ebook: Ebook, openCart?: boolean) => boolean;
  removeFromCart: (ebookId: string) => void;
  updateQuantity: (ebookId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  hasItem: (ebookId: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => cartService.load());
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    cartService.save(items);
  }, [items]);

  const subtotal = useMemo(() => calculateSubtotal(items), [items]);
  const listSavings = useMemo(() => calculateSavingsFromList(items), [items]);
  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const total = useMemo(
    () => calculateFinalTotal(subtotal, appliedCoupon?.discountAmount ?? 0),
    [subtotal, appliedCoupon],
  );

  // Re-check coupon validity if cart subtotal drops below minimum
  useEffect(() => {
    if (!appliedCoupon) return;
    if (items.length === 0) {
      setAppliedCoupon(null);
      return;
    }
    let active = true;
    couponService.validate(appliedCoupon.code, subtotal).then((result) => {
      if (!active) return;
      if (result.ok) {
        setAppliedCoupon(result.coupon);
      } else {
        setAppliedCoupon(null);
        setCouponError(result.error);
      }
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal, items.length]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addToCart = useCallback((ebook: Ebook, openCart = true) => {
    let added = false;
    setItems((prev) => {
      if (prev.some((i) => i.ebook.id === ebook.id)) {
        return prev;
      }
      added = true;
      return cartService.addItem(prev, ebook);
    });
    if (openCart) setIsDrawerOpen(true);
    return added;
  }, []);

  const removeFromCart = useCallback((ebookId: string) => {
    setItems((prev) => cartService.removeItem(prev, ebookId));
    setCouponError(null);
  }, []);

  const updateQuantity = useCallback((ebookId: string, quantity: number) => {
    setItems((prev) => cartService.updateQuantity(prev, ebookId, quantity));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
    setCouponError(null);
    cartService.clear();
  }, []);

  const applyCoupon = useCallback(
    async (code: string) => {
      setCouponLoading(true);
      setCouponError(null);
      try {
        const result = await couponService.validate(code, subtotal);
        if (result.ok) {
          setAppliedCoupon(result.coupon);
          return true;
        }
        setAppliedCoupon(null);
        setCouponError(result.error);
        return false;
      } finally {
        setCouponLoading(false);
      }
    },
    [subtotal],
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponError(null);
  }, []);

  const hasItem = useCallback((ebookId: string) => items.some((i) => i.ebook.id === ebookId), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        listSavings,
        appliedCoupon,
        couponError,
        couponLoading,
        total,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCoupon,
        removeCoupon,
        hasItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
