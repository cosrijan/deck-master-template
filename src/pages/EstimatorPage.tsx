import React from 'react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import { CostEstimator } from '../components/CostEstimator';
import { ShieldCheckIcon } from '../components/Icons';

export const EstimatorPage: React.FC = () => {
  const { city } = useBrand();
  usePageTitle('Instant Estimate');

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p
            className="text-xs font-bold uppercase tracking-wider mb-1.5"
            style={{ color: 'var(--brand-accent-ink)' }}
          >
            Transparent Local Pricing · {city}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] tracking-tight leading-[1.2]">
            Instant Deck &amp; Patio Ballpark Estimator
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#57534E] dark:text-[#B8BDC7] leading-relaxed">
            Answer three quick questions to see a realistic installed price range before scheduling
            an on-site measurement.
          </p>
        </div>

        <CostEstimator />

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-[#44403C] dark:text-[#D1D5DB]">
          <div className="bg-white border border-[#E5DFD5] dark:bg-[#161B22] dark:border-[#262C36] rounded-xl p-4 flex items-start gap-2.5">
            <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
              <ShieldCheckIcon className="w-4 h-4" />
            </span>
            <span>Includes concrete footings, framing lumber, structural hardware, and labor.</span>
          </div>
          <div className="bg-white border border-[#E5DFD5] dark:bg-[#161B22] dark:border-[#262C36] rounded-xl p-4 flex items-start gap-2.5">
            <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
              <ShieldCheckIcon className="w-4 h-4" />
            </span>
            <span>Permit drawings and local building inspection scheduling handled for you.</span>
          </div>
          <div className="bg-white border border-[#E5DFD5] dark:bg-[#161B22] dark:border-[#262C36] rounded-xl p-4 flex items-start gap-2.5">
            <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
              <ShieldCheckIcon className="w-4 h-4" />
            </span>
            <span>Final written quote is locked in after we measure grade slope and door height.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
