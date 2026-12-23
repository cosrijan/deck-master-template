import React, { useState } from 'react';
import { useBrand } from '../lib/brandConfig';
import { CheckIcon, PhoneIcon, ArrowRightIcon, ChevronLeftIcon } from './Icons';

interface MaterialOption {
  id: string;
  label: string;
  sublabel: string;
  minPerSqFt: number;
  maxPerSqFt: number;
}

const MATERIAL_OPTIONS: MaterialOption[] = [
  {
    id: 'pressure-treated',
    label: 'Pressure-Treated Wood',
    sublabel: '$28–$42 / sq ft',
    minPerSqFt: 28,
    maxPerSqFt: 42,
  },
  {
    id: 'western-red-cedar',
    label: 'Western Red Cedar',
    sublabel: '$35–$55 / sq ft',
    minPerSqFt: 35,
    maxPerSqFt: 55,
  },
  {
    id: 'composite',
    label: 'Composite — Trex / TimberTech',
    sublabel: '$45–$65 / sq ft',
    minPerSqFt: 45,
    maxPerSqFt: 65,
  },
  {
    id: 'covered-patio-pergola',
    label: 'Covered Patio & Pergola',
    sublabel: '$30–$60 / sq ft',
    minPerSqFt: 30,
    maxPerSqFt: 60,
  },
];

const SIZE_PRESETS = [
  { label: '12×12 Small', sqft: 150, dims: '150 sq ft' },
  { label: '16×20 Standard', sqft: 320, dims: '320 sq ft' },
  { label: '20×25 Entertainer', sqft: 500, dims: '500 sq ft' },
] as const;

