import React, { useEffect, useRef } from 'react';
import type { PortfolioProject } from '../data/siteData';
import { useTheme } from '../lib/themeContext';
import FlipCard from './FlipCard';
import { CheckIcon } from './Icons';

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
  const backScrollRef = useRef<HTMLDivElement | null>(null);
  const resetTimerRef = useRef<number>(0);

  useEffect(
    () => () => {
      if (typeof window !== 'undefined') window.clearTimeout(resetTimerRef.current);
    },
    []
  );

  const handleFlipChange = (isFlipped: boolean) => {
    if (typeof window === 'undefined') return;
    window.clearTimeout(resetTimerRef.current);
    if (!isFlipped) {
      resetTimerRef.current = window.setTimeout(() => {
        if (backScrollRef.current) backScrollRef.current.scrollTop = 0;
      }, 220);
    }
  };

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
    <div ref={backScrollRef} className="flip-card-scroll">
      <div className="min-h-full p-4 sm:p-5 flex flex-col justify-between text-left">
        <div className="space-y-2 sm:space-y-3">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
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

          <h3 className="text-sm sm:text-base font-extrabold text-[#1C1917] dark:text-[#F5F5F4] leading-snug">
            {project.title}
          </h3>
        </div>

        <p className="text-[11.5px] sm:text-xs text-[#44403C] dark:text-[#B8BDC7] leading-relaxed">
          {project.description}
        </p>

        {/* Compact 2x2 Spec Grid */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116]/75 border border-[#E5DFD5] dark:border-[#262C36] p-2.5 text-[11px]">
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
              Material
            </span>
            <span className="block font-bold text-[#1C1917] dark:text-[#F5F5F4] truncate">
              {project.material}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
              Area
            </span>
            <span className="block font-bold text-[#1C1917] dark:text-[#F5F5F4] truncate">
              {project.sqft}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
              Timeline
            </span>
            <span className="block font-bold text-[#1C1917] dark:text-[#F5F5F4] truncate">
              {project.timeline}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
              Warranty
            </span>
            <span className="block font-bold text-[#1C1917] dark:text-[#F5F5F4] truncate">
              {project.warranty}
            </span>
          </div>
        </div>

        {/* 3 Concise Build Highlights */}
        <ul className="space-y-1">
          {project.highlights.map((item) => (
            <li
              key={item}
              className="flex items-start gap-1.5 text-[11px] sm:text-xs text-[#292524] dark:text-[#E5E7EB] leading-snug"
            >
              <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
                <CheckIcon className="w-3.5 h-3.5" />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

        <p className="text-[11px] font-semibold text-[#57534E] dark:text-[#9CA3AF] pt-2 mt-2 border-t border-[#EFECE5] dark:border-[#262C36]">
          &larr; Click to flip back
        </p>
      </div>
    </div>
  );

  return (
    <FlipCard
      front={frontFace}
      back={backFace}
      onFlipChange={handleFlipChange}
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
      className="min-h-[380px] sm:min-h-[380px]"
    />
  );
};
