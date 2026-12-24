import React, { useState, type FormEvent } from 'react';
import { useBrand } from '../lib/brandConfig';
import { useTheme } from '../lib/themeContext';
import GlideSelect, { type GlideSelectOption } from './GlideSelect';
import {
  AwardIcon,
  CheckCircleIcon,
  ClockIcon,
  ShieldCheckIcon,
  WrenchIcon,
} from './Icons';

const PROJECT_OPTIONS: GlideSelectOption[] = [
  { value: 'Composite Deck', label: 'Composite Deck', tag: 'Most Popular' },
  { value: 'Cedar Wood Deck', label: 'Cedar Wood Deck' },
  { value: 'Pressure-Treated Deck', label: 'Pressure-Treated Deck' },
  { value: 'Covered Patio & Pergola', label: 'Covered Patio & Pergola' },
  { value: 'Deck Resurfacing', label: 'Deck Resurfacing' },
];

const TRUST_BADGES = [
  {
    id: 'footings',
    icon: ShieldCheckIcon,
    title: 'Code-Compliant Footings',
    subtitle: 'Deep poured concrete piers',
  },
  {
    id: 'warranties',
    icon: AwardIcon,
    title: '25-Year Composite Specs',
    subtitle: 'Trex & TimberTech certified',
  },
  {
    id: 'crews',
    icon: ClockIcon,
    title: 'Clear Build Schedules',
    subtitle: 'Dedicated in-house carpenters',
  },
  {
    id: 'permits',
    icon: WrenchIcon,
    title: 'Permits & 811 Ready',
    subtitle: 'Drawings & inspections handled',
  },
] as const;

export const QuickQuoteBar: React.FC = () => {
  const { company, city, phone } = useBrand();
  const { theme } = useTheme();

  const [name, setName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [projectType, setProjectType] = useState('Composite Deck');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || phoneInput.replace(/\D/g, '').length < 7) {
      setError('Please enter your full name and a valid phone number.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <section
      aria-label="Quick quote callback request and builder credentials"
      className="bg-[#F7F5F0] dark:bg-[#0E1116] pb-10 sm:pb-14 transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Horizontal Lead-Capture Card (overlaps hero bottom on lg: desktop, clean below on mobile) */}
        <div className="mt-6 lg:-mt-12 relative z-20 rounded-2xl bg-white dark:bg-[#161B22] border border-[#E5DFD5] dark:border-[#262C36] shadow-lg p-4 sm:p-5 lg:p-6">
          {submitted ? (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-1"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
                  <CheckCircleIcon className="w-6 h-6" />
                </span>
                <div className="min-w-0">
                  <p className="text-base font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                    Quote Request Received
                  </p>
                  <p className="text-sm text-[#57534E] dark:text-[#B8BDC7] mt-0.5">
                    Thanks, {name}. {company} will call{' '}
                    <span className="font-semibold text-[#1C1917] dark:text-[#F5F5F4] tabular-nums">
                      {phoneInput}
                    </span>{' '}
                    within one business day regarding your {projectType.toLowerCase()} project in{' '}
                    {city}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setPhoneInput('');
                  setNotes('');
                }}
                className="h-10 px-4 rounded-xl border border-[#D4CBC0] dark:border-[#2B323D] bg-[#FAF8F5] dark:bg-[#0E1116] text-xs font-semibold text-[#1C1917] dark:text-[#F5F5F4] hover:border-[#A89F91] dark:hover:border-[#434D5D] transition-colors shrink-0"
              >
                Send Another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,0.95fr)_minmax(0,1.65fr)_minmax(0,1.15fr)_auto] gap-3 items-end">
                <div className="min-w-0">
                  <label
                    htmlFor="qq-name"
                    className="block text-xs font-semibold text-[#44403C] dark:text-[#B8BDC7] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="qq-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Rivera"
                    className="w-full h-12 px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#D6CEC2] dark:border-[#2B323D] text-sm text-[#1C1917] dark:text-[#F5F5F4] placeholder:text-[#78716C] dark:placeholder:text-[#6B7280] focus:border-[color:var(--brand-accent-ink)] focus:outline-none"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="qq-phone"
                    className="block text-xs font-semibold text-[#44403C] dark:text-[#B8BDC7] mb-1.5"
                  >
                    Phone Number
                  </label>
                  <input
                    id="qq-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder={phone}
                    className="w-full h-12 px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#D6CEC2] dark:border-[#2B323D] text-sm text-[#1C1917] dark:text-[#F5F5F4] placeholder:text-[#78716C] dark:placeholder:text-[#6B7280] focus:border-[color:var(--brand-accent-ink)] focus:outline-none tabular-nums"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="qq-project-type"
                    className="block text-xs font-semibold text-[#44403C] dark:text-[#B8BDC7] mb-1.5"
                  >
                    Project Type
                  </label>
                  <GlideSelect
                    id="qq-project-type"
                    ariaLabel="Project Type"
                    options={PROJECT_OPTIONS}
                    value={projectType}
                    onChange={setProjectType}
                    size="lg"
                    theme={theme}
                    className="w-full"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="qq-notes"
                    className="block text-xs font-semibold text-[#44403C] dark:text-[#B8BDC7] mb-1.5"
                  >
                    Approx. Size / Notes
                  </label>
                  <input
                    id="qq-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. 16x20 composite + pergola"
                    className="w-full h-12 px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#D6CEC2] dark:border-[#2B323D] text-sm text-[#1C1917] dark:text-[#F5F5F4] placeholder:text-[#78716C] dark:placeholder:text-[#6B7280] focus:border-[color:var(--brand-accent-ink)] focus:outline-none"
                  />
                </div>

                <div className="min-w-0 space-y-1.5">
                  <p className="lg:hidden text-[11px] text-[#57534E] dark:text-[#9CA3AF] leading-snug">
                    By submitting, you agree that {company} may call or text you about your deck
                    estimate.
                  </p>
                  <button
                    type="submit"
                    className="btn-brand w-full h-12 px-5 rounded-xl text-sm font-bold whitespace-nowrap shadow-sm"
                  >
                    Get A Quote
                  </button>
                </div>
              </div>

              <p className="hidden lg:block text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
                By submitting, you agree that {company} may call or text you about your deck
                estimate.
              </p>

              {error && (
                <p role="alert" className="text-xs font-semibold text-red-700 dark:text-red-400">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Balanced 4-Badge Trust Strip (2x2 mobile, 4-col desktop) */}
        <div className="mt-5 sm:mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {TRUST_BADGES.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.id}
                className="rounded-xl border border-[#E5DFD5] dark:border-[#262C36] bg-white dark:bg-[#12161D] px-3 py-3 sm:px-4 sm:py-4 flex items-start gap-2.5 sm:gap-3 min-w-0"
              >
                <span
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg grid place-items-center shrink-0"
                  style={{
                    backgroundColor: 'var(--brand-badge-bg)',
                    color: 'var(--brand-accent-ink)',
                  }}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4] leading-snug">
                    {badge.title}
                  </p>
                  <p className="text-[11px] sm:text-xs text-[#57534E] dark:text-[#9CA3AF] mt-0.5 leading-snug">
                    {badge.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
