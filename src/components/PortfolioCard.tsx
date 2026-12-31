import React, { useEffect, useRef, useState } from 'react';
import type { PortfolioProject } from '../data/siteData';
import { useTheme } from '../lib/themeContext';
import FlipCard from './FlipCard';
import { CheckIcon } from './Icons';

interface PortfolioCardProps {
  project: PortfolioProject;
  resetKey?: string;
}

/**
 * Interactive 3D FlipCard portfolio tile for Masonry:
 * - Front face: compressed photo + crisp bottom scrim with strictly ONE single line of title text.
 * - Back face: solid themed surface with scrollable rich specs revealed ONLY when flipped.
 */
export const PortfolioCard: React.FC<PortfolioCardProps> = ({ project, resetKey }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [isFlipped, setIsFlipped] = useState(false);
  const backScrollRef = useRef<HTMLDivElement | null>(null);
  const resetTimerRef = useRef<number>(0);

  // Reset flip state back to front when category filter changes
  useEffect(() => {
    setIsFlipped(false);
    if (backScrollRef.current) backScrollRef.current.scrollTop = 0;
  }, [resetKey]);

  useEffect(
    () => () => {
      if (typeof window !== 'undefined') window.clearTimeout(resetTimerRef.current);
    },
    []
  );

  const handleFlipChange = (nextFlipped: boolean) => {
    setIsFlipped(nextFlipped);
    if (typeof window === 'undefined') return;
    window.clearTimeout(resetTimerRef.current);
    if (!nextFlipped) {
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
        draggable={false}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 pt-10 px-3.5 pb-3 sm:px-4 sm:pb-3.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
        <h2 className="truncate whitespace-nowrap text-xs sm:text-[15px] font-semibold text-white leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
          {project.title}
        </h2>
      </div>
    </div>
  );

  const backFace = (
    <div ref={backScrollRef} className="flip-card-scroll">
      <div className="min-h-full p-3.5 sm:p-4 flex flex-col justify-between text-left">
        <div className="space-y-2 sm:space-y-2.5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
              <span
                className="inline-block px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold"
                style={{
                  backgroundColor: 'var(--brand-badge-bg)',
                  color: 'var(--brand-accent-ink)',
                }}
              >
                {project.category}
              </span>
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-[#EFECE5] text-[#1C1917] dark:bg-[#232A35] dark:text-[#F5F5F4]">
                {project.sqft}
              </span>
            </div>

            <h2 className="text-xs sm:text-sm font-extrabold text-[#1C1917] dark:text-[#F5F5F4] leading-snug">
              {project.title}
            </h2>
          </div>

          <p className="text-[11px] sm:text-xs text-[#44403C] dark:text-[#B8BDC7] leading-relaxed">
            {project.description}
          </p>

          {/* Compact 2x2 Spec Grid */}
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-1.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116]/75 border border-[#E5DFD5] dark:border-[#262C36] p-2 text-[10.5px] sm:text-[11px]">
            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
                Material
              </span>
              <span className="block font-bold text-[#1C1917] dark:text-[#F5F5F4] truncate">
                {project.material}
              </span>
            </div>
            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
                Area
              </span>
              <span className="block font-bold text-[#1C1917] dark:text-[#F5F5F4] truncate">
                {project.sqft}
              </span>
            </div>
            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
                Timeline
              </span>
              <span className="block font-bold text-[#1C1917] dark:text-[#F5F5F4] truncate">
                {project.timeline}
              </span>
            </div>
            <div className="min-w-0">
              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#9CA3AF]">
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
                className="flex items-start gap-1.5 text-[10.5px] sm:text-[11.5px] text-[#292524] dark:text-[#E5E7EB] leading-snug"
              >
                <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
                  <CheckIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[10.5px] sm:text-[11px] font-semibold text-[#57534E] dark:text-[#9CA3AF] pt-2 mt-2 border-t border-[#EFECE5] dark:border-[#262C36]">
          &larr; Tap to flip back
        </p>
      </div>
    </div>
  );

  return (
    <FlipCard
      front={frontFace}
      back={backFace}
      flipped={isFlipped}
      onFlipChange={handleFlipChange}
      axis="y"
      flipOnClick
      draggable={false}
      tilt
      tiltMax={6}
      glare={false}
      hoverScale={1}
      perspective={1300}
      width="100%"
      height="100%"
      radius={16}
      background={isDark ? '#161B22' : '#FFFFFF'}
      color={isDark ? '#F5F5F4' : '#1C1917'}
      shadow
      shadowColor="#000000"
      shadowOpacity={isDark ? 0.45 : 0.14}
    />
  );
};
