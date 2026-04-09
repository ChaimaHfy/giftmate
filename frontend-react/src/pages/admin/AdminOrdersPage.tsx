import { useEffect, useMemo, useState } from "react";
import type { OrderDetail, OrderHeader } from "../../services/api/orderApi";
import {
  adminFetchAllOrders,
  adminFetchOrderById,
  adminUpdateOrderStatus,
} from "../../services/api/adminOrderApi";
import { Section } from "../../components/ui/Section";
import { Button } from "../../components/ui/Button";

// Status values that can be set manually by the admin from this page.
type AllowedStatus = "CONFIRMED" | "SHIPPED" | "DELIVERED";

// Message type used to control the visual style of feedback alerts.
type MessageType = "success" | "error" | "";

// Supported filter values for the orders list.
type OrderFilter =
  | "ALL"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "PAID"
  | "UNPAID";

// Safely convert mixed numeric values coming from the API into a valid number.
function toNumber(v: number | string | null | undefined): number {
  const n = typeof v === "string" ? Number(v) : v ?? 0;
  return Number.isFinite(n) ? n : 0;
}

// Return the CSS class used to style the order status badge.
function getStatusClass(status: string | null | undefined) {
  const normalized = String(status || "").toUpperCase().trim();

  if (normalized === "DELIVERED") return "admin-orders-badge admin-orders-badge--success";
  if (normalized === "SHIPPED") return "admin-orders-badge admin-orders-badge--info";
  if (normalized === "CONFIRMED") return "admin-orders-badge admin-orders-badge--warning";
  if (normalized === "PENDING") return "admin-orders-badge admin-orders-badge--muted";

  return "admin-orders-badge admin-orders-badge--muted";
}

// Return the CSS class used to style the payment status badge.
function getPaymentClass(status: string | null | undefined) {
  const normalized = String(status || "").toUpperCase().trim();

  if (normalized === "PAID") return "admin-orders-badge admin-orders-badge--success";
  if (normalized === "UNPAID") return "admin-orders-badge admin-orders-badge--danger";

  return "admin-orders-badge admin-orders-badge--muted";
}

