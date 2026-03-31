import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from './components/layout/AuthLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from "./pages/auth/RegisterPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import Navbar from "./components/layout/Navbar";
import UserHomePage from "./pages/Home/UserHomePage";
import VendorDashboard from "./pages/Vendor/VendorDashboard";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import DashboardLayout from "./components/layout/DashboardLayout";
import VendorProducts from "./pages/Vendor/VendorProducts";
import AdminUsers from "./pages/Admin/AdminUsers";
import AdminProducts from "./pages/Admin/AdminProducts";
import ProductDetailsPage from "./pages/Product/ProductDetailsPage";
import ShopPage from "./pages/Shop/ShopPage";
import UserDashboard from "./pages/User/UserDashboard";
import VendorOrders from "./pages/Vendor/VendorOrders";
import AdminOrders from "./pages/Admin/AdminOrders";
import CartPage from "./pages/Shop/CartPage";
import WishlistPage from "./pages/Shop/WishlistPage";
import CheckoutPage from "./pages/Shop/CheckoutPage";
import OrderDetailsPage from "./pages/Shop/OrderDetailsPage";
import ProfilePage from "./pages/User/ProfilePage";
import MyOrdersPage from "./pages/User/MyOrdersPage";
import Footer from "./components/layout/Footer";
import { CartProvider } from "./context/CartContext";

function App() {
  return (
    <CartProvider>
      <Router>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<UserHomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:id" element={<ProductDetailsPage />} />
        <Route path="/order/:id" element={<OrderDetailsPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        
        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Protected Dashboard Routes */}
        <Route element={<DashboardLayout />}>
          <Route path="/user/dashboard" element={<UserDashboard />} />
          <Route path="/user/orders" element={<MyOrdersPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/vendor/dashboard" element={<VendorDashboard />} />
          <Route path="/vendor/products" element={<VendorProducts />} />
          <Route path="/vendor/orders" element={<VendorOrders />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </Router>
    </CartProvider>
  );
}

export default App;
