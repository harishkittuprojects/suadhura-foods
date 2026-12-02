import React, { useEffect } from 'react';
import AOS from 'aos';
import { ShopProvider, useShop } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { FloatingCartBar } from './components/FloatingCartBar';
import { LiveOrderTrackingModal } from './components/LiveOrderTrackingModal';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { LocationModal } from './components/LocationModal';
import { AuthModal } from './components/AuthModal';
import { SubscriptionModal } from './components/SubscriptionModal';

import { HomePage } from './pages/HomePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ServicesPage } from './pages/ServicesPage';
import { CateringPage } from './pages/CateringPage';
import { WishlistPage } from './pages/WishlistPage';
import { CartPage } from './pages/CartPage';
import { LoginPage } from './pages/LoginPage';
import { B2BPage } from './pages/B2BPage';
import { AdminPage } from './pages/AdminPage';
import { PartnerPage } from './pages/PartnerPage';

const MainLayout = () => {
  const { activeTab, setActiveTab } = useShop();

  // Detect #admin, /admin, #branch, /branch, #partner, or /partner in URL
  useEffect(() => {
    const handleUrl = () => {
      try {
        const p = decodeURIComponent(window.location.pathname).toLowerCase();
        const h = decodeURIComponent(window.location.hash).toLowerCase();
        if (
          h.includes('admin') || p.startsWith('/admin') ||
          h.includes('branch') || p.includes('branch') ||
          h.includes('erp') || p.includes('erp') ||
          h.includes('pos') || p.includes('pos') ||
          h.includes('barcode') || p.includes('barcode') ||
          h.includes('catering-leads') ||
          h.includes('central-kitchen') ||
          h.includes('main-branch') || p.includes('main-branch') ||
          h.includes('purchase')
        ) {
          setActiveTab('admin');
        } else if (
          h.includes('partner') || p.includes('partner')
        ) {
          setActiveTab('partner');
        }
      } catch {}
    };
    handleUrl();
    window.addEventListener('popstate', handleUrl);
    window.addEventListener('hashchange', handleUrl);
    return () => {
      window.removeEventListener('popstate', handleUrl);
      window.removeEventListener('hashchange', handleUrl);
    };
  }, [setActiveTab]);

  useEffect(() => {
    AOS.init({
      duration: 650,
      easing: 'ease-out-cubic',
      once: true,
      offset: 30,
    });
  }, []);

  // Refresh AOS animations when switching views
  useEffect(() => {
    AOS.refresh();
  }, [activeTab]);

  // SEPARATE STANDALONE ADMIN PORTAL LAYOUT (Styled to match live website Royal Maroon & Cream theme)
  if (activeTab === 'admin') {
    return (
      <div className="min-h-screen bg-[#FAF5EC] text-slate-900 font-sans antialiased selection:bg-[#F5A623] selection:text-[#3D040A]">
        <AdminPage />
        <Toast />
      </div>
    );
  }

  // SEPARATE STANDALONE DELIVERY PARTNER APP LAYOUT (/partner)
  if (activeTab === 'partner') {
    return (
      <div className="min-h-screen bg-[#FAF5EC] text-slate-900 font-sans antialiased selection:bg-[#F5A623] selection:text-[#3D040A]">
        <PartnerPage />
        <Toast />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF5EC] text-slate-900 selection:bg-blue-600 selection:text-white overflow-x-clip w-full">
      {/* Top Navigation */}
      <Navbar />

      {/* Main Page Content */}
      <main className="flex-1 pb-24 sm:pb-28 lg:pb-8">
        {activeTab === 'home' && <HomePage />}
        {(activeTab === 'categories' || activeTab === 'menu') && <CategoriesPage />}
        {(activeTab === 'services' || activeTab === 'bookings') && <ServicesPage />}
        {(activeTab === 'catering' || activeTab === 'cater') && <CateringPage />}
        {activeTab === 'b2b' && <B2BPage />}
        {activeTab === 'wishlist' && <WishlistPage />}
        {activeTab === 'cart' && <CartPage />}
        {activeTab === 'login' && <LoginPage />}
      </main>

      {/* Sticky Floating Bottom Cart Bar */}
      <FloatingCartBar />

      {/* Footer */}
      <Footer />

      {/* Mobile Sticky Bottom Navigation (App-like experience) */}
      <MobileBottomNav />

      {/* Modals, Drawers & Notifications */}
      <LiveOrderTrackingModal />
      <ProductQuickViewModal />
      <CartDrawer />
      <CheckoutModal />
      <LocationModal />
      <AuthModal />
      <SubscriptionModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <ShopProvider>
      <MainLayout />
    </ShopProvider>
  );
}
