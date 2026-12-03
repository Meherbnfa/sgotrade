import { PublicFooter } from './components/public/PublicFooter';
import { PublicHeader } from './components/public/PublicHeader';
import { AppProvider, useApp } from './context/AppContext';
import { AdminBrands } from './pages/admin/AdminBrands';
import { AdminCategories } from './pages/admin/AdminCategories';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminInquiries } from './pages/admin/AdminInquiries';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminMedia } from './pages/admin/AdminMedia';
import { AdminProductForm } from './pages/admin/AdminProductForm';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { HomePage } from './pages/public/HomePage';
import { LegalNoticePage, PrivacyPolicyPage } from './pages/public/LegalPages';
import { ProductDetailPage } from './pages/public/ProductDetailPage';
import { ProductsPage } from './pages/public/ProductsPage';

function AppRouter() {
  const { currentPath, adminToken, isRtl } = useApp();

  // Back-Office Routes (/admin*)
  if (currentPath === '/admin' || currentPath.startsWith('/admin/')) {
    if (!adminToken) {
      return <AdminLoginPage />;
    }

    if (currentPath === '/admin' || currentPath === '/admin/dashboard') {
      return <AdminDashboard />;
    }
    if (currentPath === '/admin/products') {
      return <AdminProducts />;
    }
    if (currentPath === '/admin/products/new') {
      return <AdminProductForm />;
    }
    if (currentPath.startsWith('/admin/products/')) {
      const idStr = currentPath.replace('/admin/products/', '');
      const idNum = Number(idStr);
      if (!Number.isNaN(idNum) && idNum > 0) {
        return <AdminProductForm productId={idNum} />;
      }
      return <AdminProducts />;
    }
    if (currentPath === '/admin/categories') {
      return <AdminCategories />;
    }
    if (currentPath === '/admin/brands') {
      return <AdminBrands />;
    }
    if (currentPath === '/admin/media') {
      return <AdminMedia />;
    }
    if (currentPath === '/admin/inquiries') {
      return <AdminInquiries />;
    }

    return <AdminDashboard />;
  }

  // Public B2B Storefront Routes
  let pageContent: React.ReactNode;

  if (currentPath === '/' || currentPath === '') {
    pageContent = <HomePage />;
  } else if (currentPath === '/about') {
    pageContent = <AboutPage />;
  } else if (currentPath === '/products') {
    pageContent = <ProductsPage />;
  } else if (currentPath.startsWith('/products/')) {
    const slug = decodeURIComponent(currentPath.replace('/products/', ''));
    pageContent = <ProductDetailPage slug={slug} />;
  } else if (currentPath === '/contact') {
    pageContent = <ContactPage />;
  } else if (currentPath === '/legal') {
    pageContent = <LegalNoticePage />;
  } else if (currentPath === '/privacy') {
    pageContent = <PrivacyPolicyPage />;
  } else {
    pageContent = <HomePage />;
  }

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen flex flex-col bg-[#FBF9F4] text-[#0B2240]">
      <PublicHeader />
      <main className="flex-1">{pageContent}</main>
      <PublicFooter />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
