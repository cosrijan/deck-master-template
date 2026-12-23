import React, { useState } from 'react';
import { useBrand, usePageTitle } from '../lib/brandConfig';
import { PhoneIcon, MapPinIcon, ClockIcon, ShieldCheckIcon } from '../components/Icons';

export const ContactPage: React.FC = () => {
  const { company, city, phone, telHref } = useBrand();
  usePageTitle('Contact');

  const [name, setName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [projectType, setProjectType] = useState('Composite Deck (Trex / TimberTech)');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (phoneInput.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number so we can reach you.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8">
          <p
            className="text-xs font-bold uppercase tracking-wider mb-1.5"
            style={{ color: 'var(--brand-accent-ink)' }}
          >
            Free On-Site Measurement
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] tracking-tight leading-[1.2]">
            Contact {company}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#57534E] dark:text-[#B8BDC7] leading-relaxed">
            Call us directly or send your project details below. We respond within one business day
            to schedule a free backyard walkthrough in {city}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Tap-to-Call Card + Service Area + Hours */}
          <div className="lg:col-span-5 space-y-5">
            {/* Prominent Tap-to-Call Card */}
            <div className="bg-white border border-[#E5DFD5] dark:bg-[#161B22] dark:border-[#262C36] rounded-2xl p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                Direct Builder Line
              </p>
              <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] tracking-tight">
                {phone}
              </p>
              <p className="mt-1.5 text-sm text-[#57534E] dark:text-[#B8BDC7]">
                Speak directly with our local project estimator—no call centers.
              </p>
              <a
                href={telHref}
                className="btn-brand mt-4 w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm"
              >
                <PhoneIcon className="w-4 h-4" />
                Tap to Call {phone}
              </a>
            </div>

            {/* Dynamic Service Area & Hours */}
            <div className="bg-white border border-[#E5DFD5] dark:bg-[#161B22] dark:border-[#262C36] rounded-2xl p-6 space-y-5">
              <div className="flex items-start gap-3">
                <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
                  <MapPinIcon className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                    Service Area
                  </h2>
                  <p className="mt-1 text-sm text-[#57534E] dark:text-[#B8BDC7] leading-relaxed">
                    Serving homeowners across <strong>{city}</strong> and all surrounding
                    neighborhoods within a <strong>25-mile radius</strong>.
                  </p>
                </div>
              </div>

              <div className="border-t border-[#EFECE5] dark:border-[#262C36] pt-4 flex items-start gap-3">
                <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
                  <ClockIcon className="w-5 h-5" />
                </span>
                <div className="w-full">
                  <h2 className="text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4]">Hours</h2>
                  <dl className="mt-1 text-sm text-[#57534E] dark:text-[#B8BDC7] space-y-1">
                    <div className="flex justify-between gap-6">
                      <dt>Monday – Friday</dt>
                      <dd className="font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                        7:30 AM – 6:00 PM
                      </dd>
                    </div>
                    <div className="flex justify-between gap-6">
                      <dt>Saturday</dt>
                      <dd className="font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                        8:30 AM – 3:00 PM
                      </dd>
                    </div>
                    <div className="flex justify-between gap-6">
                      <dt>Sunday</dt>
                      <dd className="text-[#57534E] dark:text-[#9CA3AF]">Closed</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="border-t border-[#EFECE5] dark:border-[#262C36] pt-4 flex items-start gap-3">
                <span style={{ color: 'var(--brand-accent-ink)' }} className="mt-0.5 shrink-0">
                  <ShieldCheckIcon className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#1C1917] dark:text-[#F5F5F4]">
                    Licensed &amp; Insured
                  </h2>
                  <p className="mt-1 text-xs text-[#57534E] dark:text-[#B8BDC7]">
                    Full general liability coverage, city building permits, and written workmanship
                    guarantees on every build.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Accessible Inquiry Form */}
          <div className="lg:col-span-7 bg-white border border-[#E5DFD5] dark:bg-[#161B22] dark:border-[#262C36] rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] mb-1">
              Request a Free On-Site Quote
            </h2>
            <p className="text-sm text-[#57534E] dark:text-[#B8BDC7] mb-6">
              Tell us a little about your backyard and we&apos;ll call to confirm a convenient time.
            </p>

            {submitted ? (
              <div
                role="status"
                className="p-5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100"
              >
                <h3 className="text-base font-bold">Inquiry received—thank you, {name}.</h3>
                <p className="mt-1.5 text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed">
                  {company} has your request for a <strong>{projectType}</strong> in {city}. We will
                  call you at <strong>{phoneInput}</strong> within one business day to schedule your
                  measurement.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setPhoneInput('');
                    setNotes('');
                  }}
                  className="mt-4 text-xs font-bold underline text-emerald-900 dark:text-emerald-200"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-bold uppercase tracking-wide text-[#44403C] dark:text-[#D1D5DB] mb-1.5"
                    >
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6CEC2] bg-white text-sm text-[#1C1917] placeholder:text-[#78716C] dark:border-[#2B323D] dark:bg-[#0E1116] dark:text-[#F5F5F4] dark:placeholder:text-[#6B7280]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-bold uppercase tracking-wide text-[#44403C] dark:text-[#D1D5DB] mb-1.5"
                    >
                      Phone *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder={phone}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6CEC2] bg-white text-sm text-[#1C1917] placeholder:text-[#78716C] dark:border-[#2B323D] dark:bg-[#0E1116] dark:text-[#F5F5F4] dark:placeholder:text-[#6B7280]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-project-type"
                    className="block text-xs font-bold uppercase tracking-wide text-[#44403C] dark:text-[#D1D5DB] mb-1.5"
                  >
                    Project Type
                  </label>
                  <select
                    id="contact-project-type"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6CEC2] bg-white text-sm text-[#1C1917] dark:border-[#2B323D] dark:bg-[#0E1116] dark:text-[#F5F5F4]"
                  >
                    <option>Composite Deck (Trex / TimberTech)</option>
                    <option>Pressure-Treated or Cedar Wood Deck</option>
                    <option>Covered Patio &amp; Custom Cedar Pergola</option>
                    <option>Second-Story Deck / Stairs &amp; Railings</option>
                    <option>Deck Resurfacing or Tear-Out &amp; Rebuild</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-notes"
                    className="block text-xs font-bold uppercase tracking-wide text-[#44403C] dark:text-[#D1D5DB] mb-1.5"
                  >
                    Project Notes (Optional)
                  </label>
                  <textarea
                    id="contact-notes"
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Approximate dimensions, ground-level vs. second-story, existing deck removal, or desired timeline..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6CEC2] bg-white text-sm text-[#1C1917] placeholder:text-[#78716C] dark:border-[#2B323D] dark:bg-[#0E1116] dark:text-[#F5F5F4] dark:placeholder:text-[#6B7280]"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm font-semibold text-red-700 dark:text-red-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-brand w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-sm sm:text-base shadow-sm"
                >
                  Request Free On-Site Measurement
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
