"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Flip } from "gsap/Flip";
import { MotionConfig } from "motion/react";
import { getProduct, type Category, type Plating } from "@/data/products";

export interface CartItem {
  key: string;
  productId: string;
  plating: Plating;
  size?: string;
  qty: number;
}

export type Filter = Category | "All";

interface ActiveProduct {
  id: string;
  /** GSAP Flip state captured from the card, used for the shared-element expansion. */
  flipState: Flip.FlipState | null;
}

interface StoreValue {
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  giftBox: boolean;
  setGiftBox: (value: boolean) => void;
  addToCart: (productId: string, plating: Plating, size?: string, qty?: number) => void;
  updateQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  filter: Filter;
  setFilter: (filter: Filter) => void;
  active: ActiveProduct | null;
  openProduct: (id: string, flipState?: Flip.FlipState | null) => void;
  closeProduct: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreValue | null>(null);
const STORAGE_KEY = "aurelle:v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [giftBox, setGiftBox] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("All");
  const [active, setActive] = useState<ActiveProduct | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const hydrated = useRef(false);

  // Restore the bag and wishlist after mount (keeps SSR markup deterministic).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { cart?: CartItem[]; wishlist?: string[]; giftBox?: boolean };
        if (Array.isArray(saved.cart)) setCart(saved.cart.filter((i) => getProduct(i.productId)));
        if (Array.isArray(saved.wishlist)) setWishlist(saved.wishlist);
        if (typeof saved.giftBox === "boolean") setGiftBox(saved.giftBox);
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart, wishlist, giftBox }));
  }, [cart, wishlist, giftBox]);

  const addToCart = useCallback((productId: string, plating: Plating, size?: string, qty = 1) => {
    const key = [productId, plating, size ?? "one"].join("|");
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(9, i.qty + qty) } : i));
      return [...prev, { key, productId, plating, size, qty }];
    });
  }, []);

  const updateQty = useCallback((key: string, qty: number) => {
    setCart((prev) =>
      qty <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty: Math.min(9, qty) } : i)),
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]));
  }, []);

  const openProduct = useCallback((id: string, flipState: Flip.FlipState | null = null) => {
    setActive({ id, flipState });
  }, []);

  const closeProduct = useCallback(() => setActive(null), []);

  const value = useMemo<StoreValue>(() => {
    const cartCount = cart.reduce((n, i) => n + i.qty, 0);
    const subtotal = cart.reduce((sum, i) => sum + (getProduct(i.productId)?.price ?? 0) * i.qty, 0);
    return {
      cart,
      cartCount,
      subtotal,
      giftBox,
      setGiftBox,
      addToCart,
      updateQty,
      removeFromCart,
      cartOpen,
      setCartOpen,
      wishlist,
      toggleWishlist,
      filter,
      setFilter,
      active,
      openProduct,
      closeProduct,
      searchOpen,
      setSearchOpen,
    };
  }, [cart, giftBox, addToCart, updateQty, removeFromCart, cartOpen, wishlist, toggleWishlist, filter, active, openProduct, closeProduct, searchOpen]);

  return (
    <StoreContext.Provider value={value}>
      {/* Motion respects the OS reduced-motion setting for every UI animation. */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
