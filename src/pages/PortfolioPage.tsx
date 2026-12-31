import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_PROJECTS,
  type PortfolioCategory,
} from '../data/siteData';
import { PortfolioCard } from '../components/PortfolioCard';
import { Masonry } from '../components/Masonry';
import { PreservedLink } from '../components/PreservedLink';
import { CalculatorIcon, PhoneIcon } from '../components/Icons';

export const PortfolioPage: React.FC = () => {
  const { shortName, city, phone, telHref, isPreview } = useBrand();
  usePageTitle('Portfolio');

  const prefersReduced = useReducedMotion();
  const disableMotion = isPreview || Boolean(prefersReduced);

  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('All');
  const [isDesktopGrid, setIsDesktopGrid] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktopGrid(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const filteredProjects =
    activeCategory === 'All'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === activeCategory);

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-7">
          <p
            className="text-xs font-bold uppercase tracking-wider mb-1.5"
            style={{ color: 'var(--brand-accent-ink)' }}
          >
            Completed Builds · {city}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] tracking-tight leading-[1.2]">
            Project Portfolio
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#57534E] dark:text-[#B8BDC7] leading-relaxed">
            Explore recent composite decks, Western Red Cedar builds, heavy-timber pergolas, and
            second-story staircases completed by {shortName}. Tap any card to flip for specs.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap gap-2 mb-7"
        >
          {PORTFOLIO_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors ${
                  isSelected
                    ? 'border-transparent shadow-sm'
                    : 'bg-white border-[#E5DFD5] text-[#44403C] hover:border-[#C9BFB1] hover:text-[#1C1917] dark:bg-[#161B22] dark:border-[#262C36] dark:text-[#B8BDC7] dark:hover:border-[#3A4352] dark:hover:text-[#F5F5F4]'
                }`}
                style={
                  isSelected
                    ? {
                        backgroundColor: 'var(--brand-primary)',
                        color: 'var(--brand-primary-fg)',
                      }
                    : undefined
                }
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Masonry + FlipCard Showcase (3-col desktop >= 768px, 2-col mobile < 768px) */}
        <div className="mb-12">
          <Masonry
            items={filteredProjects}
            columns={isDesktopGrid ? 3 : 2}
            gap={isDesktopGrid ? 18 : 12}
            radius={16}
            animateFrom={disableMotion ? 'none' : 'bottom'}
            blurToFocus={!disableMotion}
            revealOnScroll={!disableMotion}
            stagger={0.045}
            duration={0.52}
            bounce={0.14}
            renderItem={(project) => (
              <PortfolioCard project={project} resetKey={activeCategory} />
            )}
          />
        </div>

        {/* Bottom CTA */}
        <div className="rounded-2xl border border-[#E5DFD5] bg-white dark:border-[#262C36] dark:bg-[#161B22] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] leading-[1.25]">
              Planning a similar build in {city}?
            </h2>
            <p className="mt-1 text-sm text-[#57534E] dark:text-[#B8BDC7]">
              Get an instant ballpark cost range or schedule a free on-site measurement.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <PreservedLink
              to="/estimator"
              className="btn-brand inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold"
            >
              <CalculatorIcon className="w-4 h-4" />
              Calculate Instant Estimate
            </PreservedLink>
            <a
              href={telHref}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold border border-[#D4CBC0] bg-[#FAF8F5] text-[#1C1917] hover:bg-[#EFECE5] dark:border-[#2B323D] dark:bg-[#0E1116] dark:text-[#F5F5F4] dark:hover:bg-[#1F2630] transition-colors"
            >
              <PhoneIcon className="w-4 h-4" />
              Call {phone}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
