import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Layout } from './components/layout/Layout';
import { ScrollToTop } from './components/common/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { CarsPlaceholderPage } from './pages/CarsPlaceholderPage';
import { CarDetailPlaceholderPage } from './pages/CarDetailPlaceholderPage';
import { SellCarPage } from './pages/SellCarPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { useAuthStore } from './store/useAuthStore';
import { useCarStore } from './store/useCarStore';

function DocumentTitleSync() {
  const { pathname } = useLocation();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const brand = 'AvtoUz';
    if (pathname === '/') {
      document.title = `${brand} — ${t('hero.title')}`;
    } else if (pathname === '/contact') {
      document.title = `${t('nav.contact')} | ${brand}`;
    } else if (pathname === '/login') {
      document.title = `${t('nav.signIn')} | ${brand}`;
    } else if (pathname === '/register') {
      document.title = `${t('auth.register.title')} | ${brand}`;
    } else if (pathname === '/sell') {
      document.title = `${t('sellPage.title')} | ${brand}`;
    } else if (pathname === '/cars') {
      document.title = `${t('nav.catalog')} | ${brand}`;
    } else if (pathname.startsWith('/cars/')) {
      document.title = `${t('carDetail.badge')} | ${brand}`;
    } else {
      document.title = `404 | ${brand}`;
    }
  }, [pathname, t, i18n.language]);

  return null;
}

function AppBootstrap() {
  useEffect(() => {
    useCarStore.getState().initialize();
    useAuthStore.getState().initSession();
  }, []);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppBootstrap />
      <ScrollToTop />
      <DocumentTitleSync />
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/sell" element={<SellCarPage />} />
          <Route path="/cars" element={<CarsPlaceholderPage />} />
          <Route path="/cars/:id" element={<CarDetailPlaceholderPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
