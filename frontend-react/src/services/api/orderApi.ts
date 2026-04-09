import { apiClient } from "./axiosInstance";

// Types shared by order pages
export type OrderHeader = {
  id: number;
  order_code?: string; // readable code like GM-000007
  user_id: number;
  total_amount: number | string; // DECIMAL may come as string
  status: string;
  payment_status?: string; // UNPAID / PAID / FAILED...
  paid_at?: string | null;
  created_at?: string;
  updated_at?: string;
  shipping_full_name?: string | null;
  shipping_address?: string | null;
  shipping_city?: string | null;
  shipping_notes?: string | null;
};

export type OrderItem = {
  id: number;
  order_id?: number;
  product_id: number;
  product_name?: string;
  quantity: number;
  unit_price: number | string; // DECIMAL may come as string
  line_total: number | string; // DECIMAL may come as string
  created_at?: string;
};

export type OrderDetail = OrderHeader & {
  items: OrderItem[];
};

export type CreateOrderPayload = {
  userId: number;
  items: Array<{
    productId: number;
    quantity: number;
    unitPrice?: number; // backend uses DB price, this is optional
  }>;
  shipping?: {
  fullName: string;
  address: string ;
  city : string ;
  notes? : string;
 };
};

// Gateway enforces user from JWT, no need to pass userId params
export async function fetchOrders(): Promise<OrderHeader[]> {
  const res = await apiClient.get<OrderHeader[]>("/api/v1/orders");
  return res.data;
}

// Gateway enforces ownership from JWT
export async function fetchOrderById(id: number): Promise<OrderDetail> {
  const res = await apiClient.get<OrderDetail>(`/api/v1/orders/${id}`);
  return res.data;
}

// Idempotency key must be stable for retries of the same attempt (generated in CheckoutPage)
export async function createOrder(
  payload: CreateOrderPayload,
  idempotencyKey: string
): Promise<OrderDetail> {
  const res = await apiClient.post<OrderDetail>("/api/v1/orders", payload, {
    headers: { "Idempotency-Key": idempotencyKey },
  });
  return res.data;
}
