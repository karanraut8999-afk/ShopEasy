import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { MainLayout } from "@/components/layout";
import { Spinner, ToastProvider } from "@/components/ui";
import { AccountProvider } from "@/features/account/context/AccountContext";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { AdminRoute } from "@/features/auth/components/AdminRoute";
import { AuthProvider } from "@/features/auth/context/AuthContext";
import { CartProvider } from "@/features/cart/context/CartContext";
import { WishlistProvider } from "@/features/wishlist/context/WishlistContext";

// Route-level code splitting for optimal initial bundle size
const HomePage = lazy(() => import("@/features/catalog/pages/HomePage"));
const ShopPage = lazy(() => import("@/features/catalog/pages/ShopPage"));
const ProductDetailPage = lazy(
  () => import("@/features/catalog/pages/ProductDetailPage"),
);
const CartPage = lazy(() => import("@/features/cart/pages/CartPage"));
const WishlistPage = lazy(
  () => import("@/features/wishlist/pages/WishlistPage"),
);
const CheckoutPage = lazy(
  () => import("@/features/checkout/pages/CheckoutPage"),
);
const OrderConfirmationPage = lazy(
  () => import("@/features/checkout/pages/OrderConfirmationPage"),
);
const AccountPage = lazy(() => import("@/features/account/pages/AccountPage"));
const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"));
const RegisterPage = lazy(() => import("@/features/auth/pages/RegisterPage"));
const ForgotPasswordPage = lazy(
  () => import("@/features/auth/pages/ForgotPasswordPage"),
);
const ResetPasswordPage = lazy(
  () => import("@/features/auth/pages/ResetPasswordPage"),
);
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const AdminLayout = lazy(() =>
  import("@/features/admin/components/AdminLayout").then((module) => ({
    default: module.AdminLayout,
  })),
);
const AdminDashboardPage = lazy(() =>
  import("@/features/admin/pages/AdminDashboardPage").then((module) => ({
    default: module.AdminDashboardPage,
  })),
);
const AdminProductsPage = lazy(() =>
  import("@/features/admin/pages/AdminProductsPage").then((module) => ({
    default: module.AdminProductsPage,
  })),
);
const AdminCategoriesPage = lazy(() =>
  import("@/features/admin/pages/AdminCategoriesPage").then((module) => ({
    default: module.AdminCategoriesPage,
  })),
);
const AdminOrdersPage = lazy(() =>
  import("@/features/admin/pages/AdminOrdersPage").then((module) => ({
    default: module.AdminOrdersPage,
  })),
);

function PageFallback() {
  return (
    <div className="flex min-h-[60dvh] items-center justify-center bg-canvas text-ink">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="lg" label="Loading page" />
        <span className="text-xs font-medium uppercase tracking-[0.18em] text-ink-muted">
          ShopEasy
        </span>
      </div>
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <AccountProvider>
            <WishlistProvider>
              <CartProvider>
                <BrowserRouter>
                  <Suspense fallback={<PageFallback />}>
                    <Routes>
                      {/* Auth routes (split editorial shell) */}
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route
                        path="/forgot-password"
                        element={<ForgotPasswordPage />}
                      />
                      <Route
                        path="/reset-password"
                        element={<ResetPasswordPage />}
                      />

                      {/* Storefront routes (persistent Navbar + Footer + CartDrawer) */}
                      <Route element={<MainLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/shop" element={<ShopPage />} />
                        <Route
                          path="/product/:slug"
                          element={<ProductDetailPage />}
                        />
                        <Route path="/cart" element={<CartPage />} />
                        <Route path="/wishlist" element={<WishlistPage />} />
                        <Route
                          path="/checkout"
                          element={
                            <ProtectedRoute>
                              <CheckoutPage />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/order-confirmation/:orderId"
                          element={
                            <ProtectedRoute>
                              <OrderConfirmationPage />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/account"
                          element={
                            <ProtectedRoute>
                              <AccountPage />
                            </ProtectedRoute>
                          }
                        />
                        <Route path="*" element={<NotFoundPage />} />
                      </Route>

                      {/* Standalone Admin shell (no storefront Navbar, Bag, or Footer) */}
                      <Route
                        path="/admin"
                        element={
                          <AdminRoute>
                            <AdminLayout />
                          </AdminRoute>
                        }
                      >
                        <Route
                          path="dashboard"
                          element={<AdminDashboardPage />}
                        />
                        <Route
                          path="products"
                          element={<AdminProductsPage />}
                        />
                        <Route
                          path="categories"
                          element={<AdminCategoriesPage />}
                        />
                        <Route path="orders" element={<AdminOrdersPage />} />
                      </Route>
                    </Routes>
                  </Suspense>
                </BrowserRouter>
              </CartProvider>
            </WishlistProvider>
          </AccountProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
