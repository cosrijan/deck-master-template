import React, { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useBrand } from '../lib/brandConfig';
import { useTheme } from '../lib/themeContext';
import Stepper, { Step } from './Stepper';
import JellyRadio from './JellyRadio';
import { CheckIcon, CheckCircleIcon } from './Icons';

interface MaterialOption {
  id: string;
  label: string;
  shortName: string;
  popularBadge?: string;
  tagline: string;
  minPerSqFt: number;
  maxPerSqFt: number;
  lifespan: string;
  maintenance: string;
  highlights: [string, string];
}

const MATERIAL_OPTIONS: MaterialOption[] = [
  {
    id: 'composite',
    label: 'Composite — Trex / TimberTech',
    shortName: 'Composite',
    popularBadge: 'Most Popular',
    tagline: 'Capped composite boards with hidden fasteners',
    minPerSqFt: 45,
    maxPerSqFt: 65,
    lifespan: '25–50 yrs',
    maintenance: 'Soap & water rinse',
    highlights: ['25–50 year stain & fade warranty', 'Mitered picture-frame trim'],
  },
  {
    id: 'western-red-cedar',
    label: 'Western Red Cedar',
    shortName: 'Red Cedar',
    tagline: 'Clear natural cedar with warm architectural grain',
    minPerSqFt: 35,
    maxPerSqFt: 55,
    lifespan: '20–25 yrs',
    maintenance: 'Stain 2–4 yrs',
    highlights: ['Cooler surface underfoot', 'Stainless concealed fasteners'],
  },
  {
    id: 'pressure-treated',
    label: 'Pressure-Treated Wood',
    shortName: 'PT Wood',
    tagline: 'Kiln-dried #1 structural pine built to code',
    minPerSqFt: 28,
    maxPerSqFt: 42,
    lifespan: '15–20 yrs',
    maintenance: 'Seal 2–3 yrs',
    highlights: ['Budget-friendly solid framing', 'Deep poured concrete footings'],
  },
  {
    id: 'covered-patio-pergola',
    label: 'Covered Patio & Pergola',
    shortName: 'Patio & Pergola',
    tagline: 'Heavy-timber cedar pergola & outdoor shade roof',
    minPerSqFt: 30,
    maxPerSqFt: 60,
    lifespan: '25+ yrs',
    maintenance: 'Timber stain 4–5 yrs',
    highlights: ['6x6 & 8x8 cedar posts + steel bases', 'Wind-engineered roof & rafters'],
  },
];

const SIZE_PRESETS = [
  { id: '150', label: '12×12 · 150 sq ft', sqft: 150 },
  { id: '320', label: '16×20 · 320 sq ft', sqft: 320 },
  { id: '500', label: '20×25 · 500 sq ft', sqft: 500 },
  { id: '670', label: '24×28 · 670 sq ft', sqft: 670 },
] as const;

const GRADE_OPTIONS = [
  { id: 'level', label: 'Level Yard', desc: 'Standard grade', multiplier: 1.0 },
  { id: 'slope', label: 'Gentle Slope', desc: 'Stepped footings (+6%)', multiplier: 1.06 },
  { id: 'steep', label: 'Walkout / Steep', desc: 'Deep piers (+12%)', multiplier: 1.12 },
] as const;

function roundToHundred(amount: number): number {
  return Math.round(amount / 100) * 100;
}

function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}

interface CostEstimatorProps {
  compact?: boolean;
}

