import { createContext, useContext, useEffect, useState } from "react";
import { getProductColor } from "../utils/productHelpers";

const WishlistContext = createContext(null);
const STORAGE_KEY = "shopper-wishlist";

function getStartingWishlist() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const savedWishlist = window.localStorage.getItem(STORAGE_KEY);
    return savedWishlist ? JSON.parse(savedWishlist) : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState(getStartingWishlist);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlistItems));
  }, [wishlistItems]);

  const addToWishlist = (product) => {
    setWishlistItems((currentItems) => {
      const alreadySaved = currentItems.some((item) => item.id === product.id);
      if (alreadySaved) {
        return currentItems;
      }

      return [
        ...currentItems,
        {
          ...product,
          accentColor: product.accentColor || getProductColor(product),
        },
      ];
    });
  };

  const removeFromWishlist = (productId) => {
    setWishlistItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId),
    );
  };

  const toggleWishlist = (product) => {
    setWishlistItems((currentItems) => {
      const isSaved = currentItems.some((item) => item.id === product.id);
      if (isSaved) {
        return currentItems.filter((item) => item.id !== product.id);
      }

      return [
        ...currentItems,
        {
          ...product,
          accentColor: product.accentColor || getProductColor(product),
        },
      ];
    });
  };

  const clearWishlist = () => {
    setWishlistItems([]);
  };

  const isInWishlist = (productId) =>
    wishlistItems.some((item) => item.id === productId);

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        clearWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used inside a WishlistProvider");
  }

  return context;
}
