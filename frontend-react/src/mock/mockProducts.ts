// Supported occasion categories used to tag products and gift boxes.
export type OccasionSlug = "birthday" | "graduation" | "relax";

// Type representing a mock product used in the frontend catalog and gift builder.
export type MockProduct = {
  id: string;
  // Reference to the real catalog product ID from the backend/database.
  catalogProductId: number;
  name: string;
  price: number;
  // direct image URL, if provided.
  imageUrl?: string;
  // local/static image key used to resolve product images.
  imageKey?: string;
  // List of occasions this product is suitable for.
  occasionTags: OccasionSlug[];
  shortDescription: string;
};

// Mock product data used for UI development and testing.
export const mockProducts: MockProduct[] = [
  {
    id: "prod-tea-set",
    catalogProductId: 1, 
    name: "Relax Tea Set",
    price: 24.9,
    occasionTags: ["birthday", "relax"],
    shortDescription: "Herbal tea selection with a ceramic mug.",
    imageKey: "tea-1.jpg",
  },
  {
    id: "prod-candle",
    catalogProductId: 2, 
    name: "Aromatherapy Candle",
    price: 15.5,
    occasionTags: ["birthday", "relax"],
    shortDescription: "Lavender scented candle for cosy evenings.",
    imageKey: "ambient-3.jpg",
  },
  {
    id: "prod-notebook",
    catalogProductId: 4, 
    name: "Premium Notebook",
    price: 12.0,
    occasionTags: ["graduation"],
    shortDescription: "Hardcover notebook for new projects.",
    imageKey: "box-1.jpg",
  },
  {
    id: "prod-chocolate",
    catalogProductId: 5, 
    name: "Artisan Chocolates",
    price: 18.0,
    occasionTags: ["birthday", "relax", "graduation"],
    shortDescription: "Assorted chocolate box handcrafted by local makers.",
    imageKey: "box-1.jpg",
  },
];