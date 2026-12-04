import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  APP_CONFIG,
  CartItem as BackendCartItem,
  getUserCart,
  saveUserCart,
} from "@vedika/backend";
import { useAuth } from "./AuthContext";
import { navigationRef } from "../navigation/navigationRef";

export interface CartProduct {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  compareAtPrice?: number;
  thumbnail?: string;
  images?: string[];
  category?: string;
  categorySlug?: string;
  stock?: number;
  isAvailable?: boolean;
  [key: string]: any;
}

export interface CartItem {
  product: CartProduct;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: CartProduct, quantity?: number) => boolean;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  shippingFee: number;
  freeShippingThreshold: number;
  freeDeliveryThreshold: number;
  freeShippingProgress: number;
  discount: number;
  total: number;
}

const CartContext = createContext<CartContextType>({} as CartContextType);
const CART_STORAGE_KEY = "@vedika_cart_items";
const FREE_SHIPPING_THRESHOLD = APP_CONFIG.FREE_SHIPPING_THRESHOLD;
const STANDARD_SHIPPING_FEE = APP_CONFIG.SHIPPING_FEE;

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load cart from AsyncStorage on startup
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(CART_STORAGE_KEY);
        if (stored) {
          setItems(JSON.parse(stored));
        }
      } catch (e) {
        console.warn("Error loading cart:", e);
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  // Sync with Firestore for authenticated user (identical to Website CartContext)
  useEffect(() => {
    if (!isLoaded || authLoading) return;

    if (!user) {
      setItems([]);
      setDiscount(0);
      AsyncStorage.removeItem(CART_STORAGE_KEY).catch(() => {});
      return;
    }

    getUserCart(user.uid)
      .then((remoteItems) => {
        if (remoteItems && remoteItems.length > 0) {
          setItems((prev) => {
            const mergedMap = new Map<string, CartItem>();
            remoteItems.forEach((ri) => {
              const pid = ri.productId || ri.product?.id;
              if (pid && ri.product) {
                mergedMap.set(pid, {
                  product: ri.product as unknown as CartProduct,
                  quantity: ri.quantity,
                });
              }
            });
            prev.forEach((li) => {
              const pid = li.product?.id;
              if (pid && !mergedMap.has(pid)) {
                mergedMap.set(pid, li);
              }
            });
            const merged = Array.from(mergedMap.values());
            AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(merged)).catch(() => {});
            return merged;
          });
        }
      })
      .catch((e) => console.warn("Remote cart sync failed:", e));
  }, [user, isLoaded, authLoading]);

  // Save cart to AsyncStorage & Firestore whenever it changes
  const saveCart = async (newItems: CartItem[]) => {
    setItems(newItems);
    try {
      await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newItems));
      if (user) {
        const backendItems: BackendCartItem[] = newItems.map((i) => ({
          id: `${i.product.id}-${Date.now()}`,
          productId: i.product.id,
          product: i.product as any,
          quantity: i.quantity,
          price: Number(i.product.price || 0),
          addedAt: Date.now(),
        }));
        await saveUserCart(user.uid, backendItems);
      }
    } catch (e) {
      console.warn("Error saving cart:", e);
    }
  };

  const addToCart = (product: CartProduct, quantity = 1): boolean => {
    if (!user) {
      if (navigationRef.isReady()) {
        navigationRef.navigate("Login", { reason: "cart" });
      }
      return false;
    }

    const existingIndex = items.findIndex((i) => i.product.id === product.id);
    let updated: CartItem[];
    if (existingIndex > -1) {
      updated = items.map((item, idx) =>
        idx === existingIndex
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      updated = [...items, { product, quantity }];
    }
    saveCart(updated);
    return true;
  };

  const updateQuantity = (productId: string, newQty: number) => {
    let updated: CartItem[];
    if (newQty <= 0) {
      updated = items.filter((i) => i.product.id !== productId);
    } else {
      updated = items.map((item) =>
        item.product.id === productId ? { ...item, quantity: newQty } : item
      );
    }
    saveCart(updated);
  };

  const removeFromCart = (productId: string) => {
    const updated = items.filter((i) => i.product.id !== productId);
    saveCart(updated);
  };

  const clearCart = () => {
    saveCart([]);
    setDiscount(0);
  };

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );

  const shippingFee =
    subtotal >= FREE_SHIPPING_THRESHOLD || items.length === 0 ? 0 : STANDARD_SHIPPING_FEE;

  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const total = Math.max(0, subtotal + shippingFee - discount);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        subtotal,
        shippingFee,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        freeDeliveryThreshold: FREE_SHIPPING_THRESHOLD,
        freeShippingProgress,
        discount,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
