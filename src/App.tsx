import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import Index from "./pages/Index";
import PlaceOrder from "./pages/PlaceOrder";
import TrackOrder from "./pages/TrackOrder";
import AdminDashboard from "./pages/AdminDashboard";
import AdminManagement from "./pages/AdminManagement";
import VendorDashboard from "./pages/VendorDashboard";
import VendorRegistration from "./pages/VendorRegistration";
import PricingManagement from "./pages/PricingManagement";
import CategoryImagesManagement from "./pages/CategoryImagesManagement";
import VendorApprovals from "./pages/VendorApprovals";
import VendorAnalytics from "./pages/VendorAnalytics";
import Marketplace from "./pages/Marketplace";
import OrderHistory from "./pages/OrderHistory";
import RiderDashboard from "./pages/RiderDashboard";
import RiderRegistration from "./pages/RiderRegistration";
import DeliveryManagement from "./pages/DeliveryManagement";
import PromoCodesManagement from "./pages/PromoCodesManagement";
import PaymentVerification from "./pages/PaymentVerification";
import PaymentDistribution from "./pages/PaymentDistribution";
import AdminRiderMessaging from "./pages/AdminRiderMessaging";
import ActivityLogs from "./pages/ActivityLogs";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Auth from "./pages/Auth";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import NotFound from "./pages/NotFound";
import ProductDetail from "./pages/ProductDetail";
import HomeServices from "./pages/HomeServices";
import HomeServiceRequest from "./pages/HomeServiceRequest";
import HomeServiceMyJobs from "./pages/HomeServiceMyJobs";
import HomeWorkerRegister from "./pages/HomeWorkerRegister";
import HomeWorkerDashboard from "./pages/HomeWorkerDashboard";
import TradeLayout from "./pages/trade/TradeLayout";
import TradeDashboard from "./pages/trade/TradeDashboard";
import TradeHistory from "./pages/trade/TradeHistory";
import TradeWallet from "./pages/trade/TradeWallet";
import TradeSettings from "./pages/trade/TradeSettings";
import DepositStatus from "./pages/trade/DepositStatus";
import AdminDeposits from "./pages/AdminDeposits";
import PaymentStatus from "./pages/PaymentStatus";
import PaymentTestGuide from "./pages/PaymentTestGuide";

const queryClient = new QueryClient();

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const hideHeader = location.pathname.startsWith('/trade') || [
    '/auth', 
    '/vendor', 
    '/vendor/register', 
    '/vendor/analytics',
    '/admin/manage',
    '/admin/pricing',
    '/admin/categories',
    '/admin/vendors',
    '/admin/deliveries',
    '/admin/promos',
    '/admin/payments',
    '/admin/distributions',
    '/admin/deposits',
    '/admin/messages',
    '/admin/activity',
    '/rider',
    '/rider/register',
    '/home-services/worker/register',
    '/home-services/worker/dashboard',
  ].includes(location.pathname);
  
  return (
    <>
      {!hideHeader && <Header />}
      {children}
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <CartProvider>
      <WishlistProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner position="top-center" />
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/order" element={<PlaceOrder />} />
                <Route path="/track" element={<TrackOrder />} />
                <Route path="/payment-status" element={<PaymentStatus />} />
                <Route path="/payment-test-guide" element={<PaymentTestGuide />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/home-services" element={<HomeServices />} />
                <Route path="/home-services/request" element={<HomeServiceRequest />} />
                <Route path="/home-services/my-jobs" element={<HomeServiceMyJobs />} />
                <Route path="/home-services/worker/register" element={<HomeWorkerRegister />} />
                <Route path="/home-services/worker/dashboard" element={<HomeWorkerDashboard />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/history" element={<OrderHistory />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/manage" element={<AdminManagement />} />
                <Route path="/admin/pricing" element={<PricingManagement />} />
                <Route path="/admin/categories" element={<CategoryImagesManagement />} />
                <Route path="/admin/vendors" element={<VendorApprovals />} />
                <Route path="/admin/deliveries" element={<DeliveryManagement />} />
                <Route path="/admin/promos" element={<PromoCodesManagement />} />
                <Route path="/admin/payments" element={<PaymentVerification />} />
                <Route path="/admin/distributions" element={<PaymentDistribution />} />
                <Route path="/admin/messages" element={<AdminRiderMessaging />} />
                <Route path="/admin/activity" element={<ActivityLogs />} />
                <Route path="/vendor" element={<VendorDashboard />} />
                <Route path="/vendor/register" element={<VendorRegistration />} />
                <Route path="/vendor/analytics" element={<VendorAnalytics />} />
                <Route path="/rider" element={<RiderDashboard />} />
                <Route path="/rider/register" element={<RiderRegistration />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/trade" element={<TradeLayout />}>
                  <Route index element={<TradeDashboard />} />
                  <Route path="history" element={<TradeHistory />} />
                  <Route path="wallet" element={<TradeWallet />} />
                  <Route path="deposit/status" element={<DepositStatus />} />
                  <Route path="settings" element={<TradeSettings />} />
                </Route>
                <Route path="/admin/deposits" element={<AdminDeposits />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </TooltipProvider>
      </WishlistProvider>
    </CartProvider>
  </QueryClientProvider>
);

export default App;
