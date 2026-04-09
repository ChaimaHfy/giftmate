import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchProducts, type Product } from "../../services/api/catalogApi";
import { Section } from "../../components/ui/Section";
import { Card, CardBody } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";


// Eagerly import all product images from the local assets folder.
const productImageModules = import.meta.glob(
  "../../assets/products/*.{jpg,jpeg,png,webp}",
  {
    eager: true,
    import: "default",
  }
) as Record<string, string>;

// Resolve a local product image by matching the file name.
function getImageByFileName(fileName: string) {
  const entry = Object.entries(productImageModules).find(([path]) =>
    path.toLowerCase().endsWith(`/products/${fileName.toLowerCase()}`)
  );

  return entry ? entry[1] : "";
}

// Normalize text to support case-insensitive comparisons.
function normalizeText(value: string | undefined | null) {
  return String(value || "").trim().toLowerCase();
}

// Resolve the best image for a product using imageKey first, then fallback by product name.
function getProductImage(product: Product) {
  if (product.imageKey) {
    const mapped = getImageByFileName(product.imageKey);
    if (mapped) return mapped;
  }

  const productName = normalizeText(product.name);

  // Simple fallback mapping for known product names.
  const fallbackMapByName: Record<string, string> = {
    "relax tea box": getImageByFileName("tea-1.jpg"),
    "candle": getImageByFileName("ambient-3.jpg"),
  };

  return fallbackMapByName[productName] || getImageByFileName("box-1.jpg");
}

// Return specific image styles depending on the product type.
function getProductImageStyle(product: Product): React.CSSProperties {
  const productName = normalizeText(product.name);

  // Use contain mode for tall or narrow decorative products.
  if (
    productName.includes("candle") ||
    productName.includes("diffuser") ||
    productName.includes("reed")
  ) {
    return {
      objectFit: "contain",
      objectPosition: "center",
      background: "#f6efe7",
      padding: 8,
    };
  }

  // Default image style for regular catalog items.
  return {
    objectFit: "cover",
    objectPosition: "center",
    background: "transparent",
    padding: 0,
  };
}

// Catalog page that loads and displays all products.
export function ProductListPage() {
  // Full product list loaded from the backend catalog API.
  const [products, setProducts] = useState<Product[]>([]);
  // Loading state for the initial fetch.
  const [loading, setLoading] = useState(true);
  // Error message shown when the catalog cannot be loaded.
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");
        const data = await fetchProducts();
        setProducts(data);
      } catch (err: any) {
        console.error("Error loading products:", err);
        setError("Failed to load products");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  // Enrich products with resolved local image sources for rendering.
  const productCards = useMemo(() => {
    return products.map((product) => ({
      ...product,
      imageSrc: getProductImage(product),
    }));
  }, [products]);

  if (loading) {
    return (
      <Section>
        <h1 className="page-title">Catalog</h1>
        <p className="page-subtitle">
          Browse our products and discover curated gift ideas.
        </p>
        <p className="muted">Loading products...</p>
      </Section>
    );
  }

  if (error) {
    return (
      <Section>
        <h1 className="page-title">Catalog</h1>
        <p className="page-subtitle">
          Browse our products and discover curated gift ideas.
        </p>
        <p style={{ color: "red" }}>{error}</p>
      </Section>
    );
  }

  return (
    <Section>
      <h1 className="page-title">Catalog</h1>
      <p className="page-subtitle">
        Browse our products and discover curated gift ideas.
      </p>

      {/* Empty state when no products are returned from the API */}
      {productCards.length === 0 && (
        <p className="muted">No products found.</p>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
          gap: 16,
          width: "100%",
        }}
      >
        {productCards.map((p) => (
          <Card key={p.id} style={{ height: "100%" }}>
            <CardBody style={{ height: "100%" }}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  height: "100%",
                }}
              >
                {p.imageSrc ? (
                  <img
                    src={p.imageSrc}
                    alt={p.name}
                    style={{
                      width: "100%",
                      height: 290,
                      borderRadius: 14,
                      border: "1px solid var(--gm-border)",
                      display: "block",
                      ...getProductImageStyle(p),
                    }}
                  />
                ) : (
                  // Fallback shown when no product image is available.
                  <div
                    style={{
                      width: "100%",
                      height: 290,
                      borderRadius: 14,
                      border: "1px solid var(--gm-border)",
                      background: "var(--gm-bg)",
                      display: "grid",
                      placeItems: "center",
                      color: "var(--gm-muted)",
                    }}
                  >
                    No image
                  </div>
                )}

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    alignItems: "flex-start",
                    marginTop: 2,
                  }}
                >
                  <div>
                    <h3 style={{ margin: 0 }}>{p.name}</h3>
                  </div>
                  <div style={{ fontWeight: 800, whiteSpace: "nowrap" }}>
                    € {Number(p.price).toFixed(2)}
                  </div>
                </div>

                {/* Show product description only when it exists */}
                {p.description && (
                  <p
                    className="muted"
                    style={{
                      margin: 0,
                      lineHeight: 1.45,
                      minHeight: 80,
                    }}
                  >
                    {p.description}
                  </p>
                )}

                <div style={{ marginTop: "auto", paddingTop: 4 }}>
                  <Link
                    to={`/catalog/${p.id}`}
                    style={{ textDecoration: "none" }}
                  >
                    <Button>View details</Button>
                  </Link>
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </Section>
  );
}