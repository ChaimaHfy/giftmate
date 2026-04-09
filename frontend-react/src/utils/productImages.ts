// Minimal product data needed to resolve a product image.
type ProductImageInput = {
  name?: string | null;
  imageKey?: string | null;
};

// Eagerly import all product images from the local assets folder.
const productImageModules = import.meta.glob(
  "../assets/products/**/*.{jpg,jpeg,png,webp}",
  {
    eager: true,
    import: "default",
  }
) as Record<string, string>;

// Normalize text for case-insensitive comparisons.
function normalizeText(value: string | undefined | null) {
  return String(value || "").trim().toLowerCase();
}

// Resolve a product image by matching the provided file name.
export function getProductImageByFileName(fileName: string) {
  const normalizedTarget = fileName.replace(/\\/g, "/").toLowerCase();

  const entry = Object.entries(productImageModules).find(([path]) =>
    path.replace(/\\/g, "/").toLowerCase().includes(`/products/${normalizedTarget}`)
  );

  return entry ? entry[1] : "";
}

// Resolve the best product image using imageKey first, then fallback by product name.
export function getProductImage(product: ProductImageInput) {
  if (product.imageKey) {
    const direct = getProductImageByFileName(product.imageKey);
    if (direct) return direct;
  }

  const productName = normalizeText(product.name);

  // Fallback image mapping for known product names.
  const fallbackMapByName: Record<string, string> = {
    "relax tea set": getProductImageByFileName("tea-1.jpg"),
    "relax tea box": getProductImageByFileName("tea-1.jpg"),
    "aromatherapy candle": getProductImageByFileName("ambient-3.jpg"),
    "vanilla cashmere & honey bourbon candle": getProductImageByFileName("ambient-3.jpg"),
    "botanical reed diffuser": getProductImageByFileName("ambient-1.jpg"),
    "bubble candle": getProductImageByFileName("ambient-2.jpg"),
    "soy candle": getProductImageByFileName("ambient-4.jpg"),
    "lavender healing candle": getProductImageByFileName("ambient-5.jpg"),
    "amber & sandalwood candle": getProductImageByFileName("ambient-6.jpg"),
  };

  return fallbackMapByName[productName] || "";
}