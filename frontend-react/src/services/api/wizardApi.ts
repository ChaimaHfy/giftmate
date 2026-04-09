// src/services/api/wizardApi.ts

import { apiClient } from "./axiosInstance";

// Payload sent to the gift suggestion endpoint.
export type GiftWizardPayload = {
  occasion: string;
  recipientType: string;
  budget: number;
  interests: string[];
};

// Suggested gift box structure returned by the backend.
export type GiftBoxSuggestion = {
  boxName: string;
  totalPrice: number;
  products: Array<{
    id: number;
    name: string;
    description?: string | null;
    price: number;
    category?: string | null;
  }>;
};

// Suggest gift box via API Gateway -> Gift Builder Service
export async function suggestGiftBox(
  payload: GiftWizardPayload,
): Promise<GiftBoxSuggestion> {
  const res = await apiClient.post<GiftBoxSuggestion>(
    "/api/v1/gifts/suggest-box",
    payload,
  );
  return res.data;
}