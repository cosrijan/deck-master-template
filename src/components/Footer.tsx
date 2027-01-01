import React from 'react';
import { useBrand } from '../lib/brandConfig';
import { PreservedLink } from './PreservedLink';
import { BrandLogoIcon, PhoneIcon, MapPinIcon } from './Icons';

export const Footer: React.FC = () => {
  const { company, shortName, city, phone, telHref, isPreview } = useBrand();
  const year = 2026;

  return (
    <footer className="bg-[#EFECE5] border-t border-[#DFD8CC] text-[#292524] dark:bg-[#12161D] dark:border-[#262C36] dark:text-[#E5E7EB] transition-colors duration-200">
      <div
        className={`max-w-6xl mx-auto px-4 sm:px-6 pt-12 ${
          isPreview ? 'pb-12' : 'pb-24 lg:pb-12'
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span
                className="w-8 h-8 rounded-lg grid place-items-center shrink-0 shadow-sm"
                style={{
                  backgroundColor: 'var(--brand-primary)',
                  color: 'var(--brand-primary-fg)',
                }}
                aria-hidden="true"
              >
                <BrandLogoIcon className="w-[18px] h-[18px]" />
              </span>
              <span className="font-extrabold text-lg tracking-tight text-[#1C1917] dark:text-[#F5F5F4]">
                {shortName}
              </span>
            </div>
            <p className="text-sm text-[#57534E] dark:text-[#9CA3AF] leading-relaxed max-w-xs">
              Licensed custom deck, covered patio, and cedar pergola builders. Code-compliant
              footings, honest written quotes, and craftsmanship built to last.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] mb-3">
              Navigation
            </h2>
            <ul className="space-y-0.5 text-sm font-medium">
              <li>
                <PreservedLink to="/" className="inline-block py-1 hover:underline">
                  Home
                </PreservedLink>
              </li>
              <li>
                <PreservedLink to="/services" className="inline-block py-1 hover:underline">
                  Decks, Patios &amp; Pergolas
                </PreservedLink>
              </li>
              <li>
                <PreservedLink to="/portfolio" className="inline-block py-1 hover:underline">
                  Recent Builds Portfolio
                </PreservedLink>
              </li>
              <li>
                <PreservedLink to="/estimator" className="inline-block py-1 hover:underline">
                  Instant Ballpark Estimator
                </PreservedLink>
              </li>
              <li>
                <PreservedLink to="/about" className="inline-block py-1 hover:underline">
                  About Our Crew &amp; Standards
                </PreservedLink>
              </li>
              <li>
                <PreservedLink to="/contact" className="inline-block py-1 hover:underline">
                  Contact &amp; Free Measurement
                </PreservedLink>
              </li>
            </ul>
          </div>

          {/* Contact & Service Area */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] mb-3">
              Service Area &amp; Direct Line
            </h2>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-start gap-2 text-[#44403C] dark:text-[#D1D5DB]">
                <MapPinIcon className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Serving {city} &amp; surrounding communities within 25 miles</span>
              </p>
              <p>
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 font-bold text-[#1C1917] dark:text-[#F5F5F4] hover:underline"
                >
                  <PhoneIcon className="w-4 h-4 shrink-0" />
                  {phone}
                </a>
              </p>
              <p className="text-xs text-[#57534E] dark:text-[#9CA3AF]">
                Mon–Fri: 7:30 AM – 6:00 PM · Sat: 8:30 AM – 3:00 PM
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#DFD8CC] dark:border-[#262C36] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#57534E] dark:text-[#9CA3AF]">
          <p>
            &copy; {year} {company}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <PreservedLink to="/privacy" className="inline-block py-1 hover:underline font-medium">
              Privacy Policy
            </PreservedLink>
            <PreservedLink to="/terms" className="inline-block py-1 hover:underline font-medium">
              Terms of Service
            </PreservedLink>
            <PreservedLink to="/sms-disclosure" className="inline-block py-1 hover:underline font-medium">
              SMS &amp; Accessibility
            </PreservedLink>
            <span>Licensed &amp; Insured Contractors · {city}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
