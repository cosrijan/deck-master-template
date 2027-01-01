import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useBrand } from '../lib/brandConfig';
import { useTheme } from '../lib/themeContext';
import { PreservedLink } from './PreservedLink';
import RubberSegment from './RubberSegment';
import { CardNav } from './CardNav';
import {
  BrandLogoIcon,
  PhoneIcon,
  SunIcon,
  MoonIcon,
  CalculatorIcon,
} from './Icons';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Estimator', to: '/estimator' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
] as const;

function normalizePath(path: string): string {
  const trimmed = path.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export const Header: React.FC = () => {
  const { shortName, phone, telHref, rawSearch, isPreview } = useBrand();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [isMobileScrolled, setIsMobileScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const syncScroll = () => {
      setIsMobileScrolled(window.scrollY > 24);
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, [location.pathname]);

  const currentPath = normalizePath(location.pathname);
  const activeRouteValue = NAV_ITEMS.find((item) => item.to === currentPath)?.to ?? '/';

  const handleSegmentChange = (nextRoute: string) => {
    const activeSearch = location.search || rawSearch || '';
    navigate(`${nextRoute}${activeSearch}`);
  };

  const handleInstantEstimateClick = () => {
    const activeSearch = location.search || rawSearch || '';
    if (currentPath === '/') {
      const target = document.getElementById('instant-estimator');
      if (target) {
        target.scrollIntoView({ behavior: isPreview ? 'auto' : 'smooth' });
        return;
      }
    }
    navigate(`/estimator${activeSearch}`);
  };

  const brandMark = (
    <PreservedLink
      to="/"
      className="flex items-center gap-2.5 min-w-0 max-w-[230px] xl:max-w-xs shrink group"
      aria-label={`${shortName} — Home`}
    >
      <span
        className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg grid place-items-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-[1.03]"
        style={{
          backgroundColor: 'var(--brand-primary)',
          color: 'var(--brand-primary-fg)',
        }}
        aria-hidden="true"
      >
        <BrandLogoIcon className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
      </span>
      <span className="font-extrabold tracking-tight text-[15px] sm:text-base xl:text-lg leading-tight truncate text-[#1C1917] dark:text-[#F5F5F4]">
        {shortName}
      </span>
    </PreservedLink>
  );

  const themeToggleBtn = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle light and dark theme"
      aria-pressed={theme === 'light'}
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex items-center justify-center w-9 h-9 lg:w-10 lg:h-10 rounded-full border border-[#D6CEC2] dark:border-[#2B323D] bg-white dark:bg-[#161B22] text-[#1C1917] dark:text-[#F5F5F4] hover:bg-[#EFECE5] dark:hover:bg-[#1F2630] transition-colors shrink-0"
    >
      {theme === 'dark' ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 lg:bg-[#FAF8F5]/95 lg:dark:bg-[#0E1116]/95 lg:backdrop-blur-sm lg:border-b lg:border-[#E5DFD5] lg:dark:border-[#262C36] transition-colors duration-200">
      {/* Desktop Navigation Bar (>= 1024px) — RubberSegment preserved */}
      <div className="hidden lg:flex max-w-6xl mx-auto px-6 h-16 items-center justify-between gap-2">
        {brandMark}

        <nav aria-label="Main navigation" className="flex items-center">
          <RubberSegment
            items={NAV_ITEMS.map((item) => ({ value: item.to, label: item.label }))}
            value={activeRouteValue}
            onChange={handleSegmentChange}
            trackColor={theme === 'dark' ? '#161B22' : '#F0ECE4'}
            thumbColor="var(--brand-primary)"
            textColor={theme === 'dark' ? '#D6D9E0' : '#44403C'}
            activeTextColor="var(--brand-primary-fg)"
            size="md"
            radius={9999}
            inset={4}
            equalSlots={false}
            stretch={100}
            squash={3}
            glide={75}
            draggable
            aria-label="Primary site sections"
          />
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {themeToggleBtn}
          <button
            type="button"
            onClick={handleInstantEstimateClick}
            className="btn-brand inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-bold shadow-sm whitespace-nowrap"
          >
            <CalculatorIcon className="w-4 h-4 shrink-0" />
            <span>Instant Estimate</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar (< 1024px) — Flat CardNav with Page-Name Buttons */}
      <div className="lg:hidden">
        <CardNav
          items={NAV_ITEMS}
          activeRoute={currentPath}
          onSelectRoute={handleSegmentChange}
          brandSlot={brandMark}
          theme={theme}
          scrolled={isMobileScrolled}
          disableMotion={isPreview}
          rightActionsSlot={
            <>
              {themeToggleBtn}
              <a
                href={telHref}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-xs font-bold border border-[#D6CEC2] dark:border-[#2B323D] bg-white dark:bg-[#161B22] text-[#1C1917] dark:text-[#F5F5F4] hover:border-[#A89F91] dark:hover:border-[#434D5D] transition-colors whitespace-nowrap"
                aria-label={`Call ${phone}`}
              >
                <PhoneIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Call</span>
              </a>
            </>
          }
        />
      </div>
    </header>
  );
};
