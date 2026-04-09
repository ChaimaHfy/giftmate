// src/pages/cart/PaymentCancelPage.tsx
// Payment cancel page shown after Stripe cancel redirect

import { Link, useSearchParams } from "react-router-dom";

// Page displayed when the user cancels the Stripe payment flow.
export function PaymentCancelPage() {
  // Read query parameters returned by the cancel redirect URL.
  const [searchParams] = useSearchParams();
  // Optional order id used to show which order was left unpaid.
  const orderId = searchParams.get("orderId");

  return (
    <div className="payment-status-page">
      <div className="payment-status-card payment-status-card--cancel">
        <div className="payment-status-card__iconWrap">
          <div className="payment-status-card__icon payment-status-card__icon--cancel">
            ×
          </div>
        </div>

        <p className="payment-status-card__eyebrow">GiftMate payment</p>

        <h1 className="payment-status-card__title">Payment canceled</h1>

        <p className="payment-status-card__text">
          Your order was created, but the payment was not completed. You can
          retry it later from your orders page.
        </p>

        {/* Show the related order id when it is available in the URL */}
        {orderId ? (
          <div className="payment-status-card__orderBox">
            <span className="payment-status-card__orderLabel">Order ID</span>
            <span className="payment-status-card__orderValue">#{orderId}</span>
          </div>
        ) : null}

        <div className="payment-status-card__notice payment-status-card__notice--cancel">
          The order is still saved in your account and remains unpaid until you
          complete the payment.
        </div>

        <div className="payment-status-card__actions">
          <Link to="/orders" className="btn btn-primary">
            Go to orders
          </Link>

          <Link to="/cart" className="btn btn-secondary">
            Back to cart
          </Link>
        </div>
      </div>
    </div>
  );
}