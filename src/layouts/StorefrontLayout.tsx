import type { ReactNode } from 'react';
import { Header } from '../storefront/Header';
import { Footer } from '../storefront/Footer';
import { PromoPopup } from '../storefront/PromoPopup';
import { CartDrawer } from '../components/CartDrawer';
import { ToastContainer } from '../components/ToastContainer';

export function StorefrontLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F1F5F9]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <PromoPopup />
      <ToastContainer />
    </div>
  );
}
