import React from 'react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import { PreservedLink } from '../components/PreservedLink';

export const PrivacyPolicyPage: React.FC = () => {
  const { company, city, phone, telHref } = useBrand();
  usePageTitle('Privacy Policy');

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="border-b border-[#E5DFD5] dark:border-[#262C36] pb-6 space-y-2">
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--brand-accent-ink)' }}
          >
            Legal &amp; Data Handling
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] tracking-tight leading-[1.2]">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#B8BDC7]">
            Effective 2026 · {company} · Serving {city}
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-[#44403C] dark:text-[#B8BDC7] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#F5F5F4]">
              1. Information You Provide
            </h2>
            <p>
              When you submit a quick quote request, cost estimator callback booking, or contact
              inquiry on {company}&apos;s website, we collect only the details you choose to share—such
              as your name, phone number, project type, approximate dimensions, and backyard notes.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#F5F5F4]">
              2. How We Use Your Information
            </h2>
            <p>
              {company} uses your contact information solely to prepare your deck, patio, or pergola
              estimate, contact you by phone or text message regarding your requested on-site
              measurement in {city}, and coordinate permit or HOA specifications. We never sell,
              rent, or trade your personal contact details to third-party lead brokers or marketers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#F5F5F4]">
              3. Call &amp; SMS Follow-Up Opt-Out
            </h2>
            <p>
              Submitting a quote or measurement form constitutes your consent for {company} to
              follow up by phone or SMS regarding your project inquiry. You may opt out of SMS
              messages at any time by replying <strong>STOP</strong>, or request removal during any
              phone call. See our{' '}
              <PreservedLink
                to="/sms-disclosure"
                className="font-semibold underline"
                style={{ color: 'var(--brand-accent-ink)' }}
              >
                SMS &amp; Accessibility Disclosure
              </PreservedLink>{' '}
              for full details.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#F5F5F4]">
              4. Local Browser Storage
            </h2>
            <p>
              This website stores your Dark/Light display theme preference in your browser&apos;s{' '}
              <code>localStorage</code> so your chosen reading mode persists between visits. We do
              not run cross-site advertising pixels or sell behavioral profiles.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#F5F5F4]">
              5. Your Rights &amp; Contact
            </h2>
            <p>
              You may request access to, correction of, or deletion of any inquiry details you
              submitted by calling {company} directly at{' '}
              <a
                href={telHref}
                className="font-bold underline tabular-nums"
                style={{ color: 'var(--brand-accent-ink)' }}
              >
                {phone}
              </a>{' '}
              or sending a note through our{' '}
              <PreservedLink
                to="/contact"
                className="font-semibold underline"
                style={{ color: 'var(--brand-accent-ink)' }}
              >
                Contact page
              </PreservedLink>
              . Also review our{' '}
              <PreservedLink
                to="/terms"
                className="font-semibold underline"
                style={{ color: 'var(--brand-accent-ink)' }}
              >
                Terms of Service
              </PreservedLink>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
