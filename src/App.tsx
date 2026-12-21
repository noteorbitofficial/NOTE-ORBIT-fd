import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { CmsProvider } from './context/CmsContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { StorefrontLayout } from './layouts/StorefrontLayout';
import { ProtectedRoute } from './customer/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { CataloguePage } from './pages/CataloguePage';
import { BookDetailPage } from './pages/BookDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderStatusPage } from './pages/OrderStatusPage';
import { AuthPage } from './pages/AuthPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { CmsPage } from './pages/CmsPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <CmsProvider>
          <AuthProvider>
            <CartProvider>
              <BrowserRouter>
                <StorefrontLayout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/explore" element={<CataloguePage />} />
                    <Route path="/books/:slug" element={<BookDetailPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/orders/:orderId" element={<OrderStatusPage />} />
                    <Route path="/login" element={<AuthPage defaultMode="login" />} />
                    <Route path="/register" element={<AuthPage defaultMode="register" />} />
                    <Route path="/forgot-password" element={<AuthPage defaultMode="forgot" />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />
                    <Route
                      path="/account"
                      element={
                        <ProtectedRoute>
                          <DashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="/pages/:slug" element={<CmsPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </StorefrontLayout>
              </BrowserRouter>
            </CartProvider>
          </AuthProvider>
        </CmsProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
