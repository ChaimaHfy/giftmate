import { useEffect, useMemo, useState } from "react";
import {
  adminCreateProduct,
  adminDeleteProduct,
  adminFetchProducts,
  adminUpdateProduct,
  type AdminProduct,
} from "../../services/api/adminProductApi";
import { Section } from "../../components/ui/Section";
import { Button } from "../../components/ui/Button";

/**
 * normalize price coming from API (string/number) into a number.
 */
function toNumberPrice(value: string | number | undefined | null): number {
  if (value == null) return 0;
  const n = typeof value === "number" ? value : Number(String(value).replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

// Automatically load all product image file names from src/assets/products
const PRODUCT_IMAGE_OPTIONS = Object.keys(
  import.meta.glob("../../assets/products/*.{jpg,jpeg,png,webp}", {
    eager: true,
  })
)
  .map((path) => path.split("/").pop() ?? "")
  .filter((name): name is string => Boolean(name))
  .sort((a, b) => a.localeCompare(b));

// Form state used by the create/edit product form.
type FormState = {
  name: string;
  price: string;
  description: string;
  category: string;
  imageKey: string;
};

// Default empty form values used for create mode and reset.
const emptyForm: FormState = {
  name: "",
  price: "",
  description: "",
  category: "",
  imageKey: "",
};

// Admin page for creating, editing, listing, and deleting catalog products.
export function AdminProductsPage() {
  // Full product list returned by the admin API.
  const [items, setItems] = useState<AdminProduct[]>([]);
  // Controlled form state for product fields.
  const [form, setForm] = useState<FormState>(emptyForm);
  // Current product id being edited; null means create mode.
  const [editingId, setEditingId] = useState<number | null>(null);

  // Shared loading flag for async actions.
  const [loading, setLoading] = useState(false);
  // Success message displayed to the admin.
  const [msg, setMsg] = useState("");
  // Error message displayed to the admin.
  const [error, setError] = useState("");

  // Load all products from the backend admin endpoint.
  async function loadProducts() {
    const data = await adminFetchProducts();
    setItems(data || []);
  }

  // Initial page load: fetch all products.
  useEffect(() => {
    loadProducts().catch((e) => {
      console.error(e);
      setError("Failed to load products.");
    });
  }, []);

  // Keep only active products visible in the list.
  const activeProducts = useMemo(() => {
    return (items || []).filter((p) => {
      const v = (p as any).is_active;
      if (v === undefined || v === null) return true;
      if (typeof v === "boolean") return v;
      return Number(v) === 1;
    });
  }, [items]);

  // Populate the form with an existing product and switch to edit mode.
  function startEdit(p: AdminProduct) {
    setMsg("");
    setError("");
    setEditingId(p.id);

    setForm({
      name: p.name ?? "",
      price: String(toNumberPrice(p.price)),
      description: String(p.description ?? ""),
      category: String(p.category ?? ""),
      imageKey: String((p as any).imageKey ?? (p as any).image_key ?? ""),
    });

    // Scroll to the top so the admin can immediately see the edit form.
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Reset the form and exit edit mode.
  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  // Generic change handler for text inputs, textarea, and select fields.
  function onChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // Validate required fields before submitting the form.
  function validateForm(): { ok: boolean; priceNumber: number } {
    const name = form.name.trim();
    const priceNumber = toNumberPrice(form.price);

    if (!name) {
      setError("Name is required.");
      return { ok: false, priceNumber };
    }

    if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
      setError("Price must be a valid number > 0.");
      return { ok: false, priceNumber };
    }

    return { ok: true, priceNumber };
  }

  // Create a new product or update an existing one based on editing state.
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setError("");

    const { ok, priceNumber } = validateForm();
    if (!ok) return;

    try {
      setLoading(true);

      // Normalize optional fields so empty strings are sent as null.
      const payload = {
        name: form.name.trim(),
        price: priceNumber,
        description: form.description.trim() ? form.description.trim() : null,
        category: form.category.trim() ? form.category.trim() : null,
        imageKey: form.imageKey.trim() ? form.imageKey.trim() : null,
      };

      if (editingId == null) {
        await adminCreateProduct(payload as any);
        setMsg("Product created.");
      } else {
        await adminUpdateProduct(editingId, payload as any);
        setMsg("Product updated.");
      }

      // Refresh the list after a successful create/update and clear the form.
      await loadProducts();
      resetForm();
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.message || err?.message || "Operation failed.");
    } finally {
      setLoading(false);
    }
  }

  // Soft-delete/deactivate a product after confirmation.
  async function onDelete(id: number) {
    setMsg("");
    setError("");

    const ok = window.confirm("Are you sure you want to delete (deactivate) this product?");
    if (!ok) return;

    try {
      setLoading(true);
      await adminDeleteProduct(id);

      // Exit edit mode if the deleted product was currently being edited.
      if (editingId === id) resetForm();

      await loadProducts();
      setMsg("Product deleted (deactivated).");
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.message || err?.message || "Delete failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Section>
      <div className="admin-products-page">
        <div className="admin-products-page__header">
          <div>
            <p className="admin-products-page__eyebrow">GiftMate admin</p>
            <h1 className="admin-products-page__title">Admin Products</h1>
            <p className="admin-products-page__subtitle">
              Create, edit and manage catalog products from one place.
            </p>
          </div>
        </div>

        {/* Feedback alerts shown after successful or failed operations */}
        {msg && <div className="admin-products-page__alert admin-products-page__alert--success">{msg}</div>}
        {error && <div className="admin-products-page__alert admin-products-page__alert--error">{error}</div>}

        <div className="admin-products-layout">
          <div className="admin-products-card">
            <div className="admin-products-card__head">
              <h2 className="admin-products-card__title">
                {editingId == null ? "Create product" : `Edit product #${editingId}`}
              </h2>
              <p className="admin-products-card__text">
                Fill in the product details and assign an image if needed.
              </p>
            </div>

            <form className="admin-products-form" onSubmit={onSubmit}>
              <div className="admin-products-form__grid">
                <div className="admin-products-form__field">
                  <label className="admin-products-form__label" htmlFor="name">
                    Name
                  </label>
                  <input
                    id="name"
                    className="admin-products-form__input"
                    name="name"
                    value={form.name}
                    onChange={onChange}
                    disabled={loading}
                    placeholder="Product name"
                  />
                </div>

                <div className="admin-products-form__field">
                  <label className="admin-products-form__label" htmlFor="price">
                    Price
                  </label>
                  <input
                    id="price"
                    className="admin-products-form__input"
                    name="price"
                    value={form.price}
                    onChange={onChange}
                    disabled={loading}
                    placeholder="9.99"
                  />
                </div>

                <div className="admin-products-form__field admin-products-form__field--full">
                  <label className="admin-products-form__label" htmlFor="description">
                    Description
                  </label>
                  <textarea
                    id="description"
                    className="admin-products-form__textarea"
                    name="description"
                    value={form.description}
                    onChange={onChange}
                    disabled={loading}
                    placeholder="Short description"
                  />
                </div>

                <div className="admin-products-form__field">
                  <label className="admin-products-form__label" htmlFor="category">
                    Category
                  </label>
                  <input
                    id="category"
                    className="admin-products-form__input"
                    name="category"
                    value={form.category}
                    onChange={onChange}
                    disabled={loading}
                    placeholder="Relax / Birthday / ..."
                  />
                </div>

                <div className="admin-products-form__field">
                  <label className="admin-products-form__label" htmlFor="imageKey">
                    Product image
                  </label>
                  <select
                    id="imageKey"
                    className="admin-products-form__select"
                    name="imageKey"
                    value={form.imageKey}
                    onChange={onChange}
                    disabled={loading}
                  >
                    <option value="">No image selected</option>
                    {/* Render all available local product image filenames */}
                    {PRODUCT_IMAGE_OPTIONS.filter(Boolean).map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-products-form__actions">
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : editingId == null ? "Create product" : "Save changes"}
                </Button>

                {/* Show cancel only while editing an existing product */}
                {editingId != null && (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={loading}
                    onClick={resetForm}
                  >
                    Cancel edit
                  </Button>
                )}
              </div>
            </form>
          </div>

          <div className="admin-products-card">
            <div className="admin-products-card__head admin-products-card__head--row">
              <div>
                <h2 className="admin-products-card__title">Products</h2>
                <p className="admin-products-card__text">
                  {activeProducts.length} active product{activeProducts.length === 1 ? "" : "s"} in catalog.
                </p>
              </div>

              {/* Reload the list manually without submitting the form */}
              <Button
                type="button"
                variant="secondary"
                disabled={loading}
                onClick={() => loadProducts().catch(console.error)}
              >
                {loading ? "Loading..." : "Reload list"}
              </Button>
            </div>

            <div className="admin-products-list">
              {activeProducts.map((p) => {
                // Support both camelCase and snake_case image key fields from the API.
                const imageKey = String((p as any).imageKey ?? (p as any).image_key ?? "");
                return (
                  <div key={p.id} className="admin-products-item">
                    <div className="admin-products-item__main">
                      <div className="admin-products-item__top">
                        <h3 className="admin-products-item__name">{p.name}</h3>
                        <div className="admin-products-item__price">
                          € {toNumberPrice(p.price).toFixed(2)}
                        </div>
                      </div>

                      <div className="admin-products-item__meta">
                        {p.category ? (
                          <span className="admin-products-item__badge">{p.category}</span>
                        ) : (
                          <span className="admin-products-item__badge admin-products-item__badge--muted">
                            No category
                          </span>
                        )}

                        {imageKey ? (
                          <span className="admin-products-item__badge">{imageKey}</span>
                        ) : (
                          <span className="admin-products-item__badge admin-products-item__badge--muted">
                            No image
                          </span>
                        )}
                      </div>

                      {/* Show product description or a muted fallback text */}
                      {p.description ? (
                        <p className="admin-products-item__description">{p.description}</p>
                      ) : (
                        <p className="admin-products-item__description admin-products-item__description--muted">
                          No description available.
                        </p>
                      )}
                    </div>

                    <div className="admin-products-item__actions">
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={loading}
                        onClick={() => startEdit(p)}
                      >
                        Edit
                      </Button>

                      <button
                        type="button"
                        className="admin-products-item__delete"
                        disabled={loading}
                        onClick={() => onDelete(p.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}