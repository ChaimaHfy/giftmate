// src/pages/cart/CheckoutPage.tsx

import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCart, type CartItem } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { createOrder, type CreateOrderPayload } from "../../services/api/orderApi";
import { mockGiftBoxes } from "../../mock/mockGiftBoxes";
import { getGiftBoxImage } from "../../utils/giftBoxImages";

// Shipping form state used during checkout.
type ShippingForm = {
  fullName: string;
  address: string;
  city: string;
  notes: string;
};

// Structure used to group cart items that belong to the same premade gift box.
type GiftBoxGroup = {
  slug: string;
  name: string;
  imageKey?: string;
  items: CartItem[];
};

// Eagerly import all product images so they can be resolved by filename at runtime.
const productImageModules = import.meta.glob(
  "../../assets/products/*.{jpg,jpeg,png,webp}",
  {
    eager: true,
    import: "default",
  }
) as Record<string, string>;

// Resolve an imported product image by its file name.
function getImageByFileName(fileName: string) {
  const entry = Object.entries(productImageModules).find(([path]) =>
    path.toLowerCase().endsWith(`/products/${fileName.toLowerCase()}`)
  );

  return entry ? entry[1] : "";
}

// Normalize text to simplify case-insensitive matching.
function normalizeText(value: string | undefined | null) {
  return String(value || "").trim().toLowerCase();
}

// Resolve a fallback image for checkout items based on their product name.
function getCheckoutItemImageByName(itemName: string) {
  const normalizedName = normalizeText(itemName);

  // Manual fallback map for known product names.
  const fallbackMapByName: Record<string, string> = {
    "relax tea box": getImageByFileName("tea-1.jpg"),
    "vanilla cashmere & honey bourbon candle": getImageByFileName("ambient-3.jpg"),
    "botanical reed diffuser": getImageByFileName("ambient-1.jpg"),
    "bubble candle": getImageByFileName("ambient-2.jpg"),
    "soy candle": getImageByFileName("ambient-4.jpg"),
    "lavender healing candle": getImageByFileName("ambient-5.jpg"),
    "amber & sandalwood candle": getImageByFileName("ambient-6.jpg"),
    "relax tea set": getImageByFileName("tea-1.jpg"),
    "aromatherapy candle": getImageByFileName("ambient-3.jpg"),
    "artisan chocolates": getImageByFileName("box-1.jpg"),
    "premium notebook": getImageByFileName("box-1.jpg"),
  };

  if (fallbackMapByName[normalizedName]) {
    return fallbackMapByName[normalizedName];
  }

  // Generic fallbacks based on keywords in the product name.
  if (normalizedName.includes("candle")) {
    return getImageByFileName("ambient-3.jpg");
  }

  if (normalizedName.includes("tea")) {
    return getImageByFileName("tea-1.jpg");
  }

  if (normalizedName.includes("chocolate")) {
    return getImageByFileName("box-1.jpg");
  }

  // Final fallback image when no specific match is found.
  return getImageByFileName("box-1.jpg");
}

// Resolve the preferred API base URL from env vars, with a localhost fallback.
function getApiBaseUrl(): string {
  const fromEnv =
    (import.meta as any).env?.VITE_API_GATEWAY_URL ||
    (import.meta as any).env?.VITE_API_BASE_URL;

  const base = (fromEnv || "http://localhost:4000") as string;
  return base.replace(/\/$/, "");
}

// Resolve the direct order-service base URL used as fallback when the gateway is unavailable.
function getOrderServiceBaseUrl(): string {
  const fromEnv = (import.meta as any).env?.VITE_ORDER_SERVICE_URL;
  const base = (fromEnv || "http://localhost:3003") as string;
  return base.replace(/\/$/, "");
}

