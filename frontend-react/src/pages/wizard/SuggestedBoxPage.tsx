import { useEffect, useMemo, useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import type { GiftBoxSuggestion } from "../../services/api/wizardApi";
import { useCart } from "../../context/CartContext";
import { Section } from "../../components/ui/Section";
import { Button } from "../../components/ui/Button";
import { mockProducts } from "../../mock/mockProducts";
import { getProductImage } from "../../utils/productImages";

// Router state expected when navigating to this page.
type LocationState = {
  suggestion?: GiftBoxSuggestion;
};

 

// Safely normalize numeric values coming from API or local data.
function toNumber(value: number | string | null | undefined) {
  const n = typeof value === "string" ? Number(value) : value ?? 0;
  return Number.isFinite(n) ? n : 0;
}

// Page showing the generated gift box suggestion and allowing product selection.
export function SuggestedBoxPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addItem } = useCart();

  // Read the suggestion passed through router state.
  const state = location.state as LocationState | null;
  const suggestion = state?.suggestion;

  // Feedback message shown after user actions.
  const [feedback, setFeedback] = useState("");
  // Track which suggested products are currently selected.
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  // Enrich suggested API products with local descriptions and resolved images.
  const enrichedProducts = useMemo(() => {
  if (!suggestion) return [];

  return suggestion.products.map((product) => {
    const normalizedId = String(product.id);

    // Try to match the suggested product with local mock metadata.
    const localMeta =
      mockProducts.find((p) => p.id === normalizedId) ||
      mockProducts.find(
        (p) => p.name.trim().toLowerCase() === String(product.name || "").trim().toLowerCase()
      );

    const resolvedImageKey =
      (product as any).imageKey ||
      (product as any).image_key ||
      localMeta?.imageKey ||
      "";

    return {
      ...product,
      normalizedId,
      shortDescription:
        localMeta?.shortDescription || "Curated product selected for this gift box.",
      imageKey: resolvedImageKey,
      imageSrc: getProductImage({
        name: product.name,
        imageKey: resolvedImageKey,
      }),
    };
  });
}, [suggestion]);

  // Keep only the products currently selected by the user.
  const selectedProducts = useMemo(() => {
    return enrichedProducts.filter((product) =>
      selectedProductIds.includes(product.normalizedId)
    );
  }, [enrichedProducts, selectedProductIds]);

  // Compute the total price of the currently selected products.
  const selectedTotal = useMemo(() => {
    return selectedProducts.reduce((sum, product) => sum + toNumber(product.price), 0);
  }, [selectedProducts]);

  useEffect(() => {
    if (!suggestion) return;
    // Preselect all suggested products when the page loads.
    setSelectedProductIds(suggestion.products.map((p) => String(p.id)));
  }, [suggestion]);

  // Toggle a product in or out of the current selection.
  function toggleProduct(productId: string) {
    setSelectedProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }

  // Add all currently selected products to the cart.
  function handleAddSelectedToCart() {
    if (!selectedProducts.length) {
      setFeedback("Select at least one product first.");
      return;
    }

    selectedProducts.forEach((product) => {
      addItem({
        // Use the numeric product id when valid, otherwise generate a temporary fallback id.
        productId: Number.isNaN(Number(product.id)) ? Date.now() + Math.random() : Number(product.id),
        name: product.name,
        price: toNumber(product.price),
      });
    });

    setFeedback(`${selectedProducts.length} product(s) added to cart.`);
  }

  // Fallback state when no suggestion was passed to the page.
  if (!suggestion) {
    return (
      <Section>
        <div className="suggested-box-empty">
          <h1 className="suggested-box-empty__title">No suggested gift box found</h1>
          <p className="suggested-box-empty__text">
            Go back to the wizard and generate a new suggestion.
          </p>

          <div className="suggested-box-empty__actions">
            <Button type="button" onClick={() => navigate("/create-gift")}>
              Back to wizard
            </Button>
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section>
      <div className="suggested-box-page">
        <div className="suggested-box-page__header">
          <div>
            <Link to="/create-gift" className="suggested-box-page__backLink">
              ← Back to wizard
            </Link>

            <p className="suggested-box-page__eyebrow">GiftMate suggestion</p>
            <h1 className="suggested-box-page__title">{suggestion.boxName}</h1>
            <p className="suggested-box-page__subtitle">
              Choose which products you want to keep in your personalized gift box.
            </p>
          </div>
        </div>

        {/* Feedback message after selection/cart actions */}
        {feedback && <div className="suggested-box-page__feedback">{feedback}</div>}

        <div className="suggested-box-layout">
          <div className="suggested-box-products">
            <div className="suggested-box-products__head">
              <h2 className="suggested-box-products__title">Included products</h2>
              <p className="suggested-box-products__text">
                Add or remove products before sending them to cart.
              </p>
            </div>

            <div className="suggested-box-products__grid">
              {enrichedProducts.map((product) => {
                const isSelected = selectedProductIds.includes(product.normalizedId);

                return (
                  <div
                    key={product.normalizedId}
                    className={
                      "suggested-box-product" +
                      (isSelected ? " suggested-box-product--selected" : "")
                    }
                  >
                    <div className="suggested-box-product__imageWrap">
                      {product.imageSrc ? (
                        <img
                          src={product.imageSrc}
                          alt={product.name}
                          className="suggested-box-product__image"
                        />
                      ) : (
                        // Fallback shown when no product image is available.
                        <div className="suggested-box-product__imageFallback">No image</div>
                      )}
                    </div>

                    <div className="suggested-box-product__body">
                      <div className="suggested-box-product__top">
                        <h3 className="suggested-box-product__name">{product.name}</h3>
                        <div className="suggested-box-product__price">
                          € {toNumber(product.price).toFixed(2)}
                        </div>
                      </div>

                      <p className="suggested-box-product__description">
                        {product.shortDescription}
                      </p>

                      {/* Show product category only when available */}
                      {product.category ? (
                        <p className="suggested-box-product__category">{product.category}</p>
                      ) : null}

                      <div className="suggested-box-product__actions">
                        <Button
                          type="button"
                          variant={isSelected ? "secondary" : undefined}
                          onClick={() => toggleProduct(product.normalizedId)}
                        >
                          {isSelected ? "Remove from box" : "Add to box"}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="suggested-box-summary">
            <h2 className="suggested-box-summary__title">Your selection</h2>

            <div className="suggested-box-summary__box">
              <div className="suggested-box-summary__row">
                <span>Box name</span>
                <strong>{suggestion.boxName}</strong>
              </div>

              <div className="suggested-box-summary__row">
                <span>Selected items</span>
                <strong>{selectedProducts.length}</strong>
              </div>

              <div className="suggested-box-summary__row">
                <span>Total</span>
                <strong>€ {selectedTotal.toFixed(2)}</strong>
              </div>
            </div>

            <div className="suggested-box-summary__list">
              {selectedProducts.length === 0 ? (
                <p className="suggested-box-summary__empty">
                  No products selected yet.
                </p>
              ) : (
                selectedProducts.map((product) => (
                  <div
                    key={`summary-${product.normalizedId}`}
                    className="suggested-box-summary__item"
                  >
                    <span>{product.name}</span>
                    <strong>€ {toNumber(product.price).toFixed(2)}</strong>
                  </div>
                ))
              )}
            </div>

            <div className="suggested-box-summary__actions">
              <Button type="button" onClick={handleAddSelectedToCart}>
                Add selected products to cart
              </Button>

              <Button type="button" variant="secondary" onClick={() => navigate("/cart")}>
                Go to cart
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </Section>
  );
}