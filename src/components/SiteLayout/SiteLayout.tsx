'use client';

import React, { useState, useEffect, useRef, useCallback, createContext, useContext } from 'react';
import { ShoppingBag } from 'lucide-react';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import CartSidebar from '@/components/CartSidebar/CartSidebar';
import { supabase } from '@/lib/supabase';
import { money, selectionsTotal, type CartItem, type ComboSelections, type PickupLocation, type Product, type SiteSettings, type Zone } from '@/lib/site';
import styles from './SiteLayout.module.css';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity: number, comboSelections?: ComboSelections) => void;
  setIsCartOpen: (open: boolean) => void;
  siteSettings: SiteSettings | null;
  zones: Zone[];
  isStoreOpen: boolean;
}

const CART_KEY = 'rsgrills_cart';
const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a SiteLayout');
  return context;
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [pickupLocations, setPickupLocations] = useState<PickupLocation[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null);
  const cartLoaded = useRef(false);

  useEffect(() => {
    let live = true;
    (async () => {
      const [ss, zn, pl] = await Promise.all([
        supabase.from('site_settings').select('*').limit(1).single(),
        supabase.from('delivery_zones').select('*').order('price', { ascending: true }),
        supabase.from('pickup_locations').select('*').order('display_order', { ascending: true }),
      ]);
      if (!live) return;
      if (ss.data) setSiteSettings(ss.data);
      if (zn.data) setZones(zn.data);
      if (pl.data) setPickupLocations(pl.data);
    })().catch(err => console.error('Base data fetch failed:', err));
    return () => { live = false; };
  }, []);

  // Read the saved cart after hydration, then keep it in sync.
  useEffect(() => {
    if (!cartLoaded.current) {
      cartLoaded.current = true;
      try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable on the client
        if (Array.isArray(saved) && saved.length) setCartItems(saved);
      } catch (e) {
        console.error('Error loading cart:', e);
      }
      return;
    }
    localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const isStoreOpen = siteSettings?.is_store_open !== false;

  const addToCart = useCallback((product: Product, quantity: number, comboSelections?: ComboSelections) => {
    if (!isStoreOpen) return;
    const choices = JSON.stringify(comboSelections ?? {});
    setCartItems(prev => {
      const existing = prev.find(i => i.id === product.id && JSON.stringify(i.comboSelections ?? {}) === choices);
      if (existing) return prev.map(i => (i === existing ? { ...i, quantity: i.quantity + quantity } : i));
      return [...prev, {
        ...product,
        cartItemId: `${product.id}-${Date.now()}`,
        quantity,
        comboSelections,
        price: product.price + selectionsTotal(comboSelections),
      }];
    });
    setToast({ text: `${quantity} × ${product.name.trim()} added`, key: Date.now() });
  }, [isStoreOpen]);

  const updateQuantity = (cartItemId: string, delta: number) =>
    setCartItems(prev => prev
      .map(i => ((i.cartItemId || i.id) === cartItemId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i))
      .filter(i => i.quantity > 0));

  const count = cartItems.reduce((n, i) => n + i.quantity, 0);
  const subtotal = cartItems.reduce((n, i) => n + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, setIsCartOpen, siteSettings, zones, isStoreOpen }}>
      <div className={styles.site}>
        {siteSettings?.is_top_bar_visible && siteSettings.top_bar_text && (
          <div className={styles.topBar} style={{ background: siteSettings.top_bar_bg_color || undefined, color: siteSettings.top_bar_text_color || undefined }}>
            {siteSettings.top_bar_text}
          </div>
        )}
        {!isStoreOpen && (
          <div className={styles.closed} role="status">
            <strong>We&apos;re not taking orders right now.</strong> Have a look around and check back soon.
          </div>
        )}

        <Header cartCount={count} onCartClick={() => setIsCartOpen(true)} settings={siteSettings} />
        <main className={styles.main}>{children}</main>
        <Footer settings={siteSettings} />

        {count > 0 && (
          <button type="button" className={styles.mobileCart} onClick={() => setIsCartOpen(true)}>
            <ShoppingBag size={20} aria-hidden="true" />
            <span>View order ({count})</span>
            <strong>{money(subtotal)}</strong>
          </button>
        )}

        <div aria-live="polite" className={styles.toastRegion}>
          {toast && <div key={toast.key} className={styles.toast}>{toast.text}</div>}
        </div>

        <CartSidebar
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cartItems}
          onUpdateQuantity={updateQuantity}
          onClearCart={() => setCartItems([])}
          deliveryZones={zones}
          pickupLocations={pickupLocations}
          isStoreOpen={isStoreOpen}
        />
      </div>
    </CartContext.Provider>
  );
}
