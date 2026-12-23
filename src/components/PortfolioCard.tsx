import React from 'react';
import type { PortfolioProject } from '../data/siteData';

interface PortfolioCardProps {
  project: PortfolioProject;
}

/**
 * Portfolio card with smooth hover image zoom-in, bottom shadow-gradient,
 * and project caption fade-in (kept clearly legible on mobile touchscreens).
 */
export const PortfolioCard: React.FC<PortfolioCardProps> = ({ project }) => {
  return (
    <article className="group relative rounded-2xl overflow-hidden border border-[#E5DFD5] bg-[#1C1917] shadow-sm">
      <div className="aspect-[4/3] overflow-hidden">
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

      {/* Bottom shadow-gradient overlay: legible on mobile touchscreens, intensifies & fades caption cleanly on desktop hover */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent opacity-95 sm:opacity-80 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 sm:p-5"
      >
        <div className="transform sm:translate-y-1 sm:group-hover:translate-y-0 transition-transform duration-300">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/90 text-[#1C1917]">
              {project.sqft}
            </span>
            <span className="text-xs font-semibold text-stone-200">{project.material}</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
            {project.title}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-stone-200 sm:opacity-85 sm:group-hover:opacity-100 transition-opacity duration-300">
            {project.highlight}
          </p>
        </div>
      </div>
    </article>
  );
};
