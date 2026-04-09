import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchOrderById, type OrderDetail } from "../../services/api/orderApi";
import { createCheckoutSessionForOrder } from "../../services/api/paymentApi";
import { useAuth } from "../../context/AuthContext";

// Order detail page used to show a single order and allow payment retry if needed.
export function OrderDetailPage() {
  // Read the order id from the route parameters.
  const { orderId } = useParams<{ orderId: string }>();
  // Get the authenticated user from the auth context.
  const { user } = useAuth();

  // Full order detail loaded from the backend.
  const [order, setOrder] = useState<OrderDetail | null>(null);
  // Loading state for the initial order fetch.
  const [loading, setLoading] = useState(true);
  // Error state for order loading failures.
  const [error, setError] = useState("");

  // Loading state for retry payment action.
  const [paymentLoading, setPaymentLoading] = useState(false);
  // Error state for retry payment failures.
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    // Load the order detail when the page opens or the route id changes.
    async function load() {
      try {
        setLoading(true);
        setError("");
        setOrder(null);

        const idNum = Number(orderId);
        // Validate the route parameter before calling the API.
        if (!orderId || Number.isNaN(idNum) || idNum <= 0) {
          setError("Invalid order id.");
          return;
        }

        const data = await fetchOrderById(idNum);
        setOrder(data);
      } catch (err: any) {
        if (err?.response?.status === 404) {
          setError("Order not found.");
        } else {
          console.error("Error loading order detail:", err);
          setError("Failed to load order detail.");
        }
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [orderId]);

  // Allow payment retry only when the order exists and is not already paid.
  const canRetryPayment = useMemo(() => {
    if (!order) return false;
    return String(order.payment_status || "").toUpperCase() !== "PAID";
  }, [order]);

  // Start a new Stripe checkout session for an existing unpaid order.
  async function handleRetryPayment() {
    if (!order) return;

    const userId = Number((user as any)?.id);
    if (!userId || Number.isNaN(userId)) {
      setPaymentError("Invalid user session. Please log in again.");
      return;
    }

    try {
      setPaymentLoading(true);
      setPaymentError("");

      const session = await createCheckoutSessionForOrder({
        orderId: order.id,
        userId,
      });

      if (!session?.url) {
        throw new Error("Stripe session URL not found");
      }

      // Redirect the user to Stripe Checkout.
      window.location.href = session.url;
    } catch (err: any) {
      console.error("Retry payment error:", err);
      setPaymentError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to start payment."
      );
    } finally {
      setPaymentLoading(false);
    }
  }

  // Loading state shown while fetching the order detail.
  if (loading) return <p>Loading order...</p>;

  // Error state shown when the order cannot be loaded.
  if (error) {
    return (
      <div>
        <h1>Order detail</h1>
        <p style={{ color: "red" }}>{error}</p>
        <p>
          <Link to="/orders">← Back to orders</Link>
        </p>
      </div>
    );
  }

  // Fallback state when no order data is available.
  if (!order) {
    return (
      <div>
        <h1>Order detail</h1>
        <p>No data.</p>
        <p>
          <Link to="/orders">← Back to orders</Link>
        </p>
      </div>
    );
  }

  // Display order code when available, otherwise fallback to numeric id.
  const label = order.order_code ?? `#${order.id}`;
  // Normalize total amount to a safe formatted string.
  const total = Number(order.total_amount);
  const totalLabel = Number.isFinite(total) ? total.toFixed(2) : "0.00";

  return (
    <div className="orders-detail-page">
      <Link to="/orders" className="orders-detail-page__backLink">
        ← Back to orders
      </Link>

      <div className="orders-detail-page__header">
        <div>
          <p className="orders-detail-page__eyebrow">GiftMate order</p>
          <h1 className="orders-detail-page__title">Order {label}</h1>
          <p className="orders-detail-page__subtitle">
            {order.created_at
              ? `Created on ${new Date(order.created_at).toLocaleString()}`
              : "Order details"}
          </p>
        </div>

        {/* Summary pills showing order status, payment status, and total */}
        <div className="orders-detail-page__summaryPills">
          <span className="orders-detail-page__pill">
            {order.status || "N/A"}
          </span>
          <span className="orders-detail-page__pill">
            {order.payment_status || "N/A"}
          </span>
          <span className="orders-detail-page__total">€ {totalLabel}</span>
        </div>
      </div>

      {/* Error alert specific to the payment retry flow */}
      {paymentError ? (
        <div className="orders-detail-page__alert orders-detail-page__alert--error">
          {paymentError}
        </div>
      ) : null}

      <div className="orders-detail-layout">
        <div className="orders-detail-card">
          <h2 className="orders-detail-card__title">Items</h2>

          {order.items.length === 0 ? (
            <p className="orders-detail-card__muted">No items.</p>
          ) : (
            <div className="orders-detail-items">
              {order.items.map((it) => (
                <div key={it.id} className="orders-detail-item">
                  <div>
                    {/* Show product name when available, otherwise fallback to product id */}
                    <div className="orders-detail-item__name">
                      {(it as any).product_name ?? `#${it.product_id}`}
                    </div>
                    <div className="orders-detail-item__meta">
                      Qty {it.quantity} · Unit €{" "}
                      {Number(it.unit_price).toFixed(2)}
                    </div>
                  </div>

                  <div className="orders-detail-item__price">
                    € {Number(it.line_total).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="orders-detail-side">
          <div className="orders-detail-card">
            <h2 className="orders-detail-card__title">Shipping details</h2>

            <div className="orders-detail-info">
              <div>
                <span className="orders-detail-info__label">Full name</span>
                <span className="orders-detail-info__value">
                  {order.shipping_full_name ?? "N/A"}
                </span>
              </div>

              <div>
                <span className="orders-detail-info__label">Address</span>
                <span className="orders-detail-info__value">
                  {order.shipping_address ?? "N/A"}
                </span>
              </div>

              <div>
                <span className="orders-detail-info__label">City</span>
                <span className="orders-detail-info__value">
                  {order.shipping_city ?? "N/A"}
                </span>
              </div>

              <div>
                <span className="orders-detail-info__label">Notes</span>
                <span className="orders-detail-info__value">
                  {order.shipping_notes ?? "N/A"}
                </span>
              </div>
            </div>
          </div>

          <div className="orders-detail-card">
            <h2 className="orders-detail-card__title">Order summary</h2>

            <div className="orders-detail-info">
              <div>
                <span className="orders-detail-info__label">Order code</span>
                <span className="orders-detail-info__value">{label}</span>
              </div>

              <div>
                <span className="orders-detail-info__label">Total</span>
                <span className="orders-detail-info__value">€ {totalLabel}</span>
              </div>

              <div>
                <span className="orders-detail-info__label">Status</span>
                <span className="orders-detail-info__value">
                  {order.status || "N/A"}
                </span>
              </div>

              <div>
                <span className="orders-detail-info__label">Payment</span>
                <span className="orders-detail-info__value">
                  {order.payment_status || "N/A"}
                </span>
              </div>
            </div>

            {/* Show the payment button only for unpaid orders */}
            {canRetryPayment ? (
              <div className="orders-detail-card__actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleRetryPayment}
                  disabled={paymentLoading}
                >
                  {paymentLoading ? "Redirecting..." : "Pay now"}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}