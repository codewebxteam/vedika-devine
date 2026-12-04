import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getProductById,
  getUserWishlist,
  toggleWishlistItem,
} from "@vedika/backend";
import { CartProduct } from "./CartContext";
import { useAuth } from "./AuthContext";

interface WishlistContextType {
  items: CartProduct[];
  wishlistIds: string[];
  wishlistItems: CartProduct[];
  toggleWishlist: (product: CartProduct) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType>({} as WishlistContextType);
const WISHLIST_STORAGE_KEY = "@vedika_wishlist_items";

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState<CartProduct[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(WISHLIST_STORAGE_KEY);
        if (stored) {
          setWishlistItems(JSON.parse(stored));
        }
      } catch (e) {
        console.warn("Error loading wishlist:", e);
      }
    })();
  }, []);

  // Sync wishlist with Firestore when authenticated (matches Website WishlistContext)
  useEffect(() => {
    if (!user) return;
    let active = true;

    (async () => {
      try {
        const remoteIds = await getUserWishlist(user.uid);
        if (!active || !remoteIds || remoteIds.length === 0) return;

        const fetchedProducts = await Promise.all(
          remoteIds.map((id) => getProductById(id))
        );
        if (!active) return;

        const validProducts = fetchedProducts.filter(Boolean) as unknown as CartProduct[];
        if (validProducts.length > 0) {
          setWishlistItems(validProducts);
          await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(validProducts));
        }
      } catch (e) {
        console.warn("Failed to sync wishlist from Firestore:", e);
      }
    })();

    return () => {
      active = false;
    };
  }, [user]);

  const saveWishlist = async (items: CartProduct[]) => {
    setWishlistItems(items);
    try {
      await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn("Error saving wishlist:", e);
    }
  };

  const toggleWishlist = (product: CartProduct) => {
    const exists = wishlistItems.some((i) => i.id === product.id);
    const updated = exists
      ? wishlistItems.filter((i) => i.id !== product.id)
      : [...wishlistItems, product];
    saveWishlist(updated);

    if (user) {
      toggleWishlistItem(user.uid, product.id).catch((e) =>
        console.warn("Wishlist Firestore toggle failed:", e)
      );
    }
  };

  const removeFromWishlist = (productId: string) => {
    const updated = wishlistItems.filter((i) => i.id !== productId);
    saveWishlist(updated);

    if (user && wishlistItems.some((i) => i.id === productId)) {
      toggleWishlistItem(user.uid, productId).catch((e) =>
        console.warn("Wishlist Firestore remove failed:", e)
      );
    }
  };

  const clearWishlist = () => {
    saveWishlist([]);
  };

  const isInWishlist = (productId: string) => {
    return wishlistItems.some((i) => i.id === productId);
  };

  const wishlistIds = wishlistItems.map((i) => i.id);

  return (
    <WishlistContext.Provider
      value={{
        items: wishlistItems,
        wishlistIds,
        wishlistItems,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
