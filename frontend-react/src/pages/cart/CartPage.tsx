// src/pages/cart/CartPage.tsx

import { Link, useNavigate } from "react-router-dom";
import { useMemo } from "react";
import { useCart, type CartItem } from "../../context/CartContext";
import { mockGiftBoxes } from "../../mock/mockGiftBoxes";
import { getGiftBoxImage } from "../../utils/giftBoxImages";

// Group structure used to aggregate cart items that belong to the same premade gift box.
type GiftBoxGroup = {
  slug: string;
  name: string;
  imageKey?: string;
  items: CartItem[];
};

// Cart page showing grouped gift boxes, standalone products, and order summary.
export function CartPage() {
  // Read cart state and cart actions from the cart context.
  const { items, totalPrice, removeItem, removeGiftBox, clearCart } = useCart();
  const navigate = useNavigate();

  // Group cart entries into premade gift boxes and standalone products.
  const grouped = useMemo(() => {
    const giftBoxesMap = new Map<string, GiftBoxGroup>();
    const standaloneItems: CartItem[] = [];

    for (const item of items) {
      // Items with a source box slug/name belong to a premade gift box.
      if (item.sourceBoxSlug && item.sourceBoxName) {
        const existing = giftBoxesMap.get(item.sourceBoxSlug);

        if (existing) {
          // Add the current item to the existing gift box group.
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
        // Items without a source box are treated as standalone products.
        standaloneItems.push(item);
      }
    }

    return {
      giftBoxes: Array.from(giftBoxesMap.values()),
      standaloneItems,
    };
  }, [items]);

  // Number of premade gift boxes currently in the cart.
  const premadeBoxesCount = grouped.giftBoxes.length;

  // Total quantity of standalone products currently in the cart.
  const standaloneProductsCount = grouped.standaloneItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  // Show a dedicated empty state when the cart has no items.
  if (items.length === 0) {
    return (
      <div className="cart-empty">
        <h1 className="cart-empty__title">Your cart is empty</h1>
        <p className="cart-empty__text">
          Add a few products or a premade gift box to continue.
        </p>

        <div className="cart-empty__actions">
          <Link to="/catalog" className="btn btn-primary">
            Go to catalog
          </Link>
          <Link to="/gift-boxes" className="btn btn-secondary">
            Explore gift boxes
          </Link>
        </div>
      </div>
    );
  }

  // Navigate to the checkout page.
  function handleGoToCheckout() {
    navigate("/checkout");
  }

  return (
    <div className="cart-page">
      <div className="cart-page__header">
        <div>
          <p className="cart-page__eyebrow">GiftMate cart</p>
          <h1 className="cart-page__title">Your cart</h1>
          <p className="cart-page__subtitle">
            Review your selected products before checkout.
          </p>
        </div>
      </div>

      <div className="cart-layout">
        <div className="cart-list">
          {grouped.giftBoxes.map((group) => {
            // Find the related mock gift box data to enrich the cart card.
            const relatedBox =
              mockGiftBoxes.find((box) => box.slug === group.slug) ?? null;

            // Resolve the preview image for the gift box.
            const imageSrc = relatedBox ? getGiftBoxImage(relatedBox) : "";
            // Compute the total price of all items contained in the grouped box entry.
            const lineTotal = group.items.reduce(
              (sum, item) => sum + item.price * item.quantity,
              0,
            );

            return (
              <div key={group.slug} className="cart-item cart-item--giftBox">
                <div className="cart-item__media">
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt={group.name}
                      className="cart-item__image cart-item__image--cover"
                    />
                  ) : (
                    // Fallback shown when no image is available for the gift box.
                    <div className="cart-item__imageFallback">No image</div>
                  )}
                </div>

                <div className="cart-item__content">
                  <div className="cart-item__top">
                    <div>
                      <p className="cart-item__eyebrow">Premade gift box</p>
                      <h2 className="cart-item__name">{group.name}</h2>
                      <p className="cart-item__meta">Curated gift box selection</p>
                      <p className="cart-item__included">
                        {relatedBox?.insideHighlights?.slice(0, 2).join(" · ") ?? "Curated premium selection"}
                      </p>
                    </div>

                    <div className="cart-item__lineTotal">
                      € {lineTotal.toFixed(2)}
                    </div>
                  </div>

                  <div className="cart-item__bottom">
                    <div className="cart-item__qty">
                      <span className="cart-item__qtyLabel">Box</span>
                      <span className="cart-item__qtyValue">1</span>
                    </div>

                    <button
                      type="button"
                      className="cart-item__remove"
                      onClick={() => removeGiftBox(group.slug)}
                    >
                      Remove box
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {grouped.standaloneItems.map((it) => (
            <div
              key={`${it.productId}-${it.sourceBoxSlug ?? "standalone"}`}
              className="cart-item"
            >
              <div className="cart-item__media">
                {/* Placeholder used for standalone products without a dedicated image */}
                <div className="cart-item__imageFallback">Product</div>
              </div>

              <div className="cart-item__content">
                <div className="cart-item__top">
                  <div>
                    <h2 className="cart-item__name">{it.name}</h2>
                    <p className="cart-item__meta">
                      Unit price: € {it.price.toFixed(2)}
                    </p>
                  </div>

                  <div className="cart-item__lineTotal">
                    € {(it.price * it.quantity).toFixed(2)}
                  </div>
                </div>

                <div className="cart-item__bottom">
                  <div className="cart-item__qty">
                    <span className="cart-item__qtyLabel">Quantity</span>
                    <span className="cart-item__qtyValue">{it.quantity}</span>
                  </div>

                  <button
                    type="button"
                    className="cart-item__remove"
                    onClick={() => removeItem(it.productId, it.sourceBoxSlug)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="cart-summary">
          <h2 className="cart-summary__title">Order summary</h2>

          <div className="cart-summary__rows">
            {premadeBoxesCount > 0 && (
              <div className="cart-summary__row">
                <span>Premade boxes</span>
                <span>{premadeBoxesCount}</span>
              </div>
            )}

            {standaloneProductsCount > 0 && (
              <div className="cart-summary__row">
                <span>Single products</span>
                <span>{standaloneProductsCount}</span>
              </div>
            )}

            <div className="cart-summary__row">
              <span>Subtotal</span>
              <span>€ {totalPrice.toFixed(2)}</span>
            </div>

            <div className="cart-summary__row">
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>
          </div>

          <div className="cart-summary__total">
            <span>Total</span>
            <span>€ {totalPrice.toFixed(2)}</span>
          </div>

          <div className="cart-summary__actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleGoToCheckout}
            >
              Go to checkout
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={clearCart}
            >
              Clear cart
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}