export const CostEstimator: React.FC<CostEstimatorProps> = ({ compact = false }) => {
  const { company, city, phone, telHref, accent, isPreview } = useBrand();
  const { theme } = useTheme();

  const [step, setStep] = useState<number>(1);
  const [materialId, setMaterialId] = useState<string>('composite');
  const [sqft, setSqft] = useState<number>(320);
  const [customSqftText, setCustomSqftText] = useState<string>('');
  const [elevation, setElevation] = useState<'ground' | 'elevated'>('ground');
  const [gradeId, setGradeId] = useState<'level' | 'slope' | 'steep'>('level');
  const [addPergola, setAddPergola] = useState<boolean>(false);
  const [addTearOut, setAddTearOut] = useState<boolean>(false);

  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadError, setLeadError] = useState('');
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);

  const scrollEstimatorCardIntoView = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.requestAnimationFrame(() => {
      const card = cardRef.current;
      if (!card) return;
      const headerEl = document.querySelector('header');
      const measuredHeader = headerEl ? headerEl.getBoundingClientRect().height : 0;
      const fallbackHeader = window.innerWidth < 1024 ? 96 : 80;
      const headerHeight = measuredHeader > 0 ? measuredHeader : fallbackHeader;
      const targetY = Math.max(
        0,
        card.getBoundingClientRect().top + window.scrollY - headerHeight - 12
      );
      const currentY = window.scrollY;

      if (currentY < targetY || Math.abs(currentY - targetY) <= 24) {
        return;
      }

      const prefersReducedMotion =
        isPreview || (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
      window.scrollTo({
        top: targetY,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }, [isPreview]);

  useEffect(() => {
    setLeadSubmitted(false);
  }, [materialId]);

  const effectiveSqft = useMemo(() => {
    const cleaned = customSqftText.replace(/[^0-9]/g, '');
    if (!cleaned) return sqft;
    const n = parseInt(cleaned, 10);
    if (Number.isNaN(n) || n <= 0) return sqft;
    return Math.min(800, Math.max(150, n));
  }, [customSqftText, sqft]);

  const activeGrade = GRADE_OPTIONS.find((g) => g.id === gradeId) ?? GRADE_OPTIONS[0];

  const allPlans = useMemo(() => {
    return MATERIAL_OPTIONS.map((mat) => {
      let low = effectiveSqft * mat.minPerSqFt * activeGrade.multiplier;
      let high = effectiveSqft * mat.maxPerSqFt * activeGrade.multiplier;
      if (elevation === 'elevated') {
        low += 3500;
        high += 6000;
      }
      if (addPergola) {
        low += 4000;
        high += 7500;
      }
      if (addTearOut) {
        low += 900;
        high += 1800;
      }
      return {
        material: mat,
        minTotal: roundToHundred(low),
        maxTotal: roundToHundred(high),
      };
    });
  }, [effectiveSqft, activeGrade.multiplier, elevation, addPergola, addTearOut]);

  const selectedPlan = allPlans.find((p) => p.material.id === materialId) ?? allPlans[0];

  const jellyColors =
    theme === 'dark'
      ? {
          chipColor: '#12161D',
          activeColor: 'var(--brand-primary)',
          textColor: '#F5F5F4',
          activeTextColor: 'var(--brand-primary-fg)',
        }
      : {
          chipColor: '#F0ECE4',
          activeColor: 'var(--brand-primary)',
          textColor: '#1C1917',
          activeTextColor: 'var(--brand-primary-fg)',
        };

  const handlePresetClick = (presetSqft: number) => {
    setSqft(presetSqft);
    setCustomSqftText('');
  };

  const handleLeadSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || leadPhone.replace(/\D/g, '').length < 7) {
      setLeadError('Please enter your full name and a valid phone number.');
      return;
    }
    setLeadError('');
    setLeadSubmitted(true);
    scrollEstimatorCardIntoView();
  };

  const summaryItems = [
    `${effectiveSqft} sq ft`,
    elevation === 'elevated' ? 'Elevated 2nd-Story' : 'Ground-Level',
    activeGrade.label,
    ...(addPergola ? ['Cedar Pergola'] : []),
    ...(addTearOut ? ['Old Deck Tear-Out'] : []),
  ];

  return (
    <div className={compact ? '' : 'max-w-4xl mx-auto'}>
      <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-9">
        <p
          className="text-xs font-bold uppercase tracking-widest mb-2"
          style={{ color: 'var(--brand-accent-ink)' }}
        >
          Instant Deck &amp; Patio Cost Estimator
        </p>
        <h2
          id="estimator-heading"
          className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917] dark:text-[#F5F5F4] leading-[1.2]"
        >
          Measure Once, Compare All 4 Outdoor Styles
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#57534E] dark:text-[#B8BDC7]">
          Estimate for <span className="font-semibold text-[#1C1917] dark:text-[#F5F5F4]">{company}</span> in{' '}
          {city}.
        </p>
      </div>

      {/* Single clean surface card wrapping Stepper */}
      <div
        ref={cardRef}
        style={{ overflowAnchor: 'none' }}
        className="rounded-2xl bg-white dark:bg-[#161B22] border border-[#E5DFD5] dark:border-[#262C36] shadow-sm p-4 sm:p-6 lg:p-8"
      >
        <Stepper
          step={step}
          onStepChange={(next) => {
            setStep(next);
            if (next < 4) setLeadSubmitted(false);
            scrollEstimatorCardIntoView();
          }}
          transition={isPreview ? 'none' : 'slide'}
          frame={false}
          width="100%"
          theme={theme}
          accentColor={accent}
          hideNextOnLastStep
          backButtonText="Back"
          nextButtonText="Next"
        >
          {/* STEP 1: SIZE & ELEVATION */}
          <Step title="Size">
            <div className="space-y-5 pt-1">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                  1. Deck Size &amp; Elevation
                </h3>
                <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#B8BDC7] mt-0.5">
                  Select a preset layout or enter custom square footage (150–800 sq ft).
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {SIZE_PRESETS.map((preset) => {
                  const isSelected = customSqftText === '' && sqft === preset.sqft;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetClick(preset.sqft)}
                      aria-pressed={isSelected}
                      className={`text-center rounded-xl px-3 py-3 border transition-colors min-w-0 text-xs sm:text-sm font-bold tabular-nums ${
                        isSelected
                          ? 'border-transparent shadow-sm'
                          : 'bg-[#FAF8F5] dark:bg-[#0E1116] text-[#1C1917] dark:text-[#F5F5F4] border-[#E5DFD5] dark:border-[#262C36] hover:border-[#C9BFB1] dark:hover:border-[#3A4352]'
                      }`}
                      style={
                        isSelected
                          ? {
                              backgroundColor: 'var(--brand-primary)',
                              color: 'var(--brand-primary-fg)',
                            }
                          : undefined
                      }
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Compact Numeric Custom Square-Footage Input */}
              <div className="rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#E5DFD5] dark:border-[#262C36] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label
                  htmlFor="est-exact-sqft"
                  className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]"
                >
                  Custom size (150–800 sq ft)
                </label>
                <div className="relative flex items-center w-full sm:w-40 shrink-0">
                  <input
                    id="est-exact-sqft"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={customSqftText}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 3);
                      setCustomSqftText(digits);
                    }}
                    placeholder={String(sqft)}
                    className="w-full h-10 pl-3.5 pr-12 rounded-xl bg-white dark:bg-[#161B22] border border-[#D6CEC2] dark:border-[#2B323D] text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4] placeholder:text-[#78716C] dark:placeholder:text-[#6B7280] focus:border-[color:var(--brand-accent-ink)] focus:outline-none tabular-nums"
                  />
                  <span className="absolute right-3.5 text-xs font-bold text-[#57534E] dark:text-[#9CA3AF] pointer-events-none">
                    sq ft
                  </span>
                </div>
              </div>

              {/* Elevation JellyRadio */}
              <div className="pt-2 border-t border-[#EFECE5] dark:border-[#262C36] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                    Deck Elevation
                  </span>
                  <span className="text-xs font-medium text-[#57534E] dark:text-[#9CA3AF]">
                    {elevation === 'elevated'
                      ? '2nd-story piers, stairs & railing (+$3,500–$6,000)'
                      : 'Under 30" above grade'}
                  </span>
                </div>
                <div className="flex justify-center max-w-full overflow-hidden py-1">
                  <JellyRadio
                    ariaLabel="Select deck elevation"
                    items={[
                      { value: 'ground', label: 'Ground-Level' },
                      { value: 'elevated', label: 'Elevated 2nd-Story' },
                    ]}
                    value={elevation}
                    onChange={(val) => setElevation(val as 'ground' | 'elevated')}
                    size="md"
                    gap={8}
                    {...jellyColors}
                  />
                </div>
              </div>
            </div>
          </Step>

          {/* STEP 2: UPGRADES & SITE GRADE */}
          <Step title="Upgrades">
            <div className="space-y-5 pt-1">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                  2. Upgrades &amp; Yard Grade
                </h3>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#E5DFD5] dark:border-[#262C36] p-3.5 sm:p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                      Add Custom Cedar Pergola
                    </p>
                    <p className="text-xs text-[#57534E] dark:text-[#9CA3AF] mt-0.5">
                      Heavy-timber shade structure (+$4,000–$7,500)
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={addPergola}
                    aria-label="Add Custom Cedar Pergola"
                    onClick={() => setAddPergola((prev) => !prev)}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                      addPergola ? '' : 'bg-[#D6CEC2] dark:bg-[#2B323D]'
                    }`}
                    style={addPergola ? { backgroundColor: 'var(--brand-primary)' } : undefined}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        addPergola ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#E5DFD5] dark:border-[#262C36] p-3.5 sm:p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                      Old Deck Tear-Out &amp; Disposal
                    </p>
                    <p className="text-xs text-[#57534E] dark:text-[#9CA3AF] mt-0.5">
                      Demolition and haul-away (+$900–$1,800)
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={addTearOut}
                    aria-label="Old Deck Tear-Out and Disposal"
                    onClick={() => setAddTearOut((prev) => !prev)}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                      addTearOut ? '' : 'bg-[#D6CEC2] dark:bg-[#2B323D]'
                    }`}
                    style={addTearOut ? { backgroundColor: 'var(--brand-primary)' } : undefined}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        addTearOut ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-[#EFECE5] dark:border-[#262C36] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                    Yard Slope
                  </span>
                  <span className="text-xs font-medium text-[#57534E] dark:text-[#9CA3AF]">
                    {activeGrade.desc}
                  </span>
                </div>
                <div className="flex justify-center max-w-full overflow-hidden py-1">
                  <JellyRadio
                    ariaLabel="Select yard slope"
                    items={GRADE_OPTIONS.map((g) => ({ value: g.id, label: g.label }))}
                    value={gradeId}
                    onChange={(val) => setGradeId(val as 'level' | 'slope' | 'steep')}
                    size="md"
                    gap={6}
                    {...jellyColors}
                  />
                </div>
              </div>
            </div>
          </Step>

          {/* STEP 3: STYLES */}
          <Step title="Styles">
            <div className="space-y-4 pt-1">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                  3. Select Your Deck or Patio Style
                </h3>
                <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#B8BDC7] mt-0.5 tabular-nums">
                  Estimated installed totals for {effectiveSqft} sq ft ({elevation === 'elevated' ? 'Elevated' : 'Ground-Level'}).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {allPlans.map(({ material, minTotal, maxTotal }) => {
                  const isSelected = material.id === materialId;
                  return (
                    <button
                      key={material.id}
                      type="button"
                      onClick={() => setMaterialId(material.id)}
                      aria-pressed={isSelected}
                      className={`text-left rounded-2xl p-4 sm:p-5 border transition-colors flex flex-col justify-between gap-3 min-w-0 ${
                        isSelected
                          ? 'bg-[#FAF8F5] dark:bg-[#12161D] ring-2'
                          : 'border-[#E5DFD5] dark:border-[#262C36] bg-white dark:bg-[#0E1116] hover:border-[#C9BFB1] dark:hover:border-[#3A4352]'
                      }`}
                      style={
                        isSelected
                          ? ({
                              borderColor: 'var(--brand-accent-ink)',
                              '--tw-ring-color': 'var(--brand-badge-bg)',
                            } as React.CSSProperties)
                          : undefined
                      }
                    >
                      <div className="space-y-2.5 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-base font-extrabold text-[#1C1917] dark:text-[#F5F5F4] block">
                              {material.label}
                            </span>
                            <p className="text-xs text-[#57534E] dark:text-[#9CA3AF] mt-0.5">
                              {material.tagline}
                            </p>
                          </div>
                          {isSelected ? (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0"
                              style={{
                                backgroundColor: 'var(--brand-primary)',
                                color: 'var(--brand-primary-fg)',
                              }}
                            >
                              <CheckIcon className="w-3 h-3" />
                              Selected
                            </span>
                          ) : material.popularBadge ? (
                            <span
                              className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide shrink-0"
                              style={{
                                backgroundColor: 'var(--brand-badge-bg)',
                                color: 'var(--brand-accent-ink)',
                              }}
                            >
                              {material.popularBadge}
                            </span>
                          ) : null}
                        </div>

                        <p
                          className="text-2xl font-extrabold tracking-tight tabular-nums"
                          style={{ color: 'var(--brand-accent-ink)' }}
                        >
                          {formatCurrency(minTotal)} – {formatCurrency(maxTotal)}
                        </p>

                        <ul className="space-y-1 text-xs text-[#57534E] dark:text-[#B8BDC7]">
                          {material.highlights.map((item) => (
                            <li key={item} className="flex items-start gap-1.5">
                              <span
                                style={{ color: 'var(--brand-accent-ink)' }}
                                className="shrink-0 mt-0.5"
                              >
                                <CheckIcon className="w-3.5 h-3.5" />
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </Step>

          {/* STEP 4: BOOK QUOTE */}
          <Step title="Book Quote">
            <div className="space-y-5 pt-1">
              <div
                className="rounded-2xl p-5 sm:p-6 space-y-2.5 shadow-sm"
                style={{
                  backgroundColor: 'var(--brand-primary)',
                  color: 'var(--brand-primary-fg)',
                }}
              >
                <p className="text-xs font-bold uppercase tracking-wider opacity-85">
                  Estimate for {company} · {selectedPlan.material.label}
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
                  {formatCurrency(selectedPlan.minTotal)} – {formatCurrency(selectedPlan.maxTotal)}
                </p>
                <p className="text-xs sm:text-sm opacity-90">
                  {summaryItems.join(' · ')}
                </p>
              </div>

              {leadSubmitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-emerald-500/40 p-5"
                >
                  <div className="flex items-start gap-3">
                    <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
                      <CheckCircleIcon className="w-6 h-6" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                        Exact Quote Request Received
                      </h3>
                      <p className="text-sm text-[#57534E] dark:text-[#B8BDC7] mt-1">
                        Thank you, {leadName}. {company} will call{' '}
                        <span className="font-semibold text-[#1C1917] dark:text-[#F5F5F4] tabular-nums">
                          {leadPhone}
                        </span>{' '}
                        within one business day to schedule your free on-site measurement in {city}.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="min-w-0">
                      <label
                        htmlFor="est-lead-name"
                        className="block text-xs font-semibold text-[#44403C] dark:text-[#B8BDC7] mb-1.5"
                      >
                        Name
                      </label>
                      <input
                        id="est-lead-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#D6CEC2] dark:border-[#2B323D] text-sm text-[#1C1917] dark:text-[#F5F5F4] placeholder:text-[#78716C] dark:placeholder:text-[#6B7280] focus:border-[color:var(--brand-accent-ink)] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="est-lead-phone"
                        className="block text-xs font-semibold text-[#44403C] dark:text-[#B8BDC7] mb-1.5"
                      >
                        Phone
                      </label>
                      <input
                        id="est-lead-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        placeholder={phone}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#D6CEC2] dark:border-[#2B323D] text-sm text-[#1C1917] dark:text-[#F5F5F4] placeholder:text-[#78716C] dark:placeholder:text-[#6B7280] focus:border-[color:var(--brand-accent-ink)] focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  {leadError && (
                    <p role="alert" className="text-xs font-semibold text-red-700 dark:text-red-400">
                      {leadError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="btn-brand w-full h-12 rounded-xl text-sm sm:text-base font-bold shadow-sm"
                  >
                    Request Exact Quote
                  </button>

                  <p className="text-center text-xs text-[#57534E] dark:text-[#9CA3AF]">
                    <a
                      href={telHref}
                      className="font-semibold hover:underline"
                      style={{ color: 'var(--brand-accent-ink)' }}
                    >
                      or call {phone}
                    </a>
                  </p>
                </form>
              )}
            </div>
          </Step>
        </Stepper>
      </div>
    </div>
  );
};
