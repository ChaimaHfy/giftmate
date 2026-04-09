import { useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { mockGiftBoxes } from "../../mock/mockGiftBoxes";
import { mockProducts } from "../../mock/mockProducts";
import { Section } from "../../components/ui/Section";
import { Button } from "../../components/ui/Button";
import { getGiftBoxImage } from "../../utils/giftBoxImages";

// Page that shows the full details of a premade gift box.
export function GiftBoxDetailsPage() {
  // Read the gift box slug from the route parameters.
  const params = useParams<{ boxSlug: string }>();
  const boxSlug = params.boxSlug ?? "";
  const navigate = useNavigate();
  // Access cart actions from the cart context.
  const cart = useCart() as any;

  // Find the selected gift box using the slug from the URL.
  const box = useMemo(() => mockGiftBoxes.find((b) => b.slug === boxSlug), [boxSlug]);

  // Fallback UI when the requested gift box does not exist.
  if (!box) {
    return (
      <Section>
        <h1 className="page-title">Gift box not found</h1>
        <p className="page-subtitle">The requested gift box does not exist.</p>
        <Link to="/gift-boxes" style={{ textDecoration: "none" }}>
          <Button variant="secondary">Back to gift boxes</Button>
        </Link>
      </Section>
    );
  }

  // Load all mock products included in the selected gift box.
  const products = useMemo(
    () => mockProducts.filter((p) => box.productIds.includes(p.id)),
    [box.productIds]
  );

  // Resolve the main image shown for the gift box.
  const imageSrc = getGiftBoxImage(box);

  // Add all products from the premade box to the cart and preserve box metadata.
  function handleAddToCart() {
    const currentBox = box;
    if (!currentBox) return;

    // add technical real products, but tag them with box metadata
    for (const p of products) {
      // Preferred cart API: add a product with extra metadata about the source box.
      if (typeof cart.addItem === "function") {
        cart.addItem({
          productId: p.catalogProductId,
          name: p.name,
          price: p.price,
          sourceBoxSlug: currentBox.slug,
          sourceBoxName: currentBox.name,
          sourceBoxImageKey: currentBox.imageKey,
          sourceBoxPrice: currentBox.price,
        });
        continue;
      }

      // Fallback cart API: add product by id and quantity.
      if (typeof cart.addToCart === "function") {
        cart.addToCart(p.id, 1);
        continue;
      }

      // Additional fallback cart API: add full product object.
      if (typeof cart.addProduct === "function") {
        cart.addProduct(p, 1);
        continue;
      }
    }

    // Redirect the user to the cart after adding the box items.
    navigate("/cart");
  }

  return (
    <Section>
      <Link to="/gift-boxes" className="product-detail__backLink">
        ← Back to gift boxes
      </Link>

      <div className="gift-box-detail">
        <div className="gift-box-detail__media">
          <div className="gift-box-detail__imageCard">
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={box.name}
                className="gift-box-detail__image"
              />
            ) : (
              // Fallback displayed when no image is available.
              <div className="gift-box-detail__imageFallback">No image</div>
            )}
          </div>
        </div>

        <div className="gift-box-detail__content">
          <p className="gift-box-detail__eyebrow">GiftMate curated box</p>

          <h1 className="gift-box-detail__title">{box.name}</h1>

          <p className="gift-box-detail__lead">{box.shortDescription}</p>

          <div className="gift-box-detail__priceBlock">
            <span className="gift-box-detail__priceLabel">Total</span>
            <span className="gift-box-detail__priceValue">
              € {box.price.toFixed(2)}
            </span>
          </div>

          <div className="gift-box-detail__meta">
            <span className="gift-box-detail__pill">Curated selection</span>
            <span className="gift-box-detail__pill">{box.occasion}</span>
          </div>

          <div className="gift-box-detail__inside">
            <h3 className="gift-box-detail__insideTitle">What&apos;s inside</h3>

            <div className="gift-box-detail__items">
              {/* Render the highlight list that describes the contents of the box */}
              {box.insideHighlights.map((highlight, index) => (
                <div key={`${box.id}-highlight-${index}`} className="gift-box-detail__itemRow">
                  <div>
                    <div className="gift-box-detail__itemName">{highlight}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="gift-box-detail__actions">
            {/* Link to the gift wizard prefilled with this box */}
            <Link to={`/create-gift?box=${box.slug}`} style={{ textDecoration: "none" }}>
              <Button type="button">Customize this box</Button>
            </Link>

            <Button variant="secondary" type="button" onClick={handleAddToCart}>
              Add to cart
            </Button>
          </div>
        </div>
      </div>
    </Section>
  );
}