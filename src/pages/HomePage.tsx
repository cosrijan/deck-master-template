import React, { useMemo, useRef } from 'react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import { useTheme } from '../lib/themeContext';
import {
  TRUST_ITEMS,
  SERVICES,
  PROCESS_STEPS,
  REVIEWS,
  PORTFOLIO_PROJECTS,
} from '../data/siteData';
import { PreservedLink } from '../components/PreservedLink';
import CircularCarousel, { type CircularCarouselHandle } from '../components/CircularCarousel';
import { CostEstimator } from '../components/CostEstimator';
import { GlowCard } from '../components/GlowCard';
import {
  MapPinIcon,
  PhoneIcon,
  CalculatorIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  StarIcon,
} from '../components/Icons';

export const HomePage: React.FC = () => {
  const { shortName, city, phone, telHref, isPreview } = useBrand();
  const { theme } = useTheme();
  const carouselRef = useRef<CircularCarouselHandle>(null);
  usePageTitle();

  const carouselItems = useMemo(
    () =>
      PORTFOLIO_PROJECTS.map((project) => ({
        src: project.image,
        alt: project.alt,
        title: project.title,
        subtitle: `${project.category} · ${project.sqft}`,
      })),
    []
  );

  return (
    <div>
      {/* Above-the-Fold Hero (390x844 mobile-first priority, zero horizontal overflow) */}
      <section className="pt-6 pb-10 sm:pt-12 sm:pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            <div className="lg:col-span-6">
              {/* Local City Badge */}
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-4"
                style={{
                  backgroundColor: 'var(--brand-badge-bg)',
                  color: 'var(--brand-accent-ink)',
                }}
              >
                <MapPinIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Serving {city} &amp; Surrounding Areas</span>
              </div>

              <h1 className="text-[28px] sm:text-4xl lg:text-[44px] font-extrabold text-[#1C1917] dark:text-[#F5F5F4] tracking-tight leading-[1.22] sm:leading-[1.2]">
                Custom Decks, Patios &amp; Pergolas Built for {city} Homes
              </h1>

              <p className="mt-3.5 text-sm sm:text-base text-[#57534E] dark:text-[#B8BDC7] leading-relaxed max-w-xl">
                {shortName} builds code-compliant composite decks, Western Red Cedar decks, and
                heavy-timber pergolas with deep poured footings, clean framing, and straightforward
                written pricing.
              </p>

              {/* Primary + Secondary CTAs */}
              <div className="mt-5 flex flex-col sm:flex-row gap-3">
                <a
                  href="#instant-estimator"
                  className="btn-brand inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm"
                >
                  <CalculatorIcon className="w-4 h-4 shrink-0" />
                  Calculate Instant Estimate
                </a>
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm sm:text-base border border-[#D4CBC0] bg-white text-[#1C1917] hover:bg-[#EFECE5] dark:border-[#2B323D] dark:bg-[#161B22] dark:text-[#F5F5F4] dark:hover:bg-[#1F2630] transition-colors"
                >
                  <PhoneIcon className="w-4 h-4 shrink-0" />
                  Call {phone}
                </a>
              </div>
            </div>

            {/* Hero Deck Photo */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#E5DFD5] dark:border-[#262C36] bg-[#E7E2D8] dark:bg-[#161B22] shadow-sm">
                <img
                  src="/images/hero-composite-deck.webp"
                  width={1040}
                  height={780}
                  alt={`Custom multi-tone composite backyard deck with black aluminum railings and cedar pergola built in ${city}`}
                  loading="eager"
                  {...({ fetchpriority: 'high' } as Record<string, string>)}
                  className="w-full h-auto block object-cover aspect-[4/3]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section
        aria-label="Builder credentials"
        className="border-y border-[#E5DFD5] bg-white dark:border-[#262C36] dark:bg-[#12161D]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm font-semibold text-[#292524] dark:text-[#E5E7EB]">
            {TRUST_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span style={{ color: 'var(--brand-accent-ink)' }} className="shrink-0">
                  <ShieldCheckIcon className="w-4 h-4" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Embedded 4-Step Instant Cost Estimator */}
      <section
        id="instant-estimator"
        aria-label="Instant ballpark deck cost estimator"
        className="py-12 sm:py-16 bg-[#EFECE5]/65 border-b border-[#E5DFD5] dark:bg-[#12161D]/75 dark:border-[#262C36]"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <CostEstimator />
        </div>
      </section>

      {/* Circular 3D Project Showcase (directly below Cost Estimator) */}
      <section
        aria-labelledby="featured-builds-heading"
        className="py-12 sm:py-16 bg-[#F7F5F0] dark:bg-[#0E1116]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p
                className="text-xs font-bold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--brand-accent-ink)' }}
              >
                Featured Craftsmanship
              </p>
              <h2
                id="featured-builds-heading"
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917] dark:text-[#F5F5F4] leading-[1.2]"
              >
                Recent Backyard Builds
              </h2>
            </div>
            <PreservedLink
              to="/portfolio"
              className="text-sm font-bold inline-flex items-center gap-1 hover:underline shrink-0"
              style={{ color: 'var(--brand-accent-ink)' }}
            >
              View full project portfolio &rarr;
            </PreservedLink>
          </div>

          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => carouselRef.current?.stepBy(-1)}
              aria-label="Previous project"
              className="z-10 shrink-0 w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-transparent border-0 text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F5F5F4] active:scale-90 transition-all"
            >
              <ChevronLeftIcon className="w-7 h-7" />
            </button>

            <div className="flex-1 min-w-0 h-[360px] sm:h-[460px]">
              <CircularCarousel
                ref={carouselRef}
                items={carouselItems}
                preset="cylinder"
                intro={isPreview ? 'none' : 'rise'}
                autoplay={isPreview ? 'off' : 'drift'}
                speed={12}
                cardWidth={240}
                aspectRatio={4 / 3}
                gap={24}
                depthFade={0.55}
                fadeColor={theme === 'dark' ? '#0E1116' : '#F7F5F0'}
                cornerRadius={14}
                captions
              />
            </div>

            <button
              type="button"
              onClick={() => carouselRef.current?.stepBy(1)}
              aria-label="Next project"
              className="z-10 shrink-0 w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-transparent border-0 text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F5F5F4] active:scale-90 transition-all"
            >
              <ChevronRightIcon className="w-7 h-7" />
            </button>
          </div>
        </div>
      </section>

      {/* Services Overview Grid (4 clickable GlowCards) */}
      <section aria-labelledby="services-overview-heading" className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <p
              className="text-xs font-bold uppercase tracking-wider mb-1.5"
              style={{ color: 'var(--brand-accent-ink)' }}
            >
              What We Build
            </p>
            <h2
              id="services-overview-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917] dark:text-[#F5F5F4] leading-[1.2]"
            >
              Outdoor Structures Engineered for {city} Weather
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {SERVICES.map((service) => (
              <PreservedLink
                key={service.id}
                to="/services"
                className="block group focus:outline-none rounded-2xl"
              >
                <GlowCard className="h-full p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="inline-block px-2.5 py-1 rounded-md text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--brand-badge-bg)',
                        color: 'var(--brand-accent-ink)',
                      }}
                    >
                      {service.typicalRange}
                    </span>
                    <ArrowRightIcon className="w-4 h-4 text-[#57534E] dark:text-[#9CA3AF] group-hover:translate-x-1 transition-transform" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4] leading-snug mb-2">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[#57534E] dark:text-[#B8BDC7] leading-relaxed">
                    {service.shortDesc}
                  </p>
                </GlowCard>
              </PreservedLink>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Step Build Process */}
      <section
        aria-labelledby="process-heading"
        className="py-12 sm:py-16 bg-white border-y border-[#E5DFD5] dark:bg-[#12161D] dark:border-[#262C36]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <p
              className="text-xs font-bold uppercase tracking-wider mb-1.5"
              style={{ color: 'var(--brand-accent-ink)' }}
            >
              Straightforward Process
            </p>
            <h2
              id="process-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917] dark:text-[#F5F5F4] leading-[1.2]"
            >
              From First Measurement to Final Inspection
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PROCESS_STEPS.map((item) => (
              <GlowCard key={item.step} className="p-5 sm:p-6">
                <span
                  className="inline-block text-xs font-extrabold px-2.5 py-1 rounded-md mb-3"
                  style={{
                    backgroundColor: 'var(--brand-badge-bg)',
                    color: 'var(--brand-accent-ink)',
                  }}
                >
                  Step {item.step}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#57534E] dark:text-[#B8BDC7] leading-relaxed">
                  {item.description}
                </p>
              </GlowCard>
            ))}
          </div>
        </div>
      </section>

      {/* Homeowner Reviews */}
      <section aria-labelledby="reviews-heading" className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <p
              className="text-xs font-bold uppercase tracking-wider mb-1.5"
              style={{ color: 'var(--brand-accent-ink)' }}
            >
              Local Reputation
            </p>
            <h2
              id="reviews-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917] dark:text-[#F5F5F4] leading-[1.2]"
            >
              What {city} Homeowners Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {REVIEWS.map((review) => (
              <blockquote
                key={review.name}
                className="bg-white border border-[#E5DFD5] dark:bg-[#161B22] dark:border-[#262C36] rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
              >
                <div>
                  <div
                    role="img"
                    className="flex items-center gap-0.5 mb-3"
                    style={{ color: 'var(--brand-accent-ink)' }}
                    aria-label="5 out of 5 stars"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <StarIcon key={n} className="w-4 h-4" />
                    ))}
                  </div>
                  <p className="text-sm text-[#292524] dark:text-[#D1D5DB] leading-relaxed">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-4 pt-3 border-t border-[#EFECE5] dark:border-[#262C36]">
                  <div className="text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                    {review.name}
                  </div>
                  <div className="text-xs text-[#57534E] dark:text-[#9CA3AF]">{review.project}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
