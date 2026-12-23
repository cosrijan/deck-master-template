import React, { useRef } from 'react';

interface GlowCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Light-mode card with subtle 60fps cursor-tracking radial hover glow
 * tinted with --brand-primary-soft.
 */
export const GlowCard: React.FC<GlowCardProps> = ({ children, className = '' }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`glow-card bg-white border border-[#E5DFD5] hover:border-[#D4CBC0] dark:bg-[#161B22] dark:border-[#262C36] dark:hover:border-[#3A4352] rounded-2xl transition-colors duration-200 ${className}`}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
