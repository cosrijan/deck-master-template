import React from 'react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import { PreservedLink } from '../components/PreservedLink';

export const SmsDisclosurePage: React.FC = () => {
  const { company, city, phone, telHref } = useBrand();
  usePageTitle('SMS & Accessibility Disclosure');

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="border-b border-[#E5DFD5] dark:border-[#262C36] pb-6 space-y-2">
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--brand-accent-ink)' }}
          >
            Communications &amp; Accessibility
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] tracking-tight leading-[1.2]">
            SMS &amp; Accessibility Disclosure
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#B8BDC7]">
            Effective 2026 · {company} · Serving {city}
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-[#44403C] dark:text-[#B8BDC7] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#F5F5F4]">
              1. Estimate Follow-Up SMS &amp; Call Consent
            </h2>
            <p>
              By entering your phone number and submitting a quote request or measurement booking
              form on this website, you expressly consent to receive phone calls and SMS/text
              messages from {company} strictly related to your requested deck, patio, or pergola
              estimate, appointment scheduling, and project updates in {city}. Consent is not a
              condition of any purchase.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#F5F5F4]">
              2. Message Frequency, Rates &amp; Opt-Out
            </h2>
            <p>
              Message frequency varies based on your project inquiry and scheduled walkthrough.
              Standard message and data rates from your wireless carrier may apply. You can cancel
              SMS follow-ups at any time by replying <strong>STOP</strong> to any message, or reply{' '}
              <strong>HELP</strong> for assistance. You may also call us directly at{' '}
              <a
                href={telHref}
                className="font-bold underline tabular-nums"
                style={{ color: 'var(--brand-accent-ink)' }}
              >
                {phone}
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#F5F5F4]">
              3. Web Accessibility Commitment
            </h2>
            <p>
              {company} is committed to keeping this website accessible and usable for all
              homeowners, following WCAG 2.1 Level AA color-contrast, keyboard-navigation, and
              screen-reader landmarks. If you encounter any difficulty accessing our online cost
              estimator or quote forms, please call{' '}
              <a
                href={telHref}
                className="font-bold underline tabular-nums"
                style={{ color: 'var(--brand-accent-ink)' }}
              >
                {phone}
              </a>{' '}
              for immediate personal assistance.
            </p>
          </section>

          <section className="pt-2 text-sm">
            <PreservedLink
              to="/privacy"
              className="font-semibold underline mr-5"
              style={{ color: 'var(--brand-accent-ink)' }}
            >
              Privacy Policy
            </PreservedLink>
            <PreservedLink
              to="/terms"
              className="font-semibold underline"
              style={{ color: 'var(--brand-accent-ink)' }}
            >
              Terms of Service
            </PreservedLink>
          </section>
        </div>
      </div>
    </div>
  );
};
