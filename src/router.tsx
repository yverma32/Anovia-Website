import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './hooks';
import { ROUTES } from './constants';

// Layouts
import { MainLayout } from './components/layouts/MainLayout';
import { AdminLayout } from './components/layouts/MainLayout';
import { ProtectedRoute } from './components/layouts/ProtectedRoute';

// Pages (will be created)
import HomePage from './pages/Home';
import ShopPage from './pages/Shop';
import ProductDetailPage from './pages/ProductDetail';
import CartPage from './pages/Cart';
import CheckoutPage from './pages/Checkout';
import OrderConfirmationPage from './pages/OrderConfirmation';
import AboutPage from './pages/About';
import CustomerServicePage from './pages/CustomerService';
import LoginPage from './pages/auth/Login';
import SignupPage from './pages/auth/Signup';
import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminProductForm from './pages/admin/ProductForm';
import AdminOrders from './pages/admin/Orders';
import AdminOrderDetail from './pages/admin/OrderDetail';
import SeedPage from './pages/SeedProducts';
import NotFoundPage from './pages/NotFound';
import MyOrdersPage from './pages/account/MyOrders';
import MyProfilePage from './pages/account/MyProfile';
import WishlistPage from './pages/Wishlist';

export const AppRouter: React.FC = () => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200" style={{ borderTopColor: '#a67f66' }} />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path={ROUTES.HOME}
          element={
            <MainLayout>
              <HomePage />
            </MainLayout>
          }
        />
        <Route
          path={ROUTES.SHOP}
          element={
            <MainLayout>
              <ShopPage />
            </MainLayout>
          }
        />
        <Route
          path={ROUTES.PRODUCT_DETAIL}
          element={
            <MainLayout>
              <ProductDetailPage />
            </MainLayout>
          }
        />
        <Route
          path={ROUTES.CART}
          element={
            <MainLayout>
              <CartPage />
            </MainLayout>
          }
        />
        <Route
          path={ROUTES.CHECKOUT}
          element={
            <MainLayout>
              <CheckoutPage />
            </MainLayout>
          }
        />
        <Route
          path={ROUTES.ORDER_CONFIRMATION}
          element={
            <MainLayout>
              <OrderConfirmationPage />
            </MainLayout>
          }
        />

        <Route
          path={ROUTES.ABOUT}
          element={
            <MainLayout>
              <AboutPage />
            </MainLayout>
          }
        />
        <Route
          path={ROUTES.CUSTOMER_SERVICE}
          element={
            <MainLayout>
              <CustomerServicePage />
            </MainLayout>
          }
        />

        {/* Account Routes */}
        <Route
          path={ROUTES.ACCOUNT.PROFILE}
          element={
            <MainLayout>
              <MyProfilePage />
            </MainLayout>
          }
        />
        <Route
          path={ROUTES.ACCOUNT.ORDERS}
          element={
            <MainLayout>
              <MyOrdersPage />
            </MainLayout>
          }
        />
        <Route
          path={ROUTES.ACCOUNT.WISHLIST}
          element={
            <MainLayout>
              <WishlistPage />
            </MainLayout>
          }
        />

        {/* Auth Routes */}
        <Route path="/seed" element={<SeedPage />} />
        <Route
          path={ROUTES.AUTH.LOGIN}
          element={
            <MainLayout>
              <LoginPage />
            </MainLayout>
          }
        />
        <Route
          path={ROUTES.AUTH.SIGNUP}
          element={
            <MainLayout>
              <SignupPage />
            </MainLayout>
          }
        />

        {/* Admin Routes */}
        <Route
          path={ROUTES.ADMIN.DASHBOARD}
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ADMIN.PRODUCTS}
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout>
                <AdminProducts />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ADMIN.PRODUCT_CREATE}
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout>
                <AdminProductForm />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ADMIN.PRODUCT_EDIT}
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout>
                <AdminProductForm />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ADMIN.ORDERS}
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout>
                <AdminOrders />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ADMIN.ORDER_DETAIL}
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout>
                <AdminOrderDetail />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* 404 Route */}
        <Route
          path="*"
          element={
            <MainLayout>
              <NotFoundPage />
            </MainLayout>
          }
        />
      </Routes>

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#fff',
            color: '#000',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          },
        }}
      />
    </Router>
  );
};
