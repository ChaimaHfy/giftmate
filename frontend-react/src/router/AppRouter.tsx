// App routing configuration (public routes + authenticated routes + admin routes)

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MainLayout } from "../components/layout/MainLayout";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/auth/LoginPage";
import { RegisterPage } from "../pages/auth/RegisterPage";
import { CreateGiftWizardPage } from "../pages/wizard/CreateGiftWizardPage";
import { SuggestedBoxPage } from "../pages/wizard/SuggestedBoxPage";
import { ProductListPage } from "../pages/catalog/ProductListPage";
import { ProductDetailPage } from "../pages/catalog/ProductDetailPage";
import { CartPage } from "../pages/cart/CartPage";
import { CheckoutPage } from "../pages/cart/CheckoutPage";
import { OrdersListPage } from "../pages/orders/OrdersListPage";
import { OrderDetailPage } from "../pages/orders/OrderDetailPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { GiftsByOccasionPage } from "../pages/catalog/GiftsByOccasionPage";
import { GiftBoxDetailsPage } from "../pages/catalog/GiftBoxDetailsPage";
import { GiftBoxesPage } from "../pages/catalog/GiftBoxesPage";
import { RequireAuth } from "../routes/RequireAuth";
import { PaymentSuccessPage } from "../pages/cart/PaymentSuccessPage";
import { PaymentCancelPage } from "../pages/cart/PaymentCancelPage";

// Admin route guard + admin page
import { RequireAdmin } from "../routes/RequireAdmin";
import { AdminProductsPage } from "../pages/admin/AdminProductsPage";
import { AdminOrdersPage } from "../pages/admin/AdminOrdersPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      {/* MainLayout renders header/footer around all pages */}
      <MainLayout>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Public catalog */}
          <Route path="/catalog" element={<ProductListPage />} />
          <Route path="/catalog/:productId" element={<ProductDetailPage />} />
          <Route path="/gifts/occasion/:occasionSlug" element={<GiftsByOccasionPage />} />
          <Route path="/gifts/box/:boxSlug" element={<GiftBoxDetailsPage />} />
          <Route path="/gift-boxes" element={<GiftBoxesPage />} />
          <Route path="/gift-boxes/:boxSlug" element={<GiftBoxDetailsPage />} />

          {/* Cart is public for now */}
          <Route path="/cart" element={<CartPage />} />

          {/* Authenticated routes */}
          <Route
            path="/create-gift"
            element={
              <RequireAuth>
                <CreateGiftWizardPage />
              </RequireAuth>
            }
          />
          <Route
            path="/suggested-box"
            element={
              <RequireAuth>
                <SuggestedBoxPage />
              </RequireAuth>
            }
          />
          <Route
            path="/checkout"
            element={
              <RequireAuth>
                <CheckoutPage />
              </RequireAuth>
            }
          />
          <Route
            path="/orders"
            element={
              <RequireAuth>
                <OrdersListPage />
              </RequireAuth>
            }
          />
          <Route
            path="/orders/:orderId"
            element={
              <RequireAuth>
                <OrderDetailPage />
              </RequireAuth>
            }
          />

          {/* Payment result routes */}
          <Route path="/payment/success" element={<PaymentSuccessPage />} />
          <Route path="/payment/cancel" element={<PaymentCancelPage />} />

          {/* Admin routes */}
          <Route
            path="/admin/products"

            element={
              <RequireAdmin>
                <AdminProductsPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <RequireAdmin>
                  <AdminOrdersPage />
              </RequireAdmin>
            }
          />


          {/* 404 fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}
