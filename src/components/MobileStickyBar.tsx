import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useBrand } from '../lib/brandConfig';
import { PreservedLink } from './PreservedLink';
import { CalculatorIcon, PhoneIcon } from './Icons';

function normalizePath(path: string): string {
  const trimmed = path.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

/**
 * Mobile-only bottom sticky CTA bar (`Call Now` + `Cost Estimator`).
 * - Slides up cleanly once scrolled down (`scrollY > 80`).
 * - Shares the exact translucent frosted-blur surface of the scrolled mobile header.
 * - Completely omitted during `?preview=1` screenshot mode and on SSR initial paint.
 */
export const MobileStickyBar: React.FC = () => {
  const { telHref, phone, isPreview } = useBrand();
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(false);

  const currentPath = normalizePath(location.pathname);

  useEffect(() => {
    if (isPreview || typeof window === 'undefined') return undefined;
    const syncScroll = () => {
      setIsVisible(window.scrollY > 80);
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, [isPreview, location.pathname]);

  if (isPreview) return null;

  const handleEstimatorClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (currentPath !== '/') return;
    const target = document.getElementById('instant-estimator');
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      data-mobile-sticky-bar="true"
      data-visible={isVisible ? 'true' : 'false'}
      aria-hidden={!isVisible}
      className={`lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#F7F5F0]/78 dark:bg-[#0E1116]/72 backdrop-blur-md backdrop-saturate-150 border-t border-[#1C1917]/10 dark:border-white/10 px-3 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] transition-all duration-300 ease-out motion-reduce:transition-none ${
        isVisible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={telHref}
          tabIndex={isVisible ? undefined : -1}
          title={`Call ${phone}`}
          className="h-11 px-3 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-bold bg-white/90 border border-[#1C1917]/15 text-[#1C1917] dark:bg-[#161B22]/90 dark:border-white/15 dark:text-[#F5F5F4] shadow-sm active:scale-[0.98] transition"
        >
          <span style={{ color: 'var(--brand-accent-ink)' }} className="shrink-0">
            <PhoneIcon className="w-4 h-4" />
          </span>
          <span>Call Now</span>
        </a>

        <PreservedLink
          to="/estimator"
          onClick={handleEstimatorClick}
          tabIndex={isVisible ? undefined : -1}
          className="btn-brand h-11 px-3 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-bold shadow-sm active:scale-[0.98] transition"
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: 'var(--brand-primary-fg)',
          }}
        >
          <CalculatorIcon className="w-4 h-4 shrink-0" />
          <span>Cost Estimator</span>
        </PreservedLink>
      </div>
    </div>
  );
};
