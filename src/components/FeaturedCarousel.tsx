import React, { useRef, useState } from 'react';
import { PORTFOLIO_PROJECTS } from '../data/siteData';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';
import { PreservedLink } from './PreservedLink';

export const FeaturedCarousel: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollByCard = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-carousel-card]');
    const step = card ? card.offsetWidth + 20 : 320;
    const nextIdx = Math.max(0, Math.min(PORTFOLIO_PROJECTS.length - 1, activeIndex + direction));
    setActiveIndex(nextIdx);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="featured-builds-heading" className="py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p
              className="text-xs font-bold uppercase tracking-wider mb-1.5"
              style={{ color: 'var(--brand-primary)' }}
            >
              Featured Craftsmanship
            </p>
            <h2
              id="featured-builds-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917]"
            >
              Recent Backyard Builds
            </h2>
          </div>

          {/* Plain, minimalist < and > navigation arrows without heavy background boxes */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Scroll to previous featured build"
              className="p-2 text-[#44403C] hover:text-[#1C1917] active:scale-90 transition-transform duration-150"
            >
              <ChevronLeftIcon className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Scroll to next featured build"
              className="p-2 text-[#44403C] hover:text-[#1C1917] active:scale-90 transition-transform duration-150"
            >
              <ChevronRightIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {PORTFOLIO_PROJECTS.map((project) => (
            <article
              key={project.id}
              data-carousel-card
              className="group relative snap-start shrink-0 w-[85%] sm:w-[360px] rounded-2xl overflow-hidden border border-[#E5DFD5] bg-white"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#E7E2D8]">
                <img
                  src={project.image}
                  width={project.width}
                  height={project.height}
                  alt={project.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
              <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#57534E] mb-1.5">
                  <span>{project.category}</span>
                  <span>{project.sqft}</span>
                </div>
                <h3 className="text-base font-bold text-[#1C1917] leading-snug mb-1">
                  {project.title}
                </h3>
                <p className="text-sm text-[#57534E] line-clamp-2">{project.highlight}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-4 flex justify-end">
          <PreservedLink
            to="/portfolio"
            className="text-sm font-bold inline-flex items-center gap-1 hover:underline"
            style={{ color: 'var(--brand-primary)' }}
          >
            View full project portfolio &rarr;
          </PreservedLink>
        </div>
      </div>
    </section>
  );
};
