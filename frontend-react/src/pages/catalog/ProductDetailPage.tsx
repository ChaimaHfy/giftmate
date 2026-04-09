import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { fetchProductById, type Product } from "../../services/api/catalogApi";
import { useCart } from "../../context/CartContext";
import { Section } from "../../components/ui/Section";
import { Button } from "../../components/ui/Button";

// Eagerly import all local product images so they can be resolved at runtime.
const productImageModules = import.meta.glob(
  "../../assets/products/*.{jpg,jpeg,png,webp}",
  {
    eager: true,
    import: "default",
  }
) as Record<string, string>;

// Resolve an image path by matching the file name inside the imported modules.
function getImageByFileName(fileName: string) {
  const entry = Object.entries(productImageModules).find(([path]) =>
    path.toLowerCase().endsWith(`/products/${fileName.toLowerCase()}`)
  );

  return entry ? entry[1] : "";
}

// Normalize text to support case-insensitive product name matching.
function normalizeText(value: string | undefined | null) {
  return String(value || "").trim().toLowerCase();
}

// Resolve the best product image using imageKey first, then fallback by product name.
function getProductImage(product: Product) {
  // Prefer the image explicitly provided by the backend.
  if (product.imageKey) {
    const mapped = getImageByFileName(product.imageKey);
    if (mapped) return mapped;
  }

  const productName = normalizeText(product.name);

  // Fallback image mapping for known product names.
  const fallbackMapByName: Record<string, string> = {
    "relax tea box": getImageByFileName("tea-1.jpg"),
    "vanilla cashmere & honey bourbon candle": getImageByFileName("ambient-3.jpg"),
    "botanical reed diffuser": getImageByFileName("ambient-1.jpg"),
    "bubble candle": getImageByFileName("ambient-2.jpg"),
    "soy candle": getImageByFileName("ambient-4.jpg"),
    "lavender healing candle": getImageByFileName("ambient-5.jpg"),
    "amber & sandalwood candle": getImageByFileName("ambient-6.jpg"),
  };

  // Final generic fallback image when no direct match is found.
  return fallbackMapByName[productName] || getImageByFileName("box-1.jpg");
}

