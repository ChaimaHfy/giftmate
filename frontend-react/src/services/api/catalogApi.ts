// src/services/api/catalogApi.ts

import { apiClient } from "./axiosInstance";

// Type representing a product returned by the catalog API.
export type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: string | null;
  // Optional image key used by the frontend to resolve a local asset.
  imageKey?: string | null;
};

// Fetch the full list of catalog products.
export async function fetchProducts(): Promise<Product[]> {
  const res = await apiClient.get<Product[]>("/api/v1/products");
  return res.data;
}

// Fetch the detail of a single product by its id.
export async function fetchProductById(productId: string): Promise<Product> {
  const res = await apiClient.get<Product>(`/api/v1/products/${productId}`);
  return res.data;
}