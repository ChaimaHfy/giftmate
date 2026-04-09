// src/context/CartContext.tsx

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

// Single cart line item
export type CartItem = {
  productId: number;
  name: string;
  price: number;
  quantity: number;

  // optional metadata used when items come from a premade gift box
  sourceBoxSlug?: string;
  sourceBoxName?: string;
  sourceBoxImageKey?: string;
  sourceBoxPrice?: number;
};

// Shape of the cart context value exposed to the app
type CartContextValue = {
  items: CartItem[];
  totalQuantity: number;
  totalPrice: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: number, sourceBoxSlug?: string) => void;
  removeGiftBox: (sourceBoxSlug: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

type CartProviderProps = {
  children: ReactNode;
};

const GUEST_STORAGE_KEY = "giftmate_cart_guest";
const AUTH_CHANGED_EVENT = "giftmate-auth-changed";

// normalize raw storage object into a safe CartItem
function normalizeCartItem(raw: any): CartItem {
  return {
    productId: Number(raw.productId),
    name: String(raw.name),
    price: Number(raw.price),
    quantity: Number(raw.quantity),
    sourceBoxSlug: raw.sourceBoxSlug ? String(raw.sourceBoxSlug) : undefined,
    sourceBoxName: raw.sourceBoxName ? String(raw.sourceBoxName) : undefined,
    sourceBoxImageKey: raw.sourceBoxImageKey ? String(raw.sourceBoxImageKey) : undefined,
    sourceBoxPrice:
      raw.sourceBoxPrice != null ? Number(raw.sourceBoxPrice) : undefined,
  };
}

// determine which localStorage key belongs to the current user
function getCurrentCartStorageKey(): string {
  try {
    const rawAuthUser = localStorage.getItem("authUser");
    const parsedAuthUser = rawAuthUser ? JSON.parse(rawAuthUser) : null;

    if (parsedAuthUser?.id != null) {
      return `giftmate_cart_user_${parsedAuthUser.id}`;
    }

    if (parsedAuthUser?.email) {
      return `giftmate_cart_user_email_${String(parsedAuthUser.email).toLowerCase()}`;
    }
  } catch (error) {
    console.error("Failed to parse authUser while resolving cart key:", error);
  }

  return GUEST_STORAGE_KEY;
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [storageKey, setStorageKey] = useState<string>(() => getCurrentCartStorageKey());
  const [isCartReady, setIsCartReady] = useState(false);

  // reload the correct cart whenever login/logout changes the active user
  useEffect(() => {
    function handleAuthChanged() {
      setStorageKey(getCurrentCartStorageKey());
    }

    window.addEventListener(AUTH_CHANGED_EVENT, handleAuthChanged);
    window.addEventListener("storage", handleAuthChanged);

    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, handleAuthChanged);
      window.removeEventListener("storage", handleAuthChanged);
    };
  }, []);

  // load the cart associated with the current user/guest key
  useEffect(() => {
    setIsCartReady(false);

    try {
      const raw = localStorage.getItem(storageKey);

      if (raw) {
        const parsed = JSON.parse(raw) as any[];
        const normalized = parsed.map(normalizeCartItem);
        setItems(normalized);
      } else {
        setItems([]);
      }
    } catch (e) {
      console.error("Failed to load cart from storage:", e);
      localStorage.removeItem(storageKey);
      setItems([]);
    } finally {
      setIsCartReady(true);
    }
  }, [storageKey]);

  // save the current cart only after the correct cart was loaded
  useEffect(() => {
    if (!isCartReady) return;

    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch (e) {
      console.error("Failed to save cart to storage:", e);
    }
  }, [items, storageKey, isCartReady]);

  function addItem(
    item: Omit<CartItem, "quantity">,
    quantity: number = 1,
  ) {
    setItems((current) => {
      const normalizedPrice = Number(item.price);
      const nextSourceBoxSlug = item.sourceBoxSlug ?? undefined;

      // keep standalone items separate from gift-box items
      const existing = current.find(
        (it) =>
          it.productId === item.productId &&
          (it.sourceBoxSlug ?? undefined) === nextSourceBoxSlug,
      );

      if (existing) {
        return current.map((it) =>
          it.productId === item.productId &&
          (it.sourceBoxSlug ?? undefined) === nextSourceBoxSlug
            ? { ...it, quantity: it.quantity + quantity }
            : it,
        );
      }

      return [
        ...current,
        {
          ...item,
          price: normalizedPrice,
          quantity,
        },
      ];
    });
  }

  // remove a single item line, optionally scoped to one gift box
  function removeItem(productId: number, sourceBoxSlug?: string) {
    setItems((current) =>
      current.filter(
        (it) =>
          !(
            it.productId === productId &&
            (it.sourceBoxSlug ?? undefined) === (sourceBoxSlug ?? undefined)
          ),
      ),
    );
  }

  // remove all item lines that belong to the same gift box
  function removeGiftBox(sourceBoxSlug: string) {
    setItems((current) =>
      current.filter((it) => it.sourceBoxSlug !== sourceBoxSlug),
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totalQuantity = items.reduce((sum, it) => sum + it.quantity, 0);
  const totalPrice = items.reduce((sum, it) => sum + it.quantity * it.price, 0);

  const value: CartContextValue = {
    items,
    totalQuantity,
    totalPrice,
    addItem,
    removeItem,
    removeGiftBox,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}