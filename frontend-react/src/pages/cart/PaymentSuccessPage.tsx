// src/pages/cart/PaymentSuccessPage.tsx
// Payment success page shown after Stripe success redirect

import { Link, useSearchParams } from "react-router-dom";

// Page displayed after a successful Stripe payment redirect.
export function PaymentSuccessPage() {
  // Read query parameters returned by the Stripe success URL.
  const [searchParams] = useSearchParams();

  // Optional order id used to show the related order reference.
  const orderId = searchParams.get("orderId");
  // Stripe session id returned after successful checkout completion.
  const sessionId = searchParams.get("session_id");

  return (
    <div className="payment-status-page">
      <div className="payment-status-card payment-status-card--success">
        <div className="payment-status-card__iconWrap">
          <div className="payment-status-card__icon payment-status-card__icon--success">
            ✓
          </div>
        </div>

        <p className="payment-status-card__eyebrow">GiftMate payment</p>

        <h1 className="payment-status-card__title">Payment received</h1>

        <p className="payment-status-card__text">
          Your payment was completed successfully. We are waiting for the final
          confirmation update to appear in your order status.
        </p>

        {/* Show the related order id when available */}
        {orderId ? (
          <div className="payment-status-card__orderBox">
            <span className="payment-status-card__orderLabel">Order ID</span>
            <span className="payment-status-card__orderValue">#{orderId}</span>
          </div>
        ) : null}

        {/* Show a confirmation note when Stripe returns a session id */}
        {sessionId ? (
          <p className="payment-status-card__sessionText">
            Stripe session registered successfully.
          </p>
        ) : null}

        <div className="payment-status-card__notice payment-status-card__notice--success">
          If the payment status still shows as unpaid, wait a few seconds and
          refresh the orders page.
        </div>

        <div className="payment-status-card__actions">
          <Link
            to={orderId ? `/orders/${orderId}` : "/orders"}
            className="btn btn-primary"
          >
            {orderId ? "Open order details" : "Go to orders"}
          </Link>

          <Link to="/gift-boxes" className="btn btn-secondary">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}