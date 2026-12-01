import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useProducts } from './ProductsContext';

const CartContext = createContext(null);

const CART_KEY = 'threadco_cart';
const WISHLIST_KEY = 'threadco_wishlist';
const COUPON_KEY = 'threadco_coupon';

export const TAX_RATE = 0.08;
export const FREE_SHIPPING_THRESHOLD = 50;
export const FLAT_SHIPPING_FEE = 6.99;
export const EXPRESS_SHIPPING_FEE = 12.99;

export const COUPON_CODES = {
  WELCOME10: 0.1,
  SAVE20: 0.2,
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Could not save ${key} to storage`, err);
  }
}

export function CartProvider({ children }) {
  const { products } = useProducts();
  const [cart, setCart] = useState(() => readStorage(CART_KEY, []));
  const [wishlist, setWishlist] = useState(() => readStorage(WISHLIST_KEY, []));
  const [coupon, setCoupon] = useState(() => readStorage(COUPON_KEY, null));

  useEffect(() => {
    writeStorage(CART_KEY, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(WISHLIST_KEY, wishlist);
  }, [wishlist]);

  useEffect(() => {
    if (coupon) {
      writeStorage(COUPON_KEY, coupon);
    } else {
      localStorage.removeItem(COUPON_KEY);
    }
  }, [coupon]);

  const isSameLine = (item, productId, size, color) => {
    return item.productId === productId && item.size === size && item.color === color;
  };

  const addToCart = ({ productId, size = null, color = null, quantity = 1 }) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => isSameLine(item, productId, size, color));
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
        };
        return next;
      }
      return [...prev, { productId, size, color, quantity }];
    });
  };

  const removeFromCart = (productId, size = null, color = null) => {
    setCart((prev) => prev.filter((item) => !isSameLine(item, productId, size, color)));
  };

  const updateQuantity = (productId, size, color, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        isSameLine(item, productId, size, color) ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const isInWishlist = (productId) => {
    return wishlist.includes(productId);
  };

  const addToWishlist = (productId) => {
    setWishlist((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
  };

  const removeFromWishlist = (productId) => {
    setWishlist((prev) => prev.filter((id) => id !== productId));
  };

  const toggleWishlist = (productId) => {
    if (isInWishlist(productId)) {
      removeFromWishlist(productId);
      return false;
    } else {
      addToWishlist(productId);
      return true;
    }
  };

  const moveWishlistItemToCart = (productId) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    addToCart({
      productId,
      size: product.sizes?.[0] || null,
      color: product.colors?.[0] || null,
      quantity: 1,
    });
    removeFromWishlist(productId);
  };

  const applyCoupon = (code) => {
    const normalized = (code || '').trim().toUpperCase();
    if (COUPON_CODES[normalized]) {
      const discount = COUPON_CODES[normalized];
      const couponObj = { code: normalized, discount };
      setCoupon(couponObj);
      return { success: true, discount };
    }
    return { success: false, error: 'Invalid coupon code.' };
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  const cartWithDetails = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { ...item, product };
      })
      .filter(Boolean);
  }, [cart, products]);

  const wishlistWithDetails = useMemo(() => {
    return wishlist
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean);
  }, [wishlist, products]);

  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const wishlistCount = wishlist.length;

  const subtotal = useMemo(() => {
    return cartWithDetails.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cartWithDetails]);

  const discountAmount = useMemo(() => {
    if (!coupon) return 0;
    return subtotal * coupon.discount;
  }, [subtotal, coupon]);

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const standardShipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const tax = Number((discountedSubtotal * TAX_RATE).toFixed(2));
  const total = Number((discountedSubtotal + standardShipping + tax).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        coupon,
        cartCount,
        wishlistCount,
        cartWithDetails,
        wishlistWithDetails,
        subtotal,
        discountAmount,
        discountedSubtotal,
        shippingFee: standardShipping,
        tax,
        total,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isInWishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        moveWishlistItemToCart,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