export function ProductDetailPage() {
  // Read productId from route params: /catalog/:productId
  const { productId } = useParams<{ productId: string }>();

  const { addItem, items } = useCart();
  const navigate = useNavigate();
  // Controls the visibility of the cart confirmation popup.
  const [showCartPopup, setShowCartPopup] = useState(false);

  // Loaded product detail from the catalog API.
  const [product, setProduct] = useState<Product | null>(null);
  // Loading state for the initial product fetch.
  const [loading, setLoading] = useState(true);
  // Error message shown when the product cannot be loaded.
  const [error, setError] = useState("");

  // Small UI message after adding to cart
 //const [feedback, setFeedback] = useState("");

  useEffect(() => {
    // If URL has no productId, we cannot load anything
    if (!productId) {
      setError("Missing product id");
      setLoading(false);
      return;
      
    }

    async function load() {
      try {
        setLoading(true);
        setError("");
        //setFeedback("");

        // Request the product details from the backend.
        const data = await fetchProductById(productId!);
        setProduct(data);
      } catch (err: any) {
        console.error("Error loading product:", err);
        if (err.response?.status === 404) {
          setError("Product not found");
        } else {
          setError("Failed to load product");
        }
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [productId]);

  // Add current product to cart
  function handleAddToCart() {
    if (!product) return;

    addItem({
      productId: product.id,
      name: product.name,
      // IMPORTANT: force number to avoid CartPage crash
      price: Number(product.price),
    });

    // Show a simple confirmation message
    setShowCartPopup(true);
  }

  if (loading) return <p>Loading product...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!product) return <p>Product not found.</p>;

  // Resolve the product image once the product is available.
  const productImageSrc = product ? getProductImage(product) : "";
  // Compute the total number of items currently in the cart.
  const cartCount = items.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
  // Compute the current cart total shown inside the popup summary.
  const cartTotal = items.reduce(
  (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
  0
);
  return (
  <Section>
    <Link to="/catalog" className="product-detail__backLink">
      ← Back to catalog
    </Link>

    <div className="product-detail">
      <div className="product-detail__media">
        <div className="product-detail__imageCard">
          {productImageSrc ? (
            <img
              src={productImageSrc}
              alt={product.name}
              className="product-detail__image"
            />
          ) : (
            // Fallback shown when the product has no resolved image.
            <div className="product-detail__imageFallback">No image</div>
          )}
        </div>
      </div>

      <div className="product-detail__content">
        <p className="product-detail__eyebrow">GiftMate product</p>

        <h1 className="product-detail__title">{product.name}</h1>

        {/* Render the description only when provided by the API */}
        {product.description ? (
          <p className="product-detail__lead">{product.description}</p>
        ) : null}

        <div className="product-detail__priceBlock">
          <span className="product-detail__priceLabel">Price</span>
          <span className="product-detail__priceValue">
            € {Number(product.price).toFixed(2)}
          </span>
        </div>

        {/* Show the category badge only when available */}
        {product.category ? (
          <div className="product-detail__meta">
            <span className="product-detail__pill">{product.category}</span>
          </div>
        ) : null}

        <div className="product-detail__actions">
          <Button type="button" onClick={handleAddToCart}>
            Add to cart
          </Button>
        </div>
      </div>
    </div>

    {/* Modal-like popup shown after the product is added to cart */}
    {showCartPopup && (
  <div
    className="cart-popup__backdrop"
    onClick={() => setShowCartPopup(false)}
  >
    <div
      className="cart-popup cart-popup--premium"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="cart-popup__header">
        <div className="cart-popup__headerLeft">
          <span className="cart-popup__check">✓</span>
          <span>Product added to your cart</span>
        </div>

        <button
          type="button"
          className="cart-popup__close"
          onClick={() => setShowCartPopup(false)}
          aria-label="Close popup"
        >
          ×
        </button>
      </div>

      <div className="cart-popup__body">
        <div className="cart-popup__product">
          <div className="cart-popup__productImageWrap">
            {productImageSrc ? (
              <img
                src={productImageSrc}
                alt={product.name}
                className="cart-popup__productImage"
              />
            ) : (
              // Fallback shown in the popup when no image is available.
              <div className="cart-popup__productImageFallback">No image</div>
            )}
          </div>

          <div className="cart-popup__productInfo">
            <h4 className="cart-popup__productName">{product.name}</h4>
            {product.category ? (
              <p className="cart-popup__productMeta">{product.category}</p>
            ) : null}
            <p className="cart-popup__productPrice">
              1 × € {Number(product.price).toFixed(2)}
            </p>
          </div>
        </div>

        <div className="cart-popup__summary">
          <p className="cart-popup__summaryTitle">
            There {cartCount === 1 ? "is" : "are"} {cartCount} item{cartCount === 1 ? "" : "s"} in your cart.
          </p>

          <div className="cart-popup__summaryRows">
            <div className="cart-popup__summaryRow">
              <span>Items</span>
              <strong>{cartCount}</strong>
            </div>
            <div className="cart-popup__summaryRow">
              <span>Total</span>
              <strong>€ {cartTotal.toFixed(2)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="cart-popup__primary"
            onClick={() => {
              setShowCartPopup(false);
              // Redirect directly to checkout from the popup.
              navigate("/checkout");
            }}
          >
            Proceed to checkout
          </button>

          <button
            type="button"
            className="cart-popup__secondary"
            onClick={() => {
              // Close the popup and stay on the catalog flow.
              setShowCartPopup(false);
            }}
          >
            Continue shopping
          </button>
        </div>
      </div>
    </div>
  </div>
)}
  </Section>
);
}