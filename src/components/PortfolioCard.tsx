import React from 'react';
import type { PortfolioProject } from '../data/siteData';
import { useTheme } from '../lib/themeContext';
import FlipCard from './FlipCard';

interface PortfolioCardProps {
  project: PortfolioProject;
}

/**
 * Interactive 3D FlipCard portfolio card:
 * Front face shows the compressed project photo + category + title + flip cue.
 * Back face shows solid themed card surface with complete specs and project details (no image).
 */
export const PortfolioCard: React.FC<PortfolioCardProps> = ({ project }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const frontFace = (
    <div className="relative w-full h-full bg-[#1C1917]">
      <img
        src={project.image}
        width={project.width}
        height={project.height}
        alt={project.alt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 pt-10 px-4 pb-4 sm:px-5 sm:pb-5 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex flex-col justify-end">
        <div className="mb-1.5">
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-black/65 text-stone-100 border border-white/15">
            {project.category}
          </span>
        </div>
        <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
          {project.title}
        </h3>
        <p className="mt-1.5 text-[11px] font-semibold text-stone-300">
          Tap or click for specs &rarr;
        </p>
      </div>
    </div>
  );

  const backFace = (
    <div className="w-full h-full p-4 sm:p-5 flex flex-col justify-between text-left">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span
            className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold"
            style={{
              backgroundColor: 'var(--brand-badge-bg)',
              color: 'var(--brand-accent-ink)',
            }}
          >
            {project.category}
          </span>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EFECE5] text-[#1C1917] dark:bg-[#232A35] dark:text-[#F5F5F4]">
            {project.sqft}
          </span>
        </div>

        <h3 className="text-base sm:text-lg font-extrabold text-[#1C1917] dark:text-[#F5F5F4] leading-snug">
          {project.title}
        </h3>

        <p className="mt-2 text-xs sm:text-sm text-[#44403C] dark:text-[#B8BDC7] leading-relaxed">
          {project.highlight}
        </p>

        <div className="mt-3 pt-2.5 border-t border-[#EFECE5] dark:border-[#262C36] text-xs">
          <span className="font-semibold text-[#57534E] dark:text-[#9CA3AF]">Material: </span>
          <span className="font-bold text-[#1C1917] dark:text-[#F5F5F4]">{project.material}</span>
        </div>
      </div>

      <p className="text-[11px] font-semibold text-[#57534E] dark:text-[#9CA3AF] pt-2">
        &larr; Click to flip back
      </p>
    </div>
  );

  return (
    <FlipCard
      front={frontFace}
      back={backFace}
      axis="y"
      flipOnClick
      draggable
      tilt
      tiltMax={6}
      glare={false}
      hoverScale={1}
      perspective={1300}
      width="100%"
      height="auto"
      aspectRatio="4 / 3"
      radius={16}
      background={isDark ? '#161B22' : '#FFFFFF'}
      color={isDark ? '#F5F5F4' : '#1C1917'}
      shadow
      shadowColor="#000000"
      shadowOpacity={isDark ? 0.45 : 0.14}
      ariaLabel={`${project.title} — flip card for build specs`}
      className="min-h-[265px]"
    />
  );
};