// Try to collect an auth token from user data and browser storage.
function getAuthToken(user: any): string | null {
  //  also try to read token from authUser stored in localStorage
  let authUserToken: string | null = null;

  try {
    const rawAuthUser = localStorage.getItem("authUser");
    const parsedAuthUser = rawAuthUser ? JSON.parse(rawAuthUser) : null;

    authUserToken =
      parsedAuthUser?.token ||
      parsedAuthUser?.accessToken ||
      parsedAuthUser?.jwt ||
      null;
  } catch (error) {
    console.error("Failed to parse authUser from localStorage:", error);
  }

  // Return the first available token source.
  return (
    user?.token ||
    user?.accessToken ||
    user?.jwt ||
    localStorage.getItem("authToken") ||
    authUserToken ||
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("jwt") ||
    sessionStorage.getItem("authToken") ||
    sessionStorage.getItem("token") ||
    sessionStorage.getItem("accessToken") ||
    sessionStorage.getItem("jwt") ||
    null
  );
}

// Request a Stripe checkout session from the backend.
async function createCheckoutSession(
  baseUrl: string,
  payload: {
    orderId: number;
    userId: number;
    displayItems?: Array<{
      name: string;
      description?: string;
      unitPrice: number;
      quantity: number;
    }>;
  },
  token: string | null
): Promise<{ url: string; sessionId?: string }> {
  const res = await fetch(`${baseUrl}/api/v1/payments/create-checkout-session`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  let data: any = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    //  ignore JSON parse errors and keep HTTP status handling
  }

  // Convert non-2xx responses into a readable error.
  if (!res.ok) {
    const msg = data?.message || `HTTP ${res.status} (${res.statusText})`;
    const err: any = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  // The backend must return a Stripe redirect URL.
  if (!data?.url) {
    throw new Error("Checkout session created but no Stripe URL returned");
  }

  return data;
}

// Checkout page used to collect shipping info, create the order, and redirect to Stripe.
export function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();

  // Group cart items into premade gift boxes and standalone products.
  const grouped = useMemo(() => {
    const giftBoxesMap = new Map<string, GiftBoxGroup>();
    const standaloneItems: CartItem[] = [];

    for (const item of items) {
      if (item.sourceBoxSlug && item.sourceBoxName) {
        const existing = giftBoxesMap.get(item.sourceBoxSlug);

        if (existing) {
          // Add more items to an already existing gift box group.
          existing.items.push(item);
        } else {
          // Create a new group for this premade gift box.
          giftBoxesMap.set(item.sourceBoxSlug, {
            slug: item.sourceBoxSlug,
            name: item.sourceBoxName,
            imageKey: item.sourceBoxImageKey,
            items: [item],
          });
        }
      } else {
        // Keep standalone products in a separate list.
        standaloneItems.push(item);
      }
    }

    return {
      giftBoxes: Array.from(giftBoxesMap.values()),
      standaloneItems,
    };
  }, [items]);

  // Number of grouped premade gift boxes.
  const premadeBoxesCount = grouped.giftBoxes.length;

  // Total quantity of standalone products.
  const standaloneProductsCount = grouped.standaloneItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  // Shipping form state.
  const [form, setForm] = useState<ShippingForm>({
    fullName: "",
    address: "",
    city: "",
    notes: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // keep the same idempotency key for retries of the same checkout attempt
  const idempotencyKeyRef = useRef<string | null>(null);

  // Show an empty state if the cart has no items.
  if (items.length === 0) {
    return (
      <div className="checkout-empty">
        <h1 className="checkout-empty__title">Checkout</h1>
        <p className="checkout-empty__text">Your cart is empty.</p>
        <div className="checkout-empty__actions">
          <Link to="/cart" className="btn btn-secondary">
            Back to cart
          </Link>
        </div>
      </div>
    );
  }

  // Prevent checkout when the user is not authenticated.
  if (!user) {
    return (
      <div className="checkout-empty">
        <h1 className="checkout-empty__title">Checkout</h1>
        <p className="checkout-empty__text" style={{ color: "red" }}>
          You must be logged in to place an order.
        </p>
        <div className="checkout-empty__actions">
          <Link to="/cart" className="btn btn-secondary">
            Back to cart
          </Link>
        </div>
      </div>
    );
  }

  // Update a shipping form field.
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // Create the order, create a Stripe checkout session, and redirect the user.
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!user) {
      setError("Cannot detect your user. Please log out and log in again.");
      return;
    }

    const userId = Number((user as any).id);
    if (!userId || isNaN(userId)) {
      setError("Invalid user id. Please log out and log in again.");
      return;
    }

    // Validate required shipping fields before starting checkout.
    if (!form.fullName || !form.address || !form.city) {
      setError("Please fill in name, address and city.");
      return;
    }

    try {
      setLoading(true);

      const orderPayload: CreateOrderPayload = {
        userId,
        // keep real technical items for order creation and payment
        items: items.map((it) => ({
          productId: it.productId,
          quantity: it.quantity,
          unitPrice: it.price,
        })),
        shipping: {
          fullName: form.fullName,
          address: form.address,
          city: form.city,
          notes: form.notes,
        },
      };

      //  generate idempotency key once per checkout attempt
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          globalThis.crypto?.randomUUID?.() ?? String(Date.now());
      }

      //  first create the order
      const created: any = await createOrder(orderPayload, idempotencyKeyRef.current);
      const orderId = Number(created?.id);

      if (!orderId || isNaN(orderId)) {
        throw new Error("Order created but missing order id");
      }

      // English comment: then create Stripe checkout session and redirect
      const token = getAuthToken(user);
      const displayItems = [
        // Build display items for grouped premade gift boxes.
        ...grouped.giftBoxes.map((group) => {
          const relatedBox =
            mockGiftBoxes.find((box) => box.slug === group.slug) ?? null;

          const groupTotal = group.items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0,
          );

          return {
            name: group.name,
            description:
              ((relatedBox as any)?.insideHighlights as string[] | undefined)
                ?.slice(0, 2)
                .join(" · ") ?? "Curated premium selection",
            unitPrice: Number(groupTotal.toFixed(2)),
            quantity: 1,
          };
        }),

        // Build display items for standalone products.
        ...grouped.standaloneItems.map((it) => ({
          name: it.name,
          unitPrice: Number(it.price.toFixed(2)),
          quantity: it.quantity,
        })),
      ];   

      const payload = {
        orderId,
        userId,
        displayItems,
      };
      const apiBase = getApiBaseUrl();
      const orderSvcBase = getOrderServiceBaseUrl();

      let session: { url: string; sessionId?: string } | null = null;

      try {
        //  preferred route through API Gateway
        session = await createCheckoutSession(apiBase, payload, token);
      } catch (err: any) {
        //  fallback directly to order-service for proxy/gateway issues
        const status = err?.status;
        if (status === 404 || status === 502 || status === 503) {
          session = await createCheckoutSession(orderSvcBase, payload, token);
        } else {
          throw err;
        }
      }

      // Clear the cart only after the checkout session has been created successfully.
      clearCart();

      //  redirect user to Stripe Checkout
      window.location.href = session.url;
    } catch (err: any) {
      console.error("Error during checkout/payment:", err);

      setError(
        err?.response?.data?.message ||
          err?.data?.message ||
          err?.message ||
          "Failed to start payment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="checkout-page">
      <Link to="/cart" className="checkout-page__backLink">
        ← Back to cart
      </Link>

      <div className="checkout-page__header">
        <div>
          <p className="checkout-page__eyebrow">GiftMate checkout</p>
          <h1 className="checkout-page__title">Checkout</h1>
          <p className="checkout-page__subtitle">
            Enter your shipping details and continue to Stripe payment.
          </p>
        </div>
      </div>

      {/* Error message shown when order creation or Stripe session creation fails */}
      {error && <div className="checkout-page__error">{error}</div>}

      <div className="checkout-layout">
        <div className="checkout-formCard">
          <h2 className="checkout-formCard__title">Shipping details</h2>

          <form onSubmit={handleSubmit} className="checkout-form">
            <div className="checkout-form__field">
              <label className="checkout-form__label" htmlFor="fullName">
                Full name
              </label>
              <input
                id="fullName"
                className="checkout-form__input"
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="checkout-form__field">
              <label className="checkout-form__label" htmlFor="address">
                Address
              </label>
              <input
                id="address"
                className="checkout-form__input"
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="checkout-form__field">
              <label className="checkout-form__label" htmlFor="city">
                City
              </label>
              <input
                id="city"
                className="checkout-form__input"
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="checkout-form__field">
              <label className="checkout-form__label" htmlFor="notes">
                Notes (optional)
              </label>
              <textarea
                id="notes"
                className="checkout-form__textarea"
                name="notes"
                value={form.notes}
                onChange={handleChange}
              />
            </div>

            <div className="checkout-form__actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Redirecting to payment..." : "Pay with Stripe"}
              </button>
            </div>
          </form>
        </div>

        <div className="checkout-summary">
          <h2 className="checkout-summary__title">Order summary</h2>

          <div className="checkout-summary__list">
            {grouped.giftBoxes.map((group) => {
              const relatedBox =
                mockGiftBoxes.find((box) => box.slug === group.slug) ?? null;

              const imageSrc = relatedBox ? getGiftBoxImage(relatedBox) : "";
              const lineTotal = group.items.reduce(
                (sum, item) => sum + item.price * item.quantity,
                0,
              );

              return (
                <div key={group.slug} className="checkout-summary__item">
                  <div className="checkout-summary__itemImageWrap">
                    {imageSrc ? (
                      <img
                        src={imageSrc}
                        alt={group.name}
                        className="checkout-summary__itemImage"
                      />
                    ) : (
                      // Fallback shown when a premade gift box image is missing.
                      <div className="checkout-summary__itemImageFallback">No image</div>
                    )}
                  </div>

                  <div className="checkout-summary__itemContent">
                    <h3 className="checkout-summary__itemName">{group.name}</h3>
                    <p className="checkout-summary__itemMeta">
                      {((relatedBox as any)?.insideHighlights as string[] | undefined)
                        ?.slice(0, 2)
                        .join(" · ") ?? "Curated premium selection"}
                    </p>
                  </div>

                  <div className="checkout-summary__itemTotal">
                    € {lineTotal.toFixed(2)}
                  </div>
                </div>
              );
            })}

            {grouped.standaloneItems.map((it) => {
              const imageSrc = getCheckoutItemImageByName(it.name);

              return (
                <div
                  key={`${it.productId}-${it.sourceBoxSlug ?? "standalone"}`}
                  className="checkout-summary__item"
                >
                  <div className="checkout-summary__itemImageWrap">
                    {imageSrc ? (
                      <img
                        src={imageSrc}
                        alt={it.name}
                        className="checkout-summary__itemImage"
                      />
                    ) : (
                      // Fallback shown when no standalone product image is resolved.
                      <div className="checkout-summary__itemImageFallback">No image</div>
                    )}
                  </div>

                  <div className="checkout-summary__itemContent">
                    <h3 className="checkout-summary__itemName">{it.name}</h3>
                    <p className="checkout-summary__itemMeta">
                      {it.quantity} × € {it.price.toFixed(2)}
                    </p>
                  </div>

                  <div className="checkout-summary__itemTotal">
                    € {(it.price * it.quantity).toFixed(2)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="checkout-summary__rows">
            {premadeBoxesCount > 0 && (
              <div className="checkout-summary__row">
                <span>Premade boxes</span>
                <span>{premadeBoxesCount}</span>
              </div>
            )}

            {standaloneProductsCount > 0 && (
              <div className="checkout-summary__row">
                <span>Single products</span>
                <span>{standaloneProductsCount}</span>
              </div>
            )}

            <div className="checkout-summary__row">
              <span>Subtotal</span>
              <span>€ {totalPrice.toFixed(2)}</span>
            </div>

            <div className="checkout-summary__row">
              <span>Shipping</span>
              <span>Calculated by Stripe</span>
            </div>
          </div>

          <div className="checkout-summary__total">
            <span>Total</span>
            <span>€ {totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}