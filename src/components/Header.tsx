import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useBrand } from '../lib/brandConfig';
import { PreservedLink } from './PreservedLink';
import { PhoneIcon, MenuIcon, CloseIcon } from './Icons';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Estimator', to: '/estimator' },
  { label: 'Contact', to: '/contact' },
] as const;

function normalizePath(path: string): string {
  const trimmed = path.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export const Header: React.FC = () => {
  const { shortName, phone, telHref } = useBrand();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentPath = normalizePath(location.pathname);

  // Close mobile menu when navigating between routes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPath]);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E5DFD5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Typographic Brand Wordmark */}
        <PreservedLink
          to="/"
          className="flex items-center gap-2.5 min-w-0 shrink group"
          aria-label={`${shortName} — Home`}
        >
          <span
            className="w-2.5 h-7 rounded-sm shrink-0"
            style={{ backgroundColor: 'var(--brand-primary)' }}
            aria-hidden="true"
          />
          <span
            className="font-extrabold tracking-tight text-[15px] sm:text-lg leading-tight truncate"
            style={{ color: 'var(--brand-primary)' }}
          >
            {shortName}
          </span>
        </PreservedLink>

        {/* Desktop Pill-Tab Navigation */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1 bg-[#F0ECE4] p-1 rounded-full border border-[#E5DFD5]">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPath === item.to;
            return (
              <PreservedLink
                key={item.to}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-colors duration-150 ${
                  isActive
                    ? 'shadow-sm'
                    : 'text-[#44403C] hover:text-[#1C1917] hover:bg-white/60'
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--brand-primary)',
                        color: 'var(--brand-primary-fg)',
                      }
                    : undefined
                }
              >
                {item.label}
              </PreservedLink>
            );
          })}
        </nav>

        {/* Right Actions: One-Tap Phone + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={telHref}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs sm:text-sm font-bold border border-[#D6CEC2] bg-white text-[#1C1917] hover:border-[#A89F91] transition-colors whitespace-nowrap"
            aria-label={`Call ${phone}`}
          >
            <PhoneIcon className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xs:inline sm:inline">{phone}</span>
            <span className="xs:hidden sm:hidden">Call</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#E5DFD5] bg-white text-[#1C1917] hover:bg-[#F0ECE4] transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E5DFD5] bg-[#FAF8F5] px-4 py-3"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.to;
              return (
                <PreservedLink
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive ? '' : 'text-[#292524] hover:bg-[#EFECE5]'
                  }`}
                  style={
                    isActive
                      ? {
                          backgroundColor: 'var(--brand-primary)',
                          color: 'var(--brand-primary-fg)',
                        }
                      : undefined
                  }
                >
                  {item.label}
                </PreservedLink>
              );
            })}
            <a
              href={telHref}
              className="mt-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border border-[#D6CEC2] bg-white text-[#1C1917]"
            >
              <PhoneIcon className="w-4 h-4" />
              Call {phone}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
};
