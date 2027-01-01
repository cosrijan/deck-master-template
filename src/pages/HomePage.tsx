import React, { useMemo } from 'react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import { useTheme } from '../lib/themeContext';
import { SERVICES, PROCESS_STEPS, REVIEWS, PORTFOLIO_PROJECTS } from '../data/siteData';
import { PreservedLink } from '../components/PreservedLink';
import { QuickQuoteBar } from '../components/QuickQuoteBar';
import { CostEstimator } from '../components/CostEstimator';
import FocusPullCarousel from '../components/ui/focus-pull-carousel';
import { SpotlightCard } from '../components/SpotlightCard';
import {
  MapPinIcon,
  PhoneIcon,
  CalculatorIcon,
  ArrowRightIcon,
  CheckIcon,
  StarIcon,
} from '../components/Icons';

export const HomePage: React.FC = () => {
  const { shortName, city, phone, telHref, isPreview } = useBrand();
  const { theme } = useTheme();
  usePageTitle();

  const carouselSlides = useMemo(
    () =>
      PORTFOLIO_PROJECTS.map((project) => ({
        image: project.image,
        title: project.title,
        caption: `${project.category} · ${project.sqft} — ${project.highlight}`,
        alt: project.alt,
        width: project.width,
        height: project.height,
      })),
    []
  );

  return (
    <div>
      {/* 1) FULL-BLEED BACKGROUND HERO (LCP-optimized <img>, unobstructed sunlit deck & pergola) */}
      <section
        aria-label="Hero introduction"
        className="relative overflow-hidden bg-[#0E1116] text-white"
      >
        <img
          src="/images/hero-composite-deck.webp"
          srcSet="/images/hero-composite-deck-mobile.webp 800w, /images/hero-composite-deck.webp 1344w"
          sizes="100vw"
          width={1344}
          height={756}
          alt={`Custom multi-tone composite backyard deck with black aluminum railings and cedar pergola built in ${city}`}
          loading="eager"
          decoding="sync"
          {...({ fetchpriority: 'high' } as Record<string, string>)}
          className="absolute inset-0 w-full h-full object-cover object-[64%_58%] brightness-[0.84]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B0E14]/92 via-[#0B0E14]/65 to-[#0B0E14]/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0E14]/90 via-[#0B0E14]/35 to-[#0B0E14]/25"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-20 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-4 min-w-0">
              {/* High-contrast Local City Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 border border-white/20 backdrop-blur-sm text-xs font-bold text-white">
                <MapPinIcon className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                <span>Serving {city} &amp; Surrounding Areas</span>
              </div>

              <h1 className="text-[28px] sm:text-4xl lg:text-[44px] font-extrabold text-white tracking-tight leading-[1.2] sm:leading-[1.2] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                Custom Decks, Patios &amp; Pergolas Built for {city} Homes
              </h1>

              <p className="text-sm sm:text-base text-white/95 leading-relaxed max-w-xl drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)]">
                {shortName} builds code-compliant composite decks, Western Red Cedar decks, and
                heavy-timber pergolas with deep poured footings and straightforward written pricing.
              </p>

              {/* Primary + Secondary CTAs */}
              <div className="pt-1 flex flex-col sm:flex-row gap-3">
                <a
                  href="#instant-estimator"
                  className="btn-brand inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-lg"
                >
                  <CalculatorIcon className="w-4 h-4 shrink-0" />
                  Calculate Instant Estimate
                </a>
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm sm:text-base border border-white/25 bg-black/45 hover:bg-black/60 backdrop-blur-sm text-white transition-colors tabular-nums"
                >
                  <PhoneIcon className="w-4 h-4 shrink-0 text-emerald-400" />
                  Call {phone}
                </a>
              </div>
            </div>

            {/* Right Column (Desktop lg+): Translucent Frosted-Glass Owner Card */}
            <div className="hidden lg:block lg:col-span-5 lg:mt-8">
              <div className="rounded-2xl bg-[#0B0E14]/42 border border-white/20 backdrop-blur-md backdrop-saturate-150 p-5 xl:p-6 space-y-4 shadow-2xl">
                <div className="flex items-center gap-4">
                  <img
                    src="/images/owner-portrait.webp"
                    alt={`David Mercer, Owner and Lead Builder serving ${city}`}
                    width={160}
                    height={160}
                    loading="lazy"
                    decoding="async"
                    className="w-16 h-16 rounded-full object-cover border-2 border-white/25 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-base font-bold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
                      David Mercer
                    </p>
                    <p
                      className="text-xs font-semibold mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]"
                      style={{ color: 'var(--brand-accent-text)' }}
                    >
                      Owner &amp; Lead Builder · 20+ Years in {city}
                    </p>
                  </div>
                </div>
                <blockquote className="text-sm text-white/95 leading-relaxed drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]">
                  &ldquo;Every footing we pour goes below frost line with flashed ledger boards and
                  structural hardware—never cut corners—so your deck stays rock-solid for
                  decades.&rdquo;
                </blockquote>
                <div className="pt-3 border-t border-white/20 flex items-center justify-between gap-2 text-[11px] xl:text-xs font-semibold text-white/95 whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <span style={{ color: 'var(--brand-accent-text)' }} className="shrink-0">
                      <CheckIcon className="w-3.5 h-3.5" />
                    </span>
                    Poured Footings
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <span style={{ color: 'var(--brand-accent-text)' }} className="shrink-0">
                      <CheckIcon className="w-3.5 h-3.5" />
                    </span>
                    Code Framing
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <span style={{ color: 'var(--brand-accent-text)' }} className="shrink-0">
                      <CheckIcon className="w-3.5 h-3.5" />
                    </span>
                    5-Yr Warranty
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2) GET A QUOTE BAR + 4-BADGE TRUST STRIP */}
      <QuickQuoteBar />

      {/* 3) EMBEDDED 4-STEP COST ESTIMATOR */}
      <section
        id="instant-estimator"
        aria-label="Instant ballpark deck cost estimator"
        className="scroll-mt-24 py-12 sm:py-16 bg-[#EFECE5]/65 border-y border-[#E5DFD5] dark:bg-[#12161D]/75 dark:border-[#262C36]"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <CostEstimator />
        </div>
      </section>

      {/* 4) 21st.dev FOCUS PULL CAROUSEL (Directly below Cost Estimator) */}
      <section
        aria-labelledby="featured-builds-heading"
        className="py-12 sm:py-16 bg-[#F7F5F0] dark:bg-[#0E1116]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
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

          <FocusPullCarousel
            slides={carouselSlides}
            height="clamp(420px, 64svh, 600px)"
            cardWidth="clamp(270px, 34vw, 440px)"
            aspect="4 / 3"
            blur={6}
            autoplay={isPreview ? 0 : 5000}
            background={theme === 'dark' ? '#0E1116' : '#F7F5F0'}
            ink={theme === 'dark' ? '#F5F5F4' : '#161513'}
            ariaLabel="Recent deck, patio, and pergola builds"
          />
        </div>
      </section>

      {/* 5) SERVICES OVERVIEW GRID (4 clickable SpotlightCards) */}
      <section
        aria-labelledby="services-overview-heading"
        className="py-12 sm:py-16"
        style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 520px' }}
      >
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
                <SpotlightCard className="h-full p-5 sm:p-6">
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
                </SpotlightCard>
              </PreservedLink>
            ))}
          </div>
        </div>
      </section>

      {/* 6) 3-STEP BUILD PROCESS */}
      <section
        aria-labelledby="process-heading"
        className="py-12 sm:py-16 bg-white border-y border-[#E5DFD5] dark:bg-[#12161D] dark:border-[#262C36]"
        style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 420px' }}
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
              <SpotlightCard key={item.step} className="p-5 sm:p-6">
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
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* 7) HOMEOWNER REVIEWS */}
      <section
        aria-labelledby="reviews-heading"
        className="py-12 sm:py-16"
        style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 440px' }}
      >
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
              <SpotlightCard key={review.name} className="p-5 sm:p-6">
                <blockquote className="h-full flex flex-col justify-between">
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
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
