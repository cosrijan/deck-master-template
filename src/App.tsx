import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BrandProvider, useBrand } from './lib/brandConfig';
import { ThemeProvider } from './lib/themeContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { EstimatorPage } from './pages/EstimatorPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { SmsDisclosurePage } from './pages/SmsDisclosurePage';

const LazyCustomScrollbar = lazy(() =>
  import('./components/CustomScrollbar').then((m) => ({ default: m.CustomScrollbar }))
);
const LazyMobileStickyBar = lazy(() =>
  import('./components/MobileStickyBar').then((m) => ({ default: m.MobileStickyBar }))
);

const ROUTE_ORDER: Record<string, number> = {
  '/': 0,
  '/services': 1,
  '/portfolio': 2,
  '/estimator': 3,
  '/about': 4,
  '/contact': 5,
};

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

const PAGE_SLIDE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const pageSlideVariants = {
  enter: (dir: number) => ({
    x: dir * 32,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.24, ease: PAGE_SLIDE_EASE },
  },
  exit: (dir: number) => ({
    x: dir * -24,
    opacity: 0,
    transition: { duration: 0.16, ease: PAGE_SLIDE_EASE },
  }),
};

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const { isPreview } = useBrand();
  const prefersReduced = useReducedMotion();
  const disableMotion = isPreview || Boolean(prefersReduced);

  const [clientReady, setClientReady] = useState(false);
  useEffect(() => {
    setClientReady(true);
  }, []);

  const normPath = normalizePath(location.pathname);
  const currIdx = ROUTE_ORDER[normPath] ?? 5;
  const lastIdxRef = useRef<number>(currIdx);
  const dirRef = useRef<number>(1);
  if (currIdx !== lastIdxRef.current) {
    dirRef.current = currIdx >= lastIdxRef.current ? 1 : -1;
    lastIdxRef.current = currIdx;
  }
  const dir = dirRef.current;

  const routeElement = (
    <Routes location={location}>
      <Route path="/" element={<HomePage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/portfolio" element={<PortfolioPage />} />
      <Route path="/estimator" element={<EstimatorPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/sms-disclosure" element={<SmsDisclosurePage />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );

  return (
    <>
      {disableMotion && <ScrollToTop />}
      <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#1C1917] dark:bg-[#0E1116] dark:text-[#F5F5F4] transition-colors duration-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#1C1917] focus:text-white dark:focus:bg-[#F5F5F4] dark:focus:text-[#0E1116] focus:text-sm focus:font-bold"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1 overflow-x-clip">
          {disableMotion ? (
            routeElement
          ) : (
            <AnimatePresence
              mode="wait"
              custom={dir}
              initial={false}
              onExitComplete={() => {
                if (typeof window !== 'undefined') window.scrollTo(0, 0);
              }}
            >
              <motion.div
                key={normPath}
                custom={dir}
                variants={pageSlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                {routeElement}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
        <Footer />
      </div>
      {clientReady && !isPreview && (
        <Suspense fallback={null}>
          <LazyMobileStickyBar />
          <LazyCustomScrollbar />
        </Suspense>
      )}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <BrandProvider>
        <AppShell />
      </BrandProvider>
    </ThemeProvider>
  );
};

export default App;
