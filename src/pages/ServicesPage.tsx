import React from 'react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import { SERVICES, MATERIAL_COMPARISON } from '../data/siteData';
import { GlowCard } from '../components/GlowCard';
import { PreservedLink } from '../components/PreservedLink';
import { CheckIcon, CalculatorIcon, PhoneIcon } from '../components/Icons';

export const ServicesPage: React.FC = () => {
  const { shortName, city, phone, telHref } = useBrand();
  usePageTitle('Services');

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Page Header */}
        <div className="max-w-2xl mb-10">
          <p
            className="text-xs font-bold uppercase tracking-wider mb-1.5"
            style={{ color: 'var(--brand-primary)' }}
          >
            Outdoor Living Services · {city}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] tracking-tight">
            Decks, Covered Patios &amp; Custom Pergolas
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
            Every project built by {shortName} starts with proper ledger flashing, frost-depth
            concrete footings, and local building permits—never shortcuts under the surface.
          </p>
        </div>

        {/* 4 Dedicated Service Breakdowns */}
        <div className="space-y-6 mb-14">
          {SERVICES.map((service) => (
            <GlowCard key={service.id} className="overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-5 bg-[#E7E2D8]">
                  <img
                    src={service.image}
                    width={service.width}
                    height={service.height}
                    alt={service.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover aspect-[4/3] lg:aspect-auto"
                  />
                </div>
                <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between">
                  <div>
                    <span
                      className="inline-block px-2.5 py-1 rounded-md text-xs font-bold mb-3"
                      style={{
                        backgroundColor: 'var(--brand-primary-soft)',
                        color: 'var(--brand-primary)',
                      }}
                    >
                      {service.typicalRange}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C1917] tracking-tight">
                      {service.title}
                    </h2>
                    <p className="mt-2.5 text-sm sm:text-base text-[#57534E] leading-relaxed">
                      {service.fullDesc}
                    </p>
                    <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {service.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-[#292524]">
                          <span style={{ color: 'var(--brand-primary)' }} className="mt-0.5 shrink-0">
                            <CheckIcon className="w-4 h-4" />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#EFECE5] flex flex-wrap gap-3">
                    <PreservedLink
                      to="/estimator"
                      className="btn-brand inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold"
                    >
                      <CalculatorIcon className="w-4 h-4" />
                      Estimate This Build
                    </PreservedLink>
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border border-[#D4CBC0] bg-white text-[#1C1917] hover:bg-[#F0ECE4] transition-colors"
                    >
                      <PhoneIcon className="w-4 h-4" />
                      Call {phone}
                    </a>
                  </div>
                </div>
              </div>
            </GlowCard>
          ))}
        </div>

        {/* Material Comparison Table */}
        <section aria-labelledby="material-comparison-heading" className="mb-12">
          <div className="mb-5">
            <h2
              id="material-comparison-heading"
              className="text-2xl sm:text-3xl font-extrabold text-[#1C1917] tracking-tight"
            >
              Deck &amp; Patio Material Comparison
            </h2>
            <p className="mt-1.5 text-sm text-[#57534E]">
              Typical installed pricing ranges for {city} include standard framing, footings, and
              hardware.
            </p>
          </div>

          <div className="overflow-x-auto bg-white border border-[#E5DFD5] rounded-2xl shadow-sm">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#E5DFD5] text-xs font-bold uppercase tracking-wider text-[#57534E]">
                  <th className="py-3.5 px-4 sm:px-5">Material / System</th>
                  <th className="py-3.5 px-4 sm:px-5">Expected Lifespan</th>
                  <th className="py-3.5 px-4 sm:px-5">Annual Maintenance</th>
                  <th className="py-3.5 px-4 sm:px-5">Typical Installed Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE5] text-sm">
                {MATERIAL_COMPARISON.map((row) => (
                  <tr key={row.material} className="hover:bg-[#FAF8F5]/70">
                    <td className="py-4 px-4 sm:px-5">
                      <div className="font-bold text-[#1C1917]">{row.material}</div>
                      <div className="text-xs text-[#57534E] mt-0.5">{row.bestFor}</div>
                    </td>
                    <td className="py-4 px-4 sm:px-5 font-semibold text-[#292524]">
                      {row.lifespan}
                    </td>
                    <td className="py-4 px-4 sm:px-5 text-[#44403C]">{row.maintenance}</td>
                    <td
                      className="py-4 px-4 sm:px-5 font-bold whitespace-nowrap"
                      style={{ color: 'var(--brand-primary)' }}
                    >
                      {row.tier}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C1917]">
              Not sure which material fits your yard and budget?
            </h2>
            <p className="mt-1 text-sm text-[#57534E]">
              Compare ballpark costs in 30 seconds or talk directly with our lead builder.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <PreservedLink
              to="/estimator"
              className="btn-brand inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold"
            >
              <CalculatorIcon className="w-4 h-4" />
              Open Instant Estimator
            </PreservedLink>
            <a
              href={telHref}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold border border-[#D4CBC0] bg-[#FAF8F5] text-[#1C1917] hover:bg-[#EFECE5] transition-colors"
            >
              <PhoneIcon className="w-4 h-4" />
              {phone}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
