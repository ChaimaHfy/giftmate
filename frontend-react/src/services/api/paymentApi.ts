import { apiClient } from "./axiosInstance";

export type CreateCheckoutSessionPayload = {
  orderId: number;
  userId: number;
};

export type CheckoutSessionResponse = {
  url: string;
  sessionId?: string;
};

// Create a Stripe checkout session for an existing unpaid order
export async function createCheckoutSessionForOrder(
  payload: CreateCheckoutSessionPayload
): Promise<CheckoutSessionResponse> {
  const res = await apiClient.post<CheckoutSessionResponse>(
    "/api/v1/payments/create-checkout-session",
    payload
  );

  return res.data;
}