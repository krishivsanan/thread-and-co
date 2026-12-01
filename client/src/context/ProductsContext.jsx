import React, { createContext, useContext, useState, useEffect } from 'react';
import { PRODUCTS_FALLBACK } from '../data/products';

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(PRODUCTS_FALLBACK);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products?limit=200');
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : data.products;
          if (Array.isArray(list) && list.length > 0 && isMounted) {
            const normalized = list.map((p) => ({
              ...p,
              photoUrl:
                p.photoUrl && p.photoUrl.startsWith('assets/')
                  ? `/${p.photoUrl}`
                  : p.photoUrl,
            }));
            setProducts(normalized);
            setIsLive(true);
          }
        }
      } catch (err) {
        console.warn('API unavailable, using fallback product catalogue:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  const getProductById = (id) => {
    const numId = Number(id);
    return products.find((p) => p.id === numId) || null;
  };

  return (
    <ProductsContext.Provider value={{ products, loading, isLive, getProductById }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used within ProductsProvider');
  return ctx;
}
