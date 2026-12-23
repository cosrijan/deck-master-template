import React from 'react';
import { useBrand } from '../lib/brandConfig';
import { PreservedLink } from './PreservedLink';
import { PhoneIcon, MapPinIcon } from './Icons';

export const Footer: React.FC = () => {
  const { company, shortName, city, phone, telHref } = useBrand();
  const year = 2026;

  return (
    <footer className="bg-[#EFECE5] border-t border-[#DFD8CC] text-[#292524]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span
                className="w-2 h-6 rounded-sm"
                style={{ backgroundColor: 'var(--brand-primary)' }}
                aria-hidden="true"
              />
              <span
                className="font-extrabold text-lg tracking-tight"
                style={{ color: 'var(--brand-primary)' }}
              >
                {shortName}
              </span>
            </div>
            <p className="text-sm text-[#57534E] leading-relaxed max-w-xs">
              Licensed custom deck, covered patio, and cedar pergola builders. Code-compliant
              footings, honest written quotes, and craftsmanship built to last.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-3">
              Navigation
            </h2>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <PreservedLink to="/" className="hover:underline">
                  Home
                </PreservedLink>
              </li>
              <li>
                <PreservedLink to="/services" className="hover:underline">
                  Decks, Patios &amp; Pergolas
                </PreservedLink>
              </li>
              <li>
                <PreservedLink to="/portfolio" className="hover:underline">
                  Recent Builds Portfolio
                </PreservedLink>
              </li>
              <li>
                <PreservedLink to="/estimator" className="hover:underline">
                  Instant Ballpark Estimator
                </PreservedLink>
              </li>
              <li>
                <PreservedLink to="/contact" className="hover:underline">
                  Contact &amp; Free Measurement
                </PreservedLink>
              </li>
            </ul>
          </div>

          {/* Contact & Service Area */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-3">
              Service Area &amp; Direct Line
            </h2>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-start gap-2 text-[#44403C]">
                <MapPinIcon className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Serving {city} &amp; surrounding communities within 25 miles</span>
              </p>
              <p>
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 font-bold text-[#1C1917] hover:underline"
                >
                  <PhoneIcon className="w-4 h-4 shrink-0" />
                  {phone}
                </a>
              </p>
              <p className="text-xs text-[#57534E]">
                Mon–Fri: 7:30 AM – 6:00 PM · Sat: 8:30 AM – 3:00 PM
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#DFD8CC] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#57534E]">
          <p>
            &copy; {year} {company}. All rights reserved.
          </p>
          <p>Licensed &amp; Insured Outdoor Living Contractors · {city}</p>
        </div>
      </div>
    </footer>
  );
};
