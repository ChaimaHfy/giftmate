import { apiClient } from "./axiosInstance";

// Type representing a product returned by the admin product endpoints.
export type AdminProduct = {
  id: number;
  name: string;
  description?: string | null;
  // Price may come back from the API as a string or a number.
  price: string | number;
  category?: string | null;
  // Optional image key used to resolve the product image on the frontend.
  imageKey?: string | null;
  // Flag used to determine whether the product is active or soft-deleted.
  is_active?: number | boolean;
  created_at?: string;
  updated_at?: string;
};

// Payload used to create a new product from the admin panel.
export type AdminCreateProductPayload = {
  name: string;
  price: number;
  description?: string | null;
  category?: string | null;
  imageKey?: string | null;
};

// Payload used to update an existing product from the admin panel.
export type AdminUpdateProductPayload = {
  name?: string;
  price?: number;
  description?: string | null;
  category?: string | null;
  imageKey?: string | null;
  // Allows toggling active/inactive state during update.
  is_active?: boolean;
};

// Fetch the full list of products for admin management.
export async function adminFetchProducts(): Promise<AdminProduct[]> {
  const res = await apiClient.get<AdminProduct[]>("/api/v1/products");
  return res.data || [];
}

// Create a new product using the admin API.
export async function adminCreateProduct(
  payload: AdminCreateProductPayload
): Promise<AdminProduct> {
  const res = await apiClient.post<AdminProduct>("/api/v1/products", payload);
  return res.data;
}

// Update an existing product by id using the admin API.
export async function adminUpdateProduct(
  id: number,
  payload: AdminUpdateProductPayload
): Promise<AdminProduct> {
  const res = await apiClient.put<AdminProduct>(`/api/v1/products/${id}`, payload);
  return res.data;
}

// Delete or deactivate a product by id using the admin API.
export async function adminDeleteProduct(id: number): Promise<void> {
  await apiClient.delete(`/api/v1/products/${id}`);
}