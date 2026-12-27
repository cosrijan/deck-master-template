import React from 'react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import { PreservedLink } from '../components/PreservedLink';
import { SpotlightCard } from '../components/SpotlightCard';
import {
  CalculatorIcon,
  CheckCircleIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from '../components/Icons';

const BUILD_STANDARDS = [
  {
    title: 'Deep Poured Concrete Footings',
    detail:
      'Every structural post rests on bell-bottom or sonotube concrete piers poured below frost line with galvanized standoff post bases to eliminate heave and ground-contact rot.',
  },
  {
    title: 'Flashed Ledgers & Code Framing',
    detail:
      'Multi-layer butyl flashing and metal Z-flashing over structurally lagged ledger boards, paired with 12"/16" OC joists, joist-tape protection, and hurricane hardware.',
  },
  {
    title: 'Clean Job Sites & Itemized Quotes',
    detail:
      'Written estimates break down framing lumber, decking boards, fasteners, railings, and permits upfront. Materials stay neatly stacked and work areas are swept every evening.',
  },
  {
    title: '5-Year Structural Workmanship Warranty',
    detail:
      'In addition to 25-to-50 year composite manufacturer coverage on fade and stain, every footing, stair stringer, railing, and pergola is backed in writing for 5 years.',
  },
] as const;

export const AboutPage: React.FC = () => {
  const { company, shortName, city, phone, telHref } = useBrand();
  usePageTitle('About');

  const nearbyZones = [
    city,
    'Adjacent Suburbs',
    'HOAs & Master-Planned Neighborhoods',
    'Acreage & Backyard Lots',
  ];

  return (
    <div>
      {/* 1) INTRO & OWNER BIO BAND */}
      <section className="py-10 sm:py-16 bg-white border-b border-[#E5DFD5] dark:bg-[#12161D] dark:border-[#262C36]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--brand-accent-ink)' }}
            >
              About {shortName} · {city}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] tracking-tight leading-[1.2]">
              Built Square, Set in Concrete, Backed for Decades
            </h1>
            <p className="text-sm sm:text-base text-[#44403C] dark:text-[#B8BDC7] leading-relaxed">
              {company} was built around a straightforward rule: frame every backyard deck and
              pergola like our own family walks on it. Instead of handing jobs off to anonymous
              subcontractors, our dedicated carpentry crew checks ledger flashing, pours footings
              below frost depth, and walks every finished railing and staircase with you before
              final sign-off.
            </p>
            <p className="text-sm sm:text-base text-[#44403C] dark:text-[#B8BDC7] leading-relaxed">
              From intense summer UV in {city} to seasonal freeze-thaw cycles and clay soil movement,
              shortcuts under the boards show up fast. That is why we build with kiln-dried #1
              pressure-treated framing, clear Western Red Cedar, and capped Trex and TimberTech
              composites fastened with stainless hidden hardware.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <PreservedLink
                to="/estimator"
                className="btn-brand inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold shadow-sm"
              >
                <CalculatorIcon className="w-4 h-4 shrink-0" />
                Calculate Instant Estimate
              </PreservedLink>
              <PreservedLink
                to="/portfolio"
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl text-sm font-bold border border-[#D4CBC0] bg-[#FAF8F5] text-[#1C1917] hover:bg-[#EFECE5] dark:border-[#2B323D] dark:bg-[#161B22] dark:text-[#F5F5F4] dark:hover:bg-[#1F2630] transition-colors"
              >
                View Recent Builds
              </PreservedLink>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#262C36] dark:bg-[#161B22] p-5 sm:p-6 space-y-4 shadow-sm">
              <div className="w-40 h-40 mx-auto rounded-2xl overflow-hidden bg-[#E7E2D8] dark:bg-[#0E1116] border border-[#E5DFD5] dark:border-[#2B323D]">
                <img
                  src="/images/owner-portrait.webp"
                  alt={`David Mercer, Owner and Lead Builder serving ${city}`}
                  width={160}
                  height={160}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-center space-y-1">
                <p className="text-lg font-extrabold text-[#1C1917] dark:text-[#F5F5F4]">
                  David Mercer
                </p>
                <p className="text-xs font-semibold" style={{ color: 'var(--brand-accent-ink)' }}>
                  Owner &amp; Lead Builder · 20+ Years in {city}
                </p>
              </div>
              <blockquote className="text-sm text-[#44403C] dark:text-[#B8BDC7] text-center leading-relaxed border-t border-[#E5DFD5] dark:border-[#262C36] pt-3">
                &ldquo;Every footing we pour goes below frost line with flashed ledger boards and
                structural hardware—never cut corners—so your deck stays rock-solid for
                decades.&rdquo;
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* 2) CORE BUILD STANDARDS (Multi-Card SpotlightCard) */}
      <section aria-labelledby="standards-heading" className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl">
            <p
              className="text-xs font-bold uppercase tracking-wider mb-1.5"
              style={{ color: 'var(--brand-accent-ink)' }}
            >
              Non-Negotiable Standards
            </p>
            <h2
              id="standards-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917] dark:text-[#F5F5F4] leading-[1.2]"
            >
              What Goes Into Every Framing &amp; Finish Build
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {BUILD_STANDARDS.map((item) => (
              <SpotlightCard key={item.title} className="p-5 sm:p-6">
                <div className="flex items-start gap-3.5">
                  <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
                    <CheckCircleIcon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#57534E] dark:text-[#B8BDC7] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>

          {/* Credentials & Direct Callback Banner */}
          <div
            className="rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-md"
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: 'var(--brand-primary-fg)',
            }}
          >
            <div className="flex items-start gap-3.5">
              <ShieldCheckIcon className="w-6 h-6 shrink-0 mt-0.5 opacity-95" />
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold">
                  Insured, Code-Permitted &amp; Warranty-Backed
                </h2>
                <p className="text-xs sm:text-sm opacity-90 mt-1 max-w-2xl">
                  We handle HOA architectural packets, 811 underground utility checks, city building
                  permits, and final structural inspections across {city}.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <PreservedLink
                to="/contact"
                className="px-5 py-3 rounded-xl text-sm font-bold bg-black/25 hover:bg-black/35 border border-white/25 text-white transition-colors"
              >
                Schedule Free Measure
              </PreservedLink>
              <a
                href={telHref}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition-colors tabular-nums"
              >
                <PhoneIcon className="w-4 h-4 shrink-0" />
                Call {phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3) SERVICE COVERAGE STRIP */}
      <section className="py-12 sm:py-14 bg-[#EFECE5]/65 border-t border-[#E5DFD5] dark:bg-[#12161D] dark:border-[#262C36]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] leading-[1.25]">
            Serving Homeowners Across {city} &amp; Surrounding Communities
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {nearbyZones.map((zone) => (
              <span
                key={zone}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E5DFD5] dark:bg-[#161B22] dark:border-[#262C36] text-xs sm:text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]"
              >
                <span style={{ color: 'var(--brand-accent-ink)' }} className="shrink-0">
                  <MapPinIcon className="w-4 h-4" />
                </span>
                {zone}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
