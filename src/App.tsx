import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Header } from './components/Layout/Header';
import { Footer } from './components/Layout/Footer';
import { AIAssistant } from './components/Chatbot/AIAssistant';
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { ProductDetail } from './pages/ProductDetail';
import { Categories } from './pages/Categories';
import { About } from './pages/About';
import { Profile } from './pages/Profile';
import { B2B } from './pages/B2B';
import { Contact } from './pages/Contact';
import { Wholesale } from './pages/Wholesale';
import { Partnerships } from './pages/Partnerships';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Orders } from './pages/Orders';
import { OrderDetail } from './pages/OrderDetail';
import { OrderConfirmation } from './pages/OrderConfirmation';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { AdminRegistration } from './pages/AdminRegistration';
import { AdminLayout } from './pages/Admin/AdminLayout';
import { AdminDashboard } from './pages/Admin/Dashboard';
import { ProductManagement } from './pages/Admin/ProductManagement';
import { CategoryManagement } from './pages/Admin/CategoryManagement';
import { OrderManagement } from './pages/Admin/OrderManagement';
import { CustomerManagement } from './pages/Admin/CustomerManagement';
import { B2BRequestManagement } from './pages/Admin/B2BRequestManagement';
import { OfferManagement } from './pages/Admin/OfferManagement';
import { HeroSectionManagement } from './pages/Admin/HeroSectionManagement';
import { Reports } from './pages/Admin/Reports';
import { ReviewManagement } from './pages/Admin/ReviewManagement';
import { DataManagement } from './pages/Admin/DataManagement';
import { QRPaymentSettings } from './pages/Admin/QRPaymentSettings';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/admin/*" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="orders" element={<OrderManagement />} />
            <Route path="customers" element={<CustomerManagement />} />
            <Route path="reviews" element={<ReviewManagement />} />
            <Route path="b2b-requests" element={<B2BRequestManagement />} />
            <Route path="offers" element={<OfferManagement />} />
            <Route path="hero-sections" element={<HeroSectionManagement />} />
            <Route path="reports" element={<Reports />} />
            <Route path="analytics" element={<AdminDashboard />} />
            <Route path="data-management" element={<DataManagement />} />
            <Route path="qr-payment" element={<QRPaymentSettings />} />
          </Route>

          <Route
            path="/*"
            element={
              <div className="flex flex-col min-h-screen">
                <Header />
                <main className="flex-1">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/products/:id" element={<ProductDetail />} />
                    <Route path="/categories" element={<Categories />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/wholesale" element={<Wholesale />} />
                    <Route path="/partnerships" element={<Partnerships />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/b2b" element={<B2B />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/orders" element={<Orders />} />
                    <Route path="/orders/:id" element={<OrderDetail />} />
                    <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/admin-registration" element={<AdminRegistration />} />
                  </Routes>
                </main>
                <Footer />
                <AIAssistant />
              </div>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
