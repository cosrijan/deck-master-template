import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_PROJECTS,
  type PortfolioCategory,
} from '../data/siteData';
import { PortfolioCard } from '../components/PortfolioCard';
import { PreservedLink } from '../components/PreservedLink';
import { CalculatorIcon, PhoneIcon } from '../components/Icons';

const SLIDE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const filterGridVariants = {
  enter: (d: number) => ({
    x: d * 36,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.22, ease: SLIDE_EASE },
  },
  exit: (d: number) => ({
    x: d * -28,
    opacity: 0,
    transition: { duration: 0.16, ease: SLIDE_EASE },
  }),
};

export const PortfolioPage: React.FC = () => {
  const { shortName, city, phone, telHref, isPreview } = useBrand();
  usePageTitle('Portfolio');

  const prefersReduced = useReducedMotion();
  const disableMotion = isPreview || Boolean(prefersReduced);

  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('All');
  const [dir, setDir] = useState<number>(1);
  const prevIdxRef = useRef<number>(0);

  const handleSelectCategory = (category: PortfolioCategory) => {
    if (category === activeCategory) return;
    const nextIdx = PORTFOLIO_CATEGORIES.indexOf(category);
    const nextDir = nextIdx >= prevIdxRef.current ? 1 : -1;
    prevIdxRef.current = nextIdx;
    setDir(nextDir);
    setActiveCategory(category);
  };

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
          className="flex flex-wrap gap-2 mb-8"
        >
          {PORTFOLIO_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => handleSelectCategory(category)}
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

        {/* Responsive 2-Column Portfolio FlipCard Grid with Direction-Aware Filter Slides */}
        <div className="overflow-x-clip py-4 px-3 -mx-3 mb-8">
          {disableMotion ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {filteredProjects.map((project) => (
                <PortfolioCard key={`${activeCategory}-${project.id}`} project={project} />
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div
                key={activeCategory}
                custom={dir}
                variants={filterGridVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
              >
                {filteredProjects.map((project) => (
                  <PortfolioCard key={`${activeCategory}-${project.id}`} project={project} />
                ))}
              </motion.div>
            </AnimatePresence>
          )}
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
