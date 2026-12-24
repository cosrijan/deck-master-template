import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { BrandProvider } from './lib/brandConfig';
import { ThemeProvider } from './lib/themeContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { EstimatorPage } from './pages/EstimatorPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { SmsDisclosurePage } from './pages/SmsDisclosurePage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <BrandProvider>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#1C1917] dark:bg-[#0E1116] dark:text-[#F5F5F4] transition-colors duration-200">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#1C1917] focus:text-white dark:focus:bg-[#F5F5F4] dark:focus:text-[#0E1116] focus:text-sm focus:font-bold"
          >
            Skip to main content
          </a>
          <Header />
          <main id="main-content" className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/estimator" element={<EstimatorPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/sms-disclosure" element={<SmsDisclosurePage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrandProvider>
    </ThemeProvider>
  );
};

export default App;
