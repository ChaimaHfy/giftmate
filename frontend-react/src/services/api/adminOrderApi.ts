// src/services/api/adminOrderApi.ts
// Admin API for managing orders (list all + update status)

import { apiClient } from "./axiosInstance";
import type { OrderDetail, OrderHeader } from "./orderApi";

export type AdminUpdateOrderStatusPayload = {
  status: "CONFIRMED" | "SHIPPED" | "DELIVERED";
};

// admin sees all orders via gateway (it does not force userId filter for ADMIN)
export async function adminFetchAllOrders(): Promise<OrderHeader[]> {
  const res = await apiClient.get<OrderHeader[]>("/api/v1/orders");
  return res.data || [];
}

// admin can open any order details via gateway
export async function adminFetchOrderById(id: number): Promise<OrderDetail> {
  const res = await apiClient.get<OrderDetail>(`/api/v1/orders/${id}`);
  return res.data;
}

// admin updates order status (gateway protects this route with requireAdmin)
export async function adminUpdateOrderStatus(
  id: number,
  payload: AdminUpdateOrderStatusPayload
): Promise<OrderDetail> {
  const res = await apiClient.patch<OrderDetail>(`/api/v1/orders/${id}/status`, payload);
  return res.data;
}