// Admin page used to monitor all orders and update their shipping status.
export function AdminOrdersPage() {
  // Full list of orders shown in the left panel.
  const [orders, setOrders] = useState<OrderHeader[]>([]);
  // Currently selected order id from the list.
  const [selectedId, setSelectedId] = useState<number | null>(null);
  // Full detail of the selected order shown in the right panel.
  const [selected, setSelected] = useState<OrderDetail | null>(null);

  // Global loading state for refresh and update actions.
  const [loading, setLoading] = useState(false);
  // Feedback message shown after load/update operations.
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<MessageType>("");
  // Active filter applied to the order list.
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("ALL");
  // Search term used to match order code or user id.
  const [searchTerm, setSearchTerm] = useState("");

  // Define the next allowed status transition based on the current order status.
  const nextStatusByCurrent = useMemo(() => {
    return new Map<string, AllowedStatus>([
      ["CONFIRMED", "SHIPPED"],
      ["SHIPPED", "DELIVERED"],
    ]);
  }, []);

  // Load all orders for the admin list view.
  async function loadOrders() {
    const list = await adminFetchAllOrders();
    setOrders(list);
  }

  // Load full details for one selected order.
  async function loadOrderDetails(orderId: number) {
    const detail = await adminFetchOrderById(orderId);
    setSelected(detail);
  }

  // Initial load of all orders when the page mounts.
  useEffect(() => {
    loadOrders().catch((err) => {
      console.error(err);
      setMessage("Failed to load orders.");
      setMessageType("error");
    });
  }, []);

  // Reload order details whenever the selected order changes.
  useEffect(() => {
    // Clear the right panel when no order is selected.
    if (selectedId == null) {
      setSelected(null);
      return;
    }

    loadOrderDetails(selectedId).catch((err) => {
      console.error(err);
      setMessage("Failed to load order details.");
      setMessageType("error");
    });
  }, [selectedId]);

  // Apply status/payment filters and text search to the orders list.
  const filteredOrders = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return orders.filter((order) => {
      const orderStatus = String(order.status || "").toUpperCase().trim();
      const paymentStatus = String(order.payment_status || "").toUpperCase().trim();

      // Match by order status or payment status depending on the selected filter.
      const matchesFilter =
        activeFilter === "ALL"
          ? true
          : activeFilter === "PAID" || activeFilter === "UNPAID"
          ? paymentStatus === activeFilter
          : orderStatus === activeFilter;

      if (!matchesFilter) return false;

      // If there is no search term, only the filter condition is applied.
      if (!normalizedSearch) return true;

      const orderCode = String(order.order_code || "").toLowerCase();
      const userId = String(order.user_id || "").toLowerCase();

      // Search by order code or by user id.
      return orderCode.includes(normalizedSearch) || userId.includes(normalizedSearch);
    });
  }, [orders, activeFilter, searchTerm]);

  // Refresh the full orders list and currently selected order details.
  async function onRefresh() {
    setMessage("");
    setMessageType("");

    try {
      setLoading(true);
      await loadOrders();
      if (selectedId != null) await loadOrderDetails(selectedId);
      setMessage("Orders refreshed.");
      setMessageType("success");
    } catch (err: any) {
      setMessage(err?.response?.data?.message || err?.message || "Refresh failed");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  // Update the status of an order and reload the main list afterward.
  async function onUpdateStatus(orderId: number, status: AllowedStatus) {
    setMessage("");
    setMessageType("");

    try {
      setLoading(true);
      const updated = await adminUpdateOrderStatus(orderId, { status });
      // Immediately update the selected order panel with the new backend response.
      setSelected(updated);
      await loadOrders();
      setMessage(`Order status updated to ${status}.`);
      setMessageType("success");
    } catch (err: any) {
      setMessage(err?.response?.data?.message || err?.message || "Update failed");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  // Render the contextual action button based on the current order status.
  function renderAction(o: OrderHeader) {
    const current = String(o.status || "").toUpperCase().trim();
    const next = nextStatusByCurrent.get(current);

    // If there is no valid next step, no admin action is available.
    if (!next) {
      return <span className="admin-orders-item__noAction">No action</span>;
    }

    return (
      <button
        type="button"
        disabled={loading}
        className="admin-orders-item__actionBtn"
        onClick={() => onUpdateStatus(o.id, next)}
      >
        Set {next}
      </button>
    );
  }

  return (
    <Section>
      <div className="admin-orders-page">
        <div className="admin-orders-page__header">
          <div>
            <p className="admin-orders-page__eyebrow">GiftMate admin</p>
            <h1 className="admin-orders-page__title">Admin Orders</h1>
            <p className="admin-orders-page__subtitle">
              Monitor all orders and move them through the shipping workflow.
            </p>
          </div>

          {/* Manual refresh button for the orders dashboard */}
          <Button type="button" variant="secondary" disabled={loading} onClick={onRefresh}>
            {loading ? "Working..." : "Refresh"}
          </Button>
        </div>

        {/* Feedback alert shown after successful or failed actions */}
        {message && (
          <div
            className={
              messageType === "error"
                ? "admin-orders-page__alert admin-orders-page__alert--error"
                : "admin-orders-page__alert admin-orders-page__alert--success"
            }
          >
            {message}
          </div>
        )}

        <div className="admin-orders-toolbar">
          <div className="admin-orders-filters">
            {/* Status and payment filters */}
            <button
              type="button"
              className={`admin-orders-filterBtn ${activeFilter === "ALL" ? "admin-orders-filterBtn--active" : ""}`}
              onClick={() => setActiveFilter("ALL")}
            >
              All
            </button>

            <button
              type="button"
              className={`admin-orders-filterBtn ${activeFilter === "CONFIRMED" ? "admin-orders-filterBtn--active" : ""}`}
              onClick={() => setActiveFilter("CONFIRMED")}
            >
              Confirmed
            </button>

            <button
              type="button"
              className={`admin-orders-filterBtn ${activeFilter === "SHIPPED" ? "admin-orders-filterBtn--active" : ""}`}
              onClick={() => setActiveFilter("SHIPPED")}
            >
              Shipped
            </button>

            <button
              type="button"
              className={`admin-orders-filterBtn ${activeFilter === "DELIVERED" ? "admin-orders-filterBtn--active" : ""}`}
              onClick={() => setActiveFilter("DELIVERED")}
            >
              Delivered
            </button>

            <button
              type="button"
              className={`admin-orders-filterBtn ${activeFilter === "PAID" ? "admin-orders-filterBtn--active" : ""}`}
              onClick={() => setActiveFilter("PAID")}
            >
              Paid
            </button>

            <button
              type="button"
              className={`admin-orders-filterBtn ${activeFilter === "UNPAID" ? "admin-orders-filterBtn--active" : ""}`}
              onClick={() => setActiveFilter("UNPAID")}
            >
              Unpaid
            </button>
          </div>

          <div className="admin-orders-searchWrap">
            {/* Text search by order code or user id */}
            <input
              type="text"
              className="admin-orders-searchInput"
              placeholder="Search by order code or user id"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {/* Live result counter after filters and search are applied */}
            <span className="admin-orders-filters__count">
              {filteredOrders.length} result{filteredOrders.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <div className="admin-orders-layout">
          <div className="admin-orders-card">
            <div className="admin-orders-card__head">
              <h2 className="admin-orders-card__title">All orders</h2>
              <p className="admin-orders-card__text">
                Filtered view of your order workflow.
              </p>
            </div>

            <div className="admin-orders-list">
              {filteredOrders.length === 0 ? (
                <div className="admin-orders-empty">No orders found for the current filter/search.</div>
              ) : (
                filteredOrders.map((o) => {
                  const isActive = selectedId === o.id;

                  return (
                    <button
                      key={o.id}
                      type="button"
                      className={
                        "admin-orders-item" + (isActive ? " admin-orders-item--active" : "")
                      }
                      onClick={() => setSelectedId(o.id)}
                    >
                      <div className="admin-orders-item__top">
                        <div>
                          {/* Show backend order code when available, otherwise fallback to id */}
                          <div className="admin-orders-item__code">
                            {o.order_code || `#${o.id}`}
                          </div>
                          <div className="admin-orders-item__user">User #{o.user_id}</div>
                        </div>

                        <div className="admin-orders-item__total">
                          € {toNumber(o.total_amount).toFixed(2)}
                        </div>
                      </div>

                      <div className="admin-orders-item__meta">
                        <span className={getStatusClass(o.status)}>{o.status || "-"}</span>
                        <span className={getPaymentClass(o.payment_status)}>
                          {o.payment_status || "-"}
                        </span>
                      </div>

                      {/* Stop click propagation so the action button does not re-trigger card selection */}
                      <div
                        className="admin-orders-item__bottom"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {renderAction(o)}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="admin-orders-card admin-orders-card--sticky">
            <div className="admin-orders-card__head">
              <h2 className="admin-orders-card__title">Order details</h2>
              <p className="admin-orders-card__text">
                {selected ? "Review shipping info and items." : "Select an order to see details."}
              </p>
            </div>

            {!selected ? (
              <div className="admin-orders-empty">Select an order to see details.</div>
            ) : (
              <div className="admin-orders-detail">
                <div className="admin-orders-detail__section">
                  <div className="admin-orders-detail__topRow">
                    <div>
                      <div className="admin-orders-detail__code">
                        {selected.order_code || `#${selected.id}`}
                      </div>
                      <div className="admin-orders-detail__user">User #{selected.user_id}</div>
                    </div>

                    <div className="admin-orders-detail__total">
                      € {toNumber(selected.total_amount).toFixed(2)}
                    </div>
                  </div>

                  <div className="admin-orders-detail__meta">
                    <span className={getStatusClass(selected.status)}>{selected.status || "-"}</span>
                    <span className={getPaymentClass(selected.payment_status)}>
                      {selected.payment_status || "-"}
                    </span>
                  </div>
                </div>

                <div className="admin-orders-detail__section">
                  <h3 className="admin-orders-detail__sectionTitle">Shipping</h3>
                  <div className="admin-orders-detail__shipping">
                    <div>{selected.shipping_full_name || "-"}</div>
                    <div>{selected.shipping_address || "-"}</div>
                    <div>{selected.shipping_city || "-"}</div>
                    {/* Optional delivery notes are shown only when present */}
                    {selected.shipping_notes ? (
                      <div>Notes: {selected.shipping_notes}</div>
                    ) : null}
                  </div>
                </div>

                <div className="admin-orders-detail__section">
                  <h3 className="admin-orders-detail__sectionTitle">Items</h3>

                  <div className="admin-orders-detail__items">
                    {selected.items?.map((it) => (
                      <div key={it.id} className="admin-orders-detail__itemRow">
                        <div>
                          {/* Fallback to product id when the product name is missing */}
                          <div className="admin-orders-detail__itemName">
                            {it.product_name || `Product #${it.product_id}`}
                          </div>
                          <div className="admin-orders-detail__itemMeta">
                            Qty {it.quantity}
                          </div>
                        </div>

                        <div className="admin-orders-detail__itemPrice">
                          € {toNumber(it.line_total).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="admin-orders-detail__actions">
                  {/* Allow CONFIRMED orders to move to SHIPPED */}
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={loading || String(selected.status).toUpperCase() !== "CONFIRMED"}
                    onClick={() => onUpdateStatus(selected.id, "SHIPPED")}
                  >
                    Set SHIPPED
                  </Button>

                  {/* Allow SHIPPED orders to move to DELIVERED */}
                  <Button
                    type="button"
                    disabled={loading || String(selected.status).toUpperCase() !== "SHIPPED"}
                    onClick={() => onUpdateStatus(selected.id, "DELIVERED")}
                  >
                    Set DELIVERED
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}