
import { apiClient } from "./axiosInstance";

export async function sendOrderConfirmation(/* payload */) {
  // TODO: implement real call to Email/Notification Service
  return apiClient.post("/notifications/order-confirmation", {});
}
