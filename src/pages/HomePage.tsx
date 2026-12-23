import React from 'react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import { TRUST_ITEMS, SERVICES, PROCESS_STEPS, REVIEWS } from '../data/siteData';
import { PreservedLink } from '../components/PreservedLink';
import { FeaturedCarousel } from '../components/FeaturedCarousel';
import { CostEstimator } from '../components/CostEstimator';
import { GlowCard } from '../components/GlowCard';
import {
  MapPinIcon,
  PhoneIcon,
  CalculatorIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  StarIcon,
} from '../components/Icons';

export const HomePage: React.FC = () => {
  const { shortName, city, phone, telHref } = useBrand();
  usePageTitle();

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
                  backgroundColor: 'var(--brand-primary-soft)',
                  color: 'var(--brand-primary)',
                }}
              >
                <MapPinIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Serving {city} &amp; Surrounding Areas</span>
              </div>

              <h1 className="text-[28px] sm:text-4xl lg:text-[44px] font-extrabold text-[#1C1917] tracking-tight leading-[1.14]">
                Custom Decks, Patios &amp; Pergolas Built for {city} Homes
              </h1>

              <p className="mt-3.5 text-sm sm:text-base text-[#57534E] leading-relaxed max-w-xl">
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
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm sm:text-base border border-[#D4CBC0] bg-white text-[#1C1917] hover:bg-[#EFECE5] transition-colors"
                >
                  <PhoneIcon className="w-4 h-4 shrink-0" />
                  Call {phone}
                </a>
              </div>
            </div>

            {/* Hero Deck Photo */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#E5DFD5] bg-[#E7E2D8] shadow-sm">
                <img
                  src="/images/hero-composite-deck.webp"
                  width={1040}
                  height={780}
                  alt={`Custom multi-tone composite backyard deck with black aluminum railings and cedar pergola built in ${city}`}
                  loading="eager"
                  {...({ fetchpriority: "high" } as Record<string, string>)}
                  className="w-full h-auto block object-cover aspect-[4/3]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section aria-label="Builder credentials" className="border-y border-[#E5DFD5] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm font-semibold text-[#292524]">
            {TRUST_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span style={{ color: 'var(--brand-primary)' }} className="shrink-0">
                  <ShieldCheckIcon className="w-4 h-4" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Featured Builds Carousel */}
      <FeaturedCarousel />

      {/* Embedded 4-Step Instant Cost Estimator */}
      <section
        id="instant-estimator"
        aria-label="Instant ballpark deck cost estimator"
        className="py-12 sm:py-16 bg-[#EFECE5]/65 border-y border-[#E5DFD5]"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <CostEstimator />
        </div>
      </section>

      {/* Services Overview Grid (4 clickable GlowCards) */}
      <section aria-labelledby="services-overview-heading" className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <p
              className="text-xs font-bold uppercase tracking-wider mb-1.5"
              style={{ color: 'var(--brand-primary)' }}
            >
              What We Build
            </p>
            <h2
              id="services-overview-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917]"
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
                        backgroundColor: 'var(--brand-primary-soft)',
                        color: 'var(--brand-primary)',
                      }}
                    >
                      {service.typicalRange}
                    </span>
                    <ArrowRightIcon className="w-4 h-4 text-[#57534E] group-hover:translate-x-1 transition-transform" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1C1917] leading-snug mb-2">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">{service.shortDesc}</p>
                </GlowCard>
              </PreservedLink>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Step Build Process */}
      <section
        aria-labelledby="process-heading"
        className="py-12 sm:py-16 bg-white border-y border-[#E5DFD5]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <p
              className="text-xs font-bold uppercase tracking-wider mb-1.5"
              style={{ color: 'var(--brand-primary)' }}
            >
              Straightforward Process
            </p>
            <h2
              id="process-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917]"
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
                    backgroundColor: 'var(--brand-primary-soft)',
                    color: 'var(--brand-primary)',
                  }}
                >
                  Step {item.step}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#1C1917] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed">{item.description}</p>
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
              style={{ color: 'var(--brand-primary)' }}
            >
              Local Reputation
            </p>
            <h2
              id="reviews-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917]"
            >
              What {city} Homeowners Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {REVIEWS.map((review) => (
              <blockquote
                key={review.name}
                className="bg-white border border-[#E5DFD5] rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
              >
                <div>
                  <div
                    role="img"
                    className="flex items-center gap-0.5 mb-3"
                    style={{ color: 'var(--brand-primary)' }}
                    aria-label="5 out of 5 stars"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <StarIcon key={n} className="w-4 h-4" />
                    ))}
                  </div>
                  <p className="text-sm text-[#292524] leading-relaxed">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-4 pt-3 border-t border-[#EFECE5]">
                  <div className="text-sm font-bold text-[#1C1917]">{review.name}</div>
                  <div className="text-xs text-[#57534E]">{review.project}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
