import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_PROJECTS,
  type PortfolioCategory,
  type PortfolioProject,
} from '../data/siteData';
import { Masonry } from '../components/Masonry';
import { PreservedLink } from '../components/PreservedLink';
import { CalculatorIcon, CheckIcon, PhoneIcon } from '../components/Icons';

type PortfolioMasonryItem = PortfolioProject & {
  metaLine: string;
};

const FILTER_SLIDE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const mobileFilterVariants = {
  enter: (dir: number) => ({
    x: dir * 44,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.24, ease: FILTER_SLIDE_EASE },
  },
  exit: (dir: number) => ({
    x: dir * -44,
    opacity: 0,
    transition: { duration: 0.16, ease: FILTER_SLIDE_EASE },
  }),
};

export const PortfolioPage: React.FC = () => {
  const { shortName, city, phone, telHref, isPreview } = useBrand();
  usePageTitle('Portfolio');

  const prefersReduced = useReducedMotion();
  const disableMotion = isPreview || Boolean(prefersReduced);

  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('All');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  const categoryIdx = Math.max(0, PORTFOLIO_CATEGORIES.indexOf(activeCategory));
  const lastCatIdxRef = useRef<number>(categoryIdx);
  const catDirRef = useRef<number>(1);
  if (categoryIdx !== lastCatIdxRef.current) {
    catDirRef.current = categoryIdx >= lastCatIdxRef.current ? 1 : -1;
    lastCatIdxRef.current = categoryIdx;
  }
  const filterDirection = catDirRef.current;

  const filteredItems = useMemo<PortfolioMasonryItem[]>(() => {
    const base =
      activeCategory === 'All'
        ? PORTFOLIO_PROJECTS
        : PORTFOLIO_PROJECTS.filter((p) => p.category === activeCategory);

    return base.map((project) => ({
      ...project,
      metaLine: `${city} · ${project.sqft} · ${project.category}`,
    }));
  }, [activeCategory, city]);

  const prefetchLightbox = () => {
    if (typeof window !== 'undefined') {
      void import('../components/MasonryLightbox');
    }
  };

  const mobileGridContent = (
    <>
      {filteredItems.map((project) => (
        <div key={project.id} role="listitem" className="min-w-0">
          <button
            type="button"
            data-portfolio-trigger={project.id}
            onPointerEnter={prefetchLightbox}
            onTouchStart={prefetchLightbox}
            onFocus={prefetchLightbox}
            onClick={() => setActiveProjectId(project.id)}
            className="group w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent-ink)] focus-visible:ring-offset-2 rounded-xl"
          >
            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#E5DFD5] dark:bg-[#161B22]">
              <img
                src={project.image}
                width={project.width}
                height={project.height}
                alt={project.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-2 px-0.5 text-left">
              <h2 className="truncate text-[13px] font-semibold leading-snug text-[#1C1917] dark:text-[#F5F5F4]">
                {project.title}
              </h2>
              <p className="truncate text-[11px] leading-snug text-[#57534E] dark:text-[#9CA3AF]">
                {project.metaLine}
              </p>
            </div>
          </button>
        </div>
      ))}
    </>
  );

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
            Explore composite decks, cedar builds, timber pergolas, and custom stairs crafted by{' '}
            {shortName}. Tap any photo for full specs.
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

        {/* Portfolio Showcase — SSR-safe CSS breakpoint split */}
        <div className="mb-12">
          {/* Mobile (< 768px): 2-column uniform 4:3 image grid with direction-aware horizontal slide */}
          <div className="md:hidden overflow-x-clip">
            {disableMotion ? (
              <div
                className="grid grid-cols-2 gap-3.5"
                role="list"
                aria-label="Project builds grid"
              >
                {mobileGridContent}
              </div>
            ) : (
              <AnimatePresence mode="wait" initial={false} custom={filterDirection}>
                <motion.div
                  key={activeCategory}
                  custom={filterDirection}
                  variants={mobileFilterVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="grid grid-cols-2 gap-3.5"
                  role="list"
                  aria-label="Project builds grid"
                >
                  {mobileGridContent}
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          {/* Desktop (>= 768px): 3-column React Bits Masonry with hover-only captions + lazy lightbox */}
          <div className="hidden md:block">
            <Masonry
              items={filteredItems}
              columns={3}
              gap={16}
              radius={14}
              ssrFallbackClassName="columns-3 gap-4 -mb-4"
              animateFrom={disableMotion ? 'none' : 'bottom'}
              blurToFocus={!disableMotion}
              revealOnScroll={!disableMotion}
              disableMotion={disableMotion}
              stagger={0.025}
              duration={0.38}
              bounce={0.13}
              hoverEffect="zoom"
              captions="hover"
              focusOnHover={false}
              lightbox
              draggable={false}
              openId={activeProjectId}
              onOpenIdChange={setActiveProjectId}
              renderLightboxDetails={(project, { index, total }) => (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <p
                        className="text-xs sm:text-sm font-semibold"
                        style={{ color: 'var(--brand-accent-ink)' }}
                      >
                        {project.metaLine}
                      </p>
                      <span className="text-xs font-semibold tabular-nums text-[#78716C] dark:text-[#9CA3AF] shrink-0">
                        {index + 1} / {total}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] leading-snug">
                      {project.title}
                    </h2>

                    <p className="mt-2.5 text-sm sm:text-[15px] text-[#57534E] dark:text-[#B8BDC7] leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  {/* 2x2 Spec Grid */}
                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#FAF8F5] border border-[#E5DFD5] dark:bg-[#0E1116]/80 dark:border-[#262C36] p-3.5 text-xs sm:text-sm">
                    <div className="min-w-0">
                      <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
                        Material
                      </span>
                      <span className="block mt-0.5 font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                        {project.material}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
                        Area
                      </span>
                      <span className="block mt-0.5 font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                        {project.sqft}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
                        Timeline
                      </span>
                      <span className="block mt-0.5 font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                        {project.timeline}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
                        Warranty
                      </span>
                      <span className="block mt-0.5 font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                        {project.warranty}
                      </span>
                    </div>
                  </div>

                  {/* Build Highlights */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C] dark:text-[#9CA3AF] mb-2">
                      Build Highlights
                    </h3>
                    <ul className="space-y-2">
                      {project.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs sm:text-sm text-[#292524] dark:text-[#E5E7EB] leading-snug"
                        >
                          <span
                            style={{ color: 'var(--brand-accent-ink)' }}
                            className="mt-0.5 shrink-0"
                          >
                            <CheckIcon className="w-4 h-4" />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            />
          </div>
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
