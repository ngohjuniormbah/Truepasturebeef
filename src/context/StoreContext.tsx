'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SEED_PRODUCTS } from '../data/seedProducts';
import { SEED_REVIEWS } from '../data/seedReviews';
import { CartItem, Product, Review } from '../types/store';

export const FREE_SHIPPING_THRESHOLD_CENTS = 17500;
export const STANDARD_COLD_SHIPPING_CENTS = 1800;
const CART_STORAGE_KEY = 'truepasturebeefs-cart-v1';

interface StoreContextValue {
  products: Product[];
  catalogLoading: boolean;
  reviews: Review[];
  cart: CartItem[];
  cartCount: number;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function isCartItemList(value: unknown): value is CartItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.product?.id === 'string' &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 25
    )
  );
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  // Render seeded cards in the initial HTML so crawlers and no-JS visitors see
  // product content before the live catalog request completes.
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetch('/api/catalog').then((response) => response.ok ? response.json() : null),
      fetch('/api/reviews').then((response) => response.ok ? response.json() : null),
    ]).then(([catalogData, reviewData]) => {
      if (!active) return;
      if (Array.isArray(catalogData)) setProducts(catalogData as Product[]);
      if (Array.isArray(reviewData)) setReviews(reviewData as Review[]);
    }).catch(() => undefined).finally(() => {
      if (active) setCatalogLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    try {
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed: unknown = JSON.parse(savedCart);
        if (isCartItemList(parsed)) {
          const currentProducts = new Map(SEED_PRODUCTS.map((product) => [product.id, product]));
          setCart(
            parsed.flatMap(({ product, quantity }) => {
              const currentProduct = currentProducts.get(product.id);
              return currentProduct ? [{ product: currentProduct, quantity }] : [];
            })
          );
        }
      }
    } catch {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    } finally {
      setCartHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    const currentProducts = new Map(products.map((product) => [product.id, product]));
    setCart((previous) => previous.flatMap(({ product, quantity }) => {
      const currentProduct = currentProducts.get(product.id);
      return currentProduct && currentProduct.inStock ? [{ product: currentProduct, quantity }] : [];
    }));
  }, [products, cartHydrated]);

  useEffect(() => {
    if (cartHydrated) {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    }
  }, [cart, cartHydrated]);

  const addToCart = (product: Product, quantity = 1) => {
    setCart((previous) => {
      const existing = previous.find((item) => item.product.id === product.id);
      if (existing) {
        return previous.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(25, item.quantity + quantity) }
            : item
        );
      }
      return [...previous, { product, quantity: Math.min(25, Math.max(1, quantity)) }];
    });
    setIsCartOpen(true);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((previous) =>
      previous.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(25, quantity) }
          : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((previous) => previous.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const subtotalCents = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.priceCents * item.quantity, 0),
    [cart]
  );
  const shippingCents =
    subtotalCents === 0 || subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
      ? 0
      : STANDARD_COLD_SHIPPING_CENTS;

  return (
    <StoreContext.Provider
      value={{
        products,
        catalogLoading,
        reviews,
        cart,
        cartCount,
        subtotalCents,
        shippingCents,
        totalCents: subtotalCents + shippingCents,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
}