const STEPS = [
  { num: 1, label: 'Material' },
  { num: 2, label: 'Size' },
  { num: 3, label: 'Elevation' },
  { num: 4, label: 'Estimate' },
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
  const { company, city, phone, telHref } = useBrand();

  const [step, setStep] = useState<number>(1);
  const [materialId, setMaterialId] = useState<string>('composite');
  const [sqft, setSqft] = useState<number>(300);
  const [elevation, setElevation] = useState<'ground' | 'elevated'>('ground');
  const [addPergola, setAddPergola] = useState<boolean>(false);
  const [addTearOut, setAddTearOut] = useState<boolean>(false);

  // Callback form state on Step 4
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadError, setLeadError] = useState('');
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  const selectedMaterial =
    MATERIAL_OPTIONS.find((m) => m.id === materialId) ?? MATERIAL_OPTIONS[2];

  // Calculate ballpark range rounded to nearest $100
  let low = sqft * selectedMaterial.minPerSqFt;
  let high = sqft * selectedMaterial.maxPerSqFt;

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

  const roundedLow = roundToHundred(low);
  const roundedHigh = roundToHundred(high);

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || leadPhone.replace(/\D/g, '').length < 7) {
      setLeadError('Please enter your name and a valid phone number.');
      return;
    }
    setLeadError('');
    setLeadSubmitted(true);
  };

  return (
    <div
      className={`bg-white dark:bg-[#161B22] border border-[#E5DFD5] dark:border-[#262C36] rounded-2xl shadow-sm overflow-hidden ${
        compact ? '' : 'max-w-3xl mx-auto'
      }`}
    >
      {/* Header */}
      <div className="px-5 sm:px-7 py-5 border-b border-[#E5DFD5] dark:border-[#262C36] bg-[#FAF8F5] dark:bg-[#12161D]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--brand-accent-ink)' }}
            >
              4-Step Instant Cost Estimator
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] tracking-tight mt-0.5 leading-[1.25]">
              Estimate for {company}
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#57534E] dark:text-[#9CA3AF]">
            Local {city} installed ranges
          </span>
        </div>

        {/* Step Indicator Pills */}
        <ol className="mt-4 grid grid-cols-4 gap-1.5 sm:gap-2" aria-label="Estimator steps">
          {STEPS.map((s) => {
            const isCurrent = step === s.num;
            const isComplete = step > s.num;
            return (
              <li key={s.num}>
                <button
                  type="button"
                  onClick={() => setStep(s.num)}
                  className={`w-full flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-bold border transition-colors ${
                    isCurrent
                      ? 'border-transparent shadow-sm'
                      : isComplete
                        ? 'bg-white border-[#D4CBC0] text-[#1C1917] dark:bg-[#161B22] dark:border-[#2B323D] dark:text-[#F5F5F4]'
                        : 'bg-[#F0ECE4] border-transparent text-[#57534E] hover:text-[#1C1917] dark:bg-[#1B212B] dark:text-[#9CA3AF] dark:hover:text-[#F5F5F4]'
                  }`}
                  style={
                    isCurrent
                      ? {
                          backgroundColor: 'var(--brand-primary)',
                          color: 'var(--brand-primary-fg)',
                        }
                      : undefined
                  }
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-extrabold bg-black/10 dark:bg-white/15">
                    {isComplete ? <CheckIcon className="w-3 h-3" /> : s.num}
                  </span>
                  <span className="truncate">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Step Content */}
      <div className="p-5 sm:p-7">
        {/* STEP 1: Material / Structure */}
        {step === 1 && (
          <div>
            <h3 className="text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4] mb-1">
              1. Choose your material or structure
            </h3>
            <p className="text-sm text-[#57534E] dark:text-[#B8BDC7] mb-4">
              Includes code-compliant concrete footings, framing lumber, hardware, and labor.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MATERIAL_OPTIONS.map((option) => {
                const selected = option.id === materialId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setMaterialId(option.id)}
                    className={`text-left p-4 rounded-xl border-2 transition-all ${
                      selected
                        ? 'shadow-sm'
                        : 'border-[#E5DFD5] bg-white hover:border-[#C9BFB1] dark:border-[#262C36] dark:bg-[#12161D] dark:hover:border-[#3A4352]'
                    }`}
                    style={
                      selected
                        ? {
                            borderColor: 'var(--brand-accent-ink)',
                            backgroundColor: 'var(--brand-badge-bg)',
                          }
                        : undefined
                    }
                    aria-pressed={selected}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-sm sm:text-base text-[#1C1917] dark:text-[#F5F5F4]">
                        {option.label}
                      </span>
                      {selected && (
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'var(--brand-primary)',
                            color: 'var(--brand-primary-fg)',
                          }}
                        >
                          <CheckIcon className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#57534E] dark:text-[#B8BDC7]">
                      {option.sublabel}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: Approximate Size */}
        {step === 2 && (
          <div>
            <h3 className="text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4] mb-1">
              2. Select approximate square footage
            </h3>
            <p className="text-sm text-[#57534E] dark:text-[#B8BDC7] mb-5">
              Drag the slider or tap a common backyard layout below.
            </p>

            <div className="bg-[#FAF8F5] border border-[#E5DFD5] dark:bg-[#12161D] dark:border-[#262C36] rounded-xl p-5 mb-4">
              <div className="flex items-baseline justify-between mb-3">
                <label
                  htmlFor="deck-sqft-slider"
                  className="text-sm font-semibold text-[#44403C] dark:text-[#D1D5DB]"
                >
                  Estimated Area
                </label>
                <span
                  className="text-2xl sm:text-3xl font-extrabold tabular-nums"
                  style={{ color: 'var(--brand-accent-ink)' }}
                >
                  {sqft} sq ft
                </span>
              </div>
              <input
                id="deck-sqft-slider"
                type="range"
                min={150}
                max={800}
                step={10}
                value={sqft}
                onChange={(e) => setSqft(Number(e.target.value))}
                className="brand-range"
              />
              <div className="flex justify-between text-xs font-medium text-[#57534E] dark:text-[#9CA3AF] mt-2">
                <span>150 sq ft</span>
                <span>475 sq ft</span>
                <span>800 sq ft</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {SIZE_PRESETS.map((preset) => {
                const isSelected = sqft === preset.sqft;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setSqft(preset.sqft)}
                    className={`p-3 rounded-xl border text-center transition-colors ${
                      isSelected
                        ? 'font-bold text-[#1C1917] dark:text-[#F5F5F4]'
                        : 'border-[#E5DFD5] bg-white hover:border-[#C9BFB1] text-[#292524] dark:border-[#262C36] dark:bg-[#12161D] dark:hover:border-[#3A4352] dark:text-[#E5E7EB]'
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: 'var(--brand-accent-ink)',
                            backgroundColor: 'var(--brand-badge-bg)',
                          }
                        : undefined
                    }
                  >
                    <div className="text-xs sm:text-sm font-bold">{preset.label}</div>
                    <div className="text-[11px] text-[#57534E] dark:text-[#B8BDC7] mt-0.5">
                      {preset.dims}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Elevation & Add-Ons */}
        {step === 3 && (
          <div>
            <h3 className="text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4] mb-1">
              3. Elevation &amp; project add-ons
            </h3>
            <p className="text-sm text-[#57534E] dark:text-[#B8BDC7] mb-4">
              Second-story builds include structural posts, beams, stairs, and code railings.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <button
                type="button"
                onClick={() => setElevation('ground')}
                className={`text-left p-4 rounded-xl border-2 transition-colors ${
                  elevation === 'ground'
                    ? ''
                    : 'border-[#E5DFD5] bg-white hover:border-[#C9BFB1] dark:border-[#262C36] dark:bg-[#12161D] dark:hover:border-[#3A4352]'
                }`}
                style={
                  elevation === 'ground'
                    ? {
                        borderColor: 'var(--brand-accent-ink)',
                        backgroundColor: 'var(--brand-badge-bg)',
                      }
                    : undefined
                }
                aria-pressed={elevation === 'ground'}
              >
                <div className="font-bold text-sm sm:text-base text-[#1C1917] dark:text-[#F5F5F4]">
                  Ground-Level
                </div>
                <p className="text-xs text-[#57534E] dark:text-[#B8BDC7] mt-1">
                  Under 30&quot; above grade · standard steps, no full perimeter railing required
                </p>
              </button>

              <button
                type="button"
                onClick={() => setElevation('elevated')}
                className={`text-left p-4 rounded-xl border-2 transition-colors ${
                  elevation === 'elevated'
                    ? ''
                    : 'border-[#E5DFD5] bg-white hover:border-[#C9BFB1] dark:border-[#262C36] dark:bg-[#12161D] dark:hover:border-[#3A4352]'
                }`}
                style={
                  elevation === 'elevated'
                    ? {
                        borderColor: 'var(--brand-accent-ink)',
                        backgroundColor: 'var(--brand-badge-bg)',
                      }
                    : undefined
                }
                aria-pressed={elevation === 'elevated'}
              >
                <div className="font-bold text-sm sm:text-base text-[#1C1917] dark:text-[#F5F5F4]">
                  Elevated 2nd-Story
                </div>
                <p className="text-xs text-[#57534E] dark:text-[#B8BDC7] mt-1">
                  +$3,500–$6,000 structural framing, stairs &amp; code railing allowance
                </p>
              </button>
            </div>

            <div className="space-y-2.5">
              <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-[#E5DFD5] bg-[#FAF8F5] hover:border-[#C9BFB1] dark:border-[#262C36] dark:bg-[#12161D] dark:hover:border-[#3A4352] cursor-pointer">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={addPergola}
                    onChange={(e) => setAddPergola(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded"
                    style={{ accentColor: 'var(--brand-primary)' }}
                  />
                  <div>
                    <div className="text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                      Custom Cedar Pergola
                    </div>
                    <div className="text-xs text-[#57534E] dark:text-[#B8BDC7]">
                      Heavy-timber Western Red Cedar shade structure
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#44403C] dark:text-[#D1D5DB] whitespace-nowrap">
                  +$4,000–$7,500
                </span>
              </label>

              <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-[#E5DFD5] bg-[#FAF8F5] hover:border-[#C9BFB1] dark:border-[#262C36] dark:bg-[#12161D] dark:hover:border-[#3A4352] cursor-pointer">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={addTearOut}
                    onChange={(e) => setAddTearOut(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded"
                    style={{ accentColor: 'var(--brand-primary)' }}
                  />
                  <div>
                    <div className="text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                      Old Deck Tear-Out &amp; Disposal
                    </div>
                    <div className="text-xs text-[#57534E] dark:text-[#B8BDC7]">
                      Full demolition, nail sweep, and haul-away
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#44403C] dark:text-[#D1D5DB] whitespace-nowrap">
                  +$900–$1,800
                </span>
              </label>
            </div>
          </div>
        )}

        {/* STEP 4: Instant Ballpark Range */}
        {step === 4 && (
          <div>
            <div className="rounded-xl border border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#262C36] dark:bg-[#12161D] p-5 text-center mb-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                Estimated Ballpark Investment · {company}
              </p>
              <p
                className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums"
                style={{ color: 'var(--brand-accent-ink)' }}
              >
                {formatCurrency(roundedLow)} – {formatCurrency(roundedHigh)}
              </p>
              <p className="mt-2 text-xs text-[#57534E] dark:text-[#B8BDC7]">
                Rounded to the nearest $100. Exact written quote provided after free on-site
                measurement.
              </p>
            </div>

            {/* Selection Summary */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-white border border-[#E5DFD5] dark:bg-[#12161D] dark:border-[#262C36] rounded-xl p-4 mb-5">
              <div>
                <dt className="text-[#57534E] dark:text-[#9CA3AF] font-medium">Material</dt>
                <dd className="font-bold text-[#1C1917] dark:text-[#F5F5F4] mt-0.5">
                  {selectedMaterial.label}
                </dd>
              </div>
              <div>
                <dt className="text-[#57534E] dark:text-[#9CA3AF] font-medium">Size</dt>
                <dd className="font-bold text-[#1C1917] dark:text-[#F5F5F4] mt-0.5">
                  {sqft} sq ft
                </dd>
              </div>
              <div>
                <dt className="text-[#57534E] dark:text-[#9CA3AF] font-medium">Elevation</dt>
                <dd className="font-bold text-[#1C1917] dark:text-[#F5F5F4] mt-0.5">
                  {elevation === 'elevated' ? 'Elevated 2nd-Story' : 'Ground-Level'}
                </dd>
              </div>
              <div>
                <dt className="text-[#57534E] dark:text-[#9CA3AF] font-medium">Add-Ons</dt>
                <dd className="font-bold text-[#1C1917] dark:text-[#F5F5F4] mt-0.5">
                  {[addPergola && 'Cedar Pergola', addTearOut && 'Tear-Out']
                    .filter(Boolean)
                    .join(', ') || 'None'}
                </dd>
              </div>
            </dl>

            {/* Primary Clickable Call CTA */}
            <a
              href={telHref}
              className="btn-brand w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm mb-5"
            >
              <PhoneIcon className="w-4 h-4" />
              Call {phone} to Lock In Your On-Site Quote
            </a>

            {/* Request Exact On-Site Measurement Form */}
            <div className="border-t border-[#E5DFD5] dark:border-[#262C36] pt-5">
              <h3 className="text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4] mb-3">
                Or request your free on-site measurement in {city}
              </h3>

              {leadSubmitted ? (
                <div
                  role="status"
                  className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100 text-sm"
                >
                  <p className="font-bold">Measurement request received.</p>
                  <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-200">
                    Thank you, {leadName}. {company} will call {leadPhone} within one business day
                    to schedule your on-site walkthrough for your {sqft} sq ft{' '}
                    {selectedMaterial.label.toLowerCase()} project.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} noValidate className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="est-name"
                        className="block text-xs font-semibold text-[#44403C] dark:text-[#D1D5DB] mb-1"
                      >
                        Your Name
                      </label>
                      <input
                        id="est-name"
                        type="text"
                        required
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="Jane Miller"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6CEC2] bg-white text-sm text-[#1C1917] placeholder:text-[#78716C] dark:border-[#2B323D] dark:bg-[#0E1116] dark:text-[#F5F5F4] dark:placeholder:text-[#6B7280]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="est-phone"
                        className="block text-xs font-semibold text-[#44403C] dark:text-[#D1D5DB] mb-1"
                      >
                        Phone Number
                      </label>
                      <input
                        id="est-phone"
                        type="tel"
                        required
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        placeholder={phone}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6CEC2] bg-white text-sm text-[#1C1917] placeholder:text-[#78716C] dark:border-[#2B323D] dark:bg-[#0E1116] dark:text-[#F5F5F4] dark:placeholder:text-[#6B7280]"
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
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-sm border border-[#1C1917] bg-[#1C1917] text-white hover:bg-[#292524] dark:border-[#3A4352] dark:bg-[#232A35] dark:text-[#F5F5F4] dark:hover:bg-[#2D3644] transition-colors"
                  >
                    Request Exact On-Site Measurement
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Step Navigation Controls */}
        <div className="mt-6 pt-4 border-t border-[#EFECE5] dark:border-[#262C36] flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold text-[#44403C] hover:bg-[#F0ECE4] dark:text-[#D1D5DB] dark:hover:bg-[#1F2630] transition-colors"
            >
              <ChevronLeftIcon className="w-4 h-4" />
              Back
            </button>
          ) : (
            <span className="text-xs text-[#57534E] dark:text-[#9CA3AF]">Step 1 of 4</span>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="btn-brand inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm"
            >
              {step === 3 ? 'See Instant Range' : 'Next Step'}
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setLeadSubmitted(false);
              }}
              className="text-xs font-bold text-[#57534E] hover:text-[#1C1917] dark:text-[#9CA3AF] dark:hover:text-[#F5F5F4] underline"
            >
              Adjust Selections
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
