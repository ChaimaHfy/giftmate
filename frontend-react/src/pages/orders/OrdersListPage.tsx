// src/pages/orders/OrdersListPage.tsx

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchOrders, type OrderHeader } from "../../services/api/orderApi";
import { useAuth } from "../../context/AuthContext";

// Return the CSS class used to style the order status badge.
function getOrderStatusBadgeClass(status?: string) {
  const normalized = String(status || "").toUpperCase();

  if (normalized === "DELIVERED") return "user-orders-badge user-orders-badge--success";
  if (normalized === "SHIPPED") return "user-orders-badge user-orders-badge--info";
  if (normalized === "CONFIRMED") return "user-orders-badge user-orders-badge--accent";
  if (normalized === "PENDING") return "user-orders-badge user-orders-badge--warning";

  return "user-orders-badge user-orders-badge--muted";
}

// Return the CSS class used to style the payment status badge.
function getPaymentStatusBadgeClass(status?: string) {
  const normalized = String(status || "").toUpperCase();

  if (normalized === "PAID") return "user-orders-badge user-orders-badge--success";
  if (normalized === "FAILED") return "user-orders-badge user-orders-badge--danger";
  if (normalized === "UNPAID") return "user-orders-badge user-orders-badge--muted";

  return "user-orders-badge user-orders-badge--muted";
}

// Safely format an order date for display.
function formatOrderDate(value?: string) {
  if (!value) return "N/A";

  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
}

// Page that displays the list of orders for the currently authenticated user.
export function OrdersListPage() {
  const { user } = useAuth();

  // Orders returned by the backend for the logged-in user.
  const [orders, setOrders] = useState<OrderHeader[]>([]);
  // Loading state for the orders fetch.
  const [loading, setLoading] = useState(true);
  // Error message shown when loading fails.
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");

        // If there is no authenticated user, there is nothing to load.
        if (!user) {
          setOrders([]);
          return;
        }

        // gateway enforces current user from JWT
        const data = await fetchOrders();
        setOrders(data);
      } catch (err: any) {
        console.error("Error loading orders:", err);
        setError("Failed to load orders.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user]);

  // Empty/auth state shown when the user is not logged in.
  if (!user) {
    return (
      <div className="user-orders-empty">
        <h1 className="user-orders-empty__title">Your orders</h1>
        <p className="user-orders-empty__text">
          You must be logged in to view your orders.
        </p>

        <div className="user-orders-empty__actions">
          <Link to="/login" className="btn btn-primary">
            Go to login
          </Link>
        </div>
      </div>
    );
  }

  // Loading state shown while orders are being fetched.
  if (loading) {
    return (
      <div className="user-orders-page">
        <div className="user-orders-page__header">
          <div>
            <p className="user-orders-page__eyebrow">GiftMate account</p>
            <h1 className="user-orders-page__title">Your orders</h1>
            <p className="user-orders-page__subtitle">
              Loading your orders...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Error state shown when the orders request fails.
  if (error) {
    return (
      <div className="user-orders-empty">
        <h1 className="user-orders-empty__title">Your orders</h1>
        <p className="user-orders-empty__text" style={{ color: "#b91c1c" }}>
          {error}
        </p>

        <div className="user-orders-empty__actions">
          <Link to="/catalog" className="btn btn-secondary">
            Back to catalog
          </Link>
        </div>
      </div>
    );
  }

  // Empty state shown when the authenticated user has no orders yet.
  if (orders.length === 0) {
    return (
      <div className="user-orders-empty">
        <h1 className="user-orders-empty__title">Your orders</h1>
        <p className="user-orders-empty__text">
          You do not have any orders yet.
        </p>

        <div className="user-orders-empty__actions">
          <Link to="/catalog" className="btn btn-primary">
            Start shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="user-orders-page">
      <div className="user-orders-page__header">
        <div>
          <p className="user-orders-page__eyebrow">GiftMate account</p>
          <h1 className="user-orders-page__title">Your orders</h1>
          <p className="user-orders-page__subtitle">
            Track payment, status and details of your purchases.
          </p>
        </div>

        {/* Display the total number of orders found */}
        <div className="user-orders-page__count">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
        </div>
      </div>

      <div className="user-orders-list">
        {orders.map((order) => {
          // Prefer the backend order code, otherwise fallback to the numeric id.
          const label = order.order_code ?? `#${order.id}`;
          const totalAmount = Number(order.total_amount);
          const totalLabel = Number.isFinite(totalAmount)
            ? totalAmount.toFixed(2)
            : "0.00";

          return (
            <div key={order.id} className="user-orders-card">
              <div className="user-orders-card__top">
                <div>
                  <h2 className="user-orders-card__code">{label}</h2>
                  <p className="user-orders-card__date">
                    Created on {formatOrderDate(order.created_at)}
                  </p>
                </div>

                <div className="user-orders-card__total">€ {totalLabel}</div>
              </div>

              <div className="user-orders-card__meta">
                <span className={getOrderStatusBadgeClass(order.status)}>
                  {order.status}
                </span>

                <span className={getPaymentStatusBadgeClass(order.payment_status)}>
                  {order.payment_status ?? "N/A"}
                </span>
              </div>

              <div className="user-orders-card__actions">
                <Link to={`/orders/${order.id}`} className="btn btn-secondary">
                  View details
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}