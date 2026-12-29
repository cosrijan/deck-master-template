import React, { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useBrand } from '../lib/brandConfig';
import { useTheme } from '../lib/themeContext';
import Stepper, { Step } from './Stepper';
import JellyRadio from './JellyRadio';
import GlideSelect, { type GlideSelectOption } from './GlideSelect';
import { CheckIcon, CheckCircleIcon, PhoneIcon, ShieldCheckIcon } from './Icons';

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
  { id: '150', label: '12×12 Small', sqft: 150, dims: '150 sq ft' },
  { id: '320', label: '16×20 Standard', sqft: 320, dims: '320 sq ft' },
  { id: '500', label: '20×25 Entertainer', sqft: 500, dims: '500 sq ft' },
  { id: '670', label: '24×28 Large', sqft: 670, dims: '670 sq ft' },
] as const;

const GRADE_OPTIONS = [
  { id: 'level', label: 'Level Yard', desc: 'Standard grade & easy access', multiplier: 1.0 },
  { id: 'slope', label: 'Gentle Slope', desc: 'Stepped footings (+6%)', multiplier: 1.06 },
  { id: 'steep', label: 'Walkout / Steep', desc: 'Deep piers & grading (+12%)', multiplier: 1.12 },
] as const;

const MEASUREMENT_WINDOWS: GlideSelectOption[] = [
  { value: 'Morning (8:00 AM – 11:00 AM)', label: 'Morning (8:00 AM – 11:00 AM)', tag: 'Fastest' },
  { value: 'Midday (11:00 AM – 2:00 PM)', label: 'Midday (11:00 AM – 2:00 PM)' },
  { value: 'Afternoon (2:00 PM – 5:30 PM)', label: 'Afternoon (2:00 PM – 5:30 PM)' },
  { value: 'Saturday Morning (8:30 AM – 1:00 PM)', label: 'Saturday Morning (8:30 AM – 1:00 PM)', tag: 'Weekend' },
];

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
  const [preferredWindow, setPreferredWindow] = useState(MEASUREMENT_WINDOWS[0].value);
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

  const tags = [
    `${effectiveSqft} sq ft`,
    elevation === 'elevated' ? 'Elevated 2nd-Story' : 'Ground-Level',
    activeGrade.label,
    ...(addPergola ? ['Custom Cedar Pergola'] : []),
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
          {city} — pick your square footage and upgrades first, then see instant installed pricing
          side-by-side.
        </p>
      </div>

      {/* Single clean surface card wrapping Stepper */}
      <div
        ref={cardRef}
        style={{ overflowAnchor: 'none' }}
        className="rounded-2xl bg-white dark:bg-[#161B22] border border-[#E5DFD5] dark:border-[#262C36] shadow-sm p-4 sm:p-6 lg:p-8"
      >
        {/* Live ballpark summary strip on Steps 1–3 */}
        {step < 4 && (
          <div className="mb-4 sm:mb-5 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#E5DFD5] dark:border-[#262C36] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-semibold text-[#57534E] dark:text-[#B8BDC7]">
                {selectedPlan.material.shortName}:
              </span>
              <span
                className="font-extrabold tabular-nums"
                style={{ color: 'var(--brand-accent-ink)' }}
              >
                {formatCurrency(selectedPlan.minTotal)} – {formatCurrency(selectedPlan.maxTotal)}
              </span>
            </div>
            <div className="text-xs font-medium text-[#57534E] dark:text-[#9CA3AF] tabular-nums">
              {effectiveSqft} sq ft ·{' '}
              {elevation === 'elevated' ? 'Elevated 2nd-Story' : 'Ground-Level'}
            </div>
          </div>
        )}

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
          nextButtonText={
            step === 1
              ? 'Next: Upgrades & Grade'
              : step === 2
                ? 'Compare Style Prices'
                : 'Lock In This Quote'
          }
        >
          {/* STEP 1: SIZE & ELEVATION */}
          <Step title="Size">
            <div className="space-y-5 pt-1">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                  1. Pick Your Deck or Patio Size &amp; Elevation
                </h3>
                <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#B8BDC7] mt-0.5">
                  Tap a common layout or dial in your square footage—we measure exact dimensions on site.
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
                      className={`text-left rounded-xl p-3 border transition-all flex flex-col justify-between gap-1 min-w-0 ${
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
                      <span className="text-sm font-extrabold leading-tight">{preset.label}</span>
                      <span
                        className={`text-[11px] leading-tight tabular-nums ${
                          isSelected ? 'opacity-85' : 'text-[#57534E] dark:text-[#9CA3AF]'
                        }`}
                      >
                        {preset.dims}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Exact Sq Ft Input + Slider */}
              <div className="rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#E5DFD5] dark:border-[#262C36] p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <label
                      htmlFor="est-exact-sqft"
                      className="block text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4]"
                    >
                      Or enter exact square footage
                    </label>
                    <p className="text-xs text-[#57534E] dark:text-[#9CA3AF] mt-0.5">
                      Adjusts smoothly between 150 and 800 sq ft.
                    </p>
                  </div>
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
                      className="w-full h-11 pl-3.5 pr-12 rounded-xl bg-white dark:bg-[#161B22] border border-[#D6CEC2] dark:border-[#2B323D] text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4] placeholder:text-[#78716C] dark:placeholder:text-[#6B7280] focus:border-[color:var(--brand-accent-ink)] focus:outline-none tabular-nums"
                    />
                    <span className="absolute right-3.5 text-xs font-bold text-[#57534E] dark:text-[#9CA3AF] pointer-events-none">
                      sq ft
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="deck-sqft-slider" className="sr-only">
                    Square footage slider
                  </label>
                  <input
                    id="deck-sqft-slider"
                    type="range"
                    min={150}
                    max={800}
                    step={10}
                    value={effectiveSqft}
                    onChange={(e) => {
                      setSqft(Number(e.target.value));
                      setCustomSqftText('');
                    }}
                    className="brand-range"
                  />
                  <div className="flex justify-between text-[11px] font-medium text-[#57534E] dark:text-[#9CA3AF] mt-1.5 tabular-nums">
                    <span>150 sq ft</span>
                    <span className="font-bold" style={{ color: 'var(--brand-accent-ink)' }}>
                      {effectiveSqft} sq ft
                    </span>
                    <span>800 sq ft</span>
                  </div>
                </div>
              </div>

              {/* Elevation JellyRadio */}
              <div className="pt-2 border-t border-[#EFECE5] dark:border-[#262C36] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                    Deck Elevation
                  </span>
                  <span
                    className="text-xs font-semibold"
                    style={{ color: 'var(--brand-accent-ink)' }}
                  >
                    {elevation === 'elevated'
                      ? '+$3,500–$6,000 structural piers, stairs & railing'
                      : 'Under 30" above grade · standard steps'}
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
                  2. Pergola Add-On, Tear-Out &amp; Yard Grade
                </h3>
                <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#B8BDC7] mt-0.5">
                  Include shade structures or old-deck demolition for accurate side-by-side totals.
                </p>
              </div>

              {/* Toggle Switches matching FenceEstimator */}
              <div className="space-y-3">
                <div className="rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#E5DFD5] dark:border-[#262C36] p-3.5 sm:p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                      Add Custom Cedar Pergola
                    </p>
                    <p className="text-xs text-[#57534E] dark:text-[#9CA3AF] mt-0.5">
                      Heavy-timber Western Red Cedar shade structure (+$4,000–$7,500)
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
                      Full demolition, nail sweep, and haul-away (+$900–$1,800)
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

              {/* Site Grade JellyRadio */}
              <div className="pt-2 border-t border-[#EFECE5] dark:border-[#262C36] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                    Yard Slope &amp; Footing Access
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

          {/* STEP 3: COMPARE STYLES */}
          <Step title="Compare Styles">
            <div className="space-y-4 pt-1">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                  3. Compare Installed Pricing for Your Yard
                </h3>
                <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#B8BDC7] mt-0.5">
                  Live totals for {effectiveSqft} sq ft (
                  {elevation === 'elevated' ? 'Elevated 2nd-Story' : 'Ground-Level'}) with your
                  selected upgrades.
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
                      className={`text-left rounded-2xl p-4 sm:p-5 border transition-all flex flex-col justify-between gap-3.5 min-w-0 ${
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
                      <div className="space-y-3 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-base font-extrabold text-[#1C1917] dark:text-[#F5F5F4]">
                                {material.label}
                              </span>
                              {material.popularBadge && (
                                <span
                                  className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide"
                                  style={{
                                    backgroundColor: 'var(--brand-primary)',
                                    color: 'var(--brand-primary-fg)',
                                  }}
                                >
                                  {material.popularBadge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#57534E] dark:text-[#9CA3AF] mt-0.5">
                              {material.tagline}
                            </p>
                          </div>
                        </div>

                        <div className="pt-1">
                          <p
                            className="text-2xl font-extrabold tracking-tight tabular-nums"
                            style={{ color: 'var(--brand-accent-ink)' }}
                          >
                            {formatCurrency(minTotal)} – {formatCurrency(maxTotal)}
                          </p>
                          <p className="text-[11px] font-medium text-[#57534E] dark:text-[#9CA3AF] mt-0.5 tabular-nums">
                            Estimated installed total (${material.minPerSqFt}–${material.maxPerSqFt}
                            /sq ft base)
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                          <span className="px-2.5 py-0.5 rounded-md bg-[#EFECE5] dark:bg-[#161B22] text-[#1C1917] dark:text-[#F5F5F4] border border-[#E5DFD5] dark:border-[#262C36]">
                            {material.lifespan}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-[#EFECE5] dark:bg-[#161B22] text-[#57534E] dark:text-[#B8BDC7] border border-[#E5DFD5] dark:border-[#262C36]">
                            {material.maintenance}
                          </span>
                        </div>

                        <ul className="space-y-1.5 text-xs text-[#57534E] dark:text-[#B8BDC7]">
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

                      <div
                        className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                          isSelected
                            ? ''
                            : 'bg-[#F0ECE4] dark:bg-[#161B22] text-[#1C1917] dark:text-[#F5F5F4] border border-[#E5DFD5] dark:border-[#262C36]'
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
                        {isSelected && <CheckIcon className="w-3.5 h-3.5" />}
                        <span>{isSelected ? 'Selected' : 'Choose Style'}</span>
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
                className="rounded-2xl p-4 sm:p-6 space-y-4 shadow-sm"
                style={{
                  backgroundColor: 'var(--brand-primary)',
                  color: 'var(--brand-primary-fg)',
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider opacity-85">
                      Estimate for {company} · {selectedPlan.material.label}
                    </p>
                    <p className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 tabular-nums">
                      {formatCurrency(selectedPlan.minTotal)} –{' '}
                      {formatCurrency(selectedPlan.maxTotal)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-black/20 px-3 py-1.5 rounded-full self-start sm:self-auto">
                    <ShieldCheckIcon className="w-4 h-4 shrink-0" />
                    Code-Compliant Footings
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md bg-black/20 text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="text-xs opacity-85 leading-relaxed">
                  Rounded to the nearest $100. Includes concrete footings, structural framing,
                  hardware, and labor. Final fixed quote is confirmed after a free on-site
                  measurement in {city}.
                </p>
              </div>

              <a
                href={telHref}
                className="w-full h-12 rounded-xl border border-[#D4CBC0] dark:border-[#2B323D] bg-[#FAF8F5] dark:bg-[#0E1116] text-[#1C1917] dark:text-[#F5F5F4] hover:bg-[#EFECE5] dark:hover:bg-[#1E2530] inline-flex items-center justify-center gap-2 font-bold text-sm sm:text-base transition-colors"
              >
                <PhoneIcon className="w-4 h-4" />
                <span>Call {phone} to Lock In Your On-Site Quote</span>
              </a>

              {leadSubmitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-emerald-500/40 p-5 space-y-2"
                >
                  <div className="flex items-start gap-3">
                    <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
                      <CheckCircleIcon className="w-6 h-6" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                        On-Site Measurement Requested
                      </h3>
                      <p className="text-sm text-[#57534E] dark:text-[#B8BDC7] mt-1">
                        Thank you, {leadName}. {company} logged your{' '}
                        <span className="font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                          {selectedPlan.material.shortName} ({effectiveSqft} sq ft)
                        </span>{' '}
                        ballpark ({formatCurrency(selectedPlan.minTotal)} –{' '}
                        {formatCurrency(selectedPlan.maxTotal)}) with preferred window{' '}
                        <span className="font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                          {preferredWindow}
                        </span>
                        . We will call{' '}
                        <span className="font-semibold text-[#1C1917] dark:text-[#F5F5F4] tabular-nums">
                          {leadPhone}
                        </span>{' '}
                        within one business day.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} noValidate className="space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                      Or Request Your Free On-Site Measurement
                    </h3>
                    <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#B8BDC7] mt-0.5">
                      No obligation—we measure grade slope, ledger height, and utility lines in{' '}
                      {city}.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="min-w-0">
                      <label
                        htmlFor="est-lead-name"
                        className="block text-xs font-semibold text-[#44403C] dark:text-[#B8BDC7] mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="est-lead-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full h-12 px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#D6CEC2] dark:border-[#2B323D] text-sm text-[#1C1917] dark:text-[#F5F5F4] placeholder:text-[#78716C] dark:placeholder:text-[#6B7280] focus:border-[color:var(--brand-accent-ink)] focus:outline-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="est-lead-phone"
                        className="block text-xs font-semibold text-[#44403C] dark:text-[#B8BDC7] mb-1.5"
                      >
                        Phone Number
                      </label>
                      <input
                        id="est-lead-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        placeholder={phone}
                        className="w-full h-12 px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1116] border border-[#D6CEC2] dark:border-[#2B323D] text-sm text-[#1C1917] dark:text-[#F5F5F4] placeholder:text-[#78716C] dark:placeholder:text-[#6B7280] focus:border-[color:var(--brand-accent-ink)] focus:outline-none tabular-nums"
                      />
                    </div>

                    <div className="sm:col-span-2 min-w-0">
                      <label
                        htmlFor="est-window"
                        className="block text-xs font-semibold text-[#44403C] dark:text-[#B8BDC7] mb-1.5"
                      >
                        Preferred Measurement Window
                      </label>
                      <GlideSelect
                        id="est-window"
                        ariaLabel="Preferred Measurement Window"
                        options={MEASUREMENT_WINDOWS}
                        value={preferredWindow}
                        onChange={setPreferredWindow}
                        size="lg"
                        theme={theme}
                        className="w-full"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-[#57534E] dark:text-[#9CA3AF] leading-snug">
                    By submitting, you agree that {company} may call or text you about your deck
                    estimate.
                  </p>

                  {leadError && (
                    <p role="alert" className="text-xs font-semibold text-red-700 dark:text-red-400">
                      {leadError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="btn-brand w-full h-12 rounded-xl text-sm sm:text-base font-bold shadow-sm"
                  >
                    Book Free On-Site Measurement
                  </button>
                </form>
              )}
            </div>
          </Step>
        </Stepper>
      </div>
    </div>
  );
};
