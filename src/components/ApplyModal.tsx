import { useState, useEffect, useRef, type FormEvent } from 'react';
import { X, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { SprintTrack } from '../data/studioData';
import { trackEvent } from '../utils/analytics';

interface ApplyModalProps {
  open: boolean;
  initialSprint: SprintTrack | 'Not sure yet';
  onClose: () => void;
}

const TRACK_OPTIONS: Array<SprintTrack | 'Not sure yet'> = [
  'Launch Sprint',
  'Scale Sprint',
  'Custom',
  'Not sure yet',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ApplyModal({ open, initialSprint, onClose }: ApplyModalProps) {
  const [sprint, setSprint] = useState<SprintTrack | 'Not sure yet'>(initialSprint);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [website, setWebsite] = useState('');
  const [goals, setGoals] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSprint(initialSprint);
  }, [initialSprint]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = setTimeout(() => nameInputRef.current?.focus(), 60);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Please enter a valid work email address.';
    }
    if (website.trim() && !/^https?:\/\/.+\..+/.test(website.trim())) {
      next.website = 'Include https:// (e.g. https://company.com).';
    }
    if (goals.trim().length < 10) {
      next.goals = 'Share a sentence or two (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    trackEvent('application_submitted', { sprint });
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setCompany('');
    setWebsite('');
    setGoals('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      onClick={handleResetAndClose}
    >
      <div
        className="relative w-full max-w-[560px] max-h-[90vh] overflow-y-auto rounded-2xl border border-black/[0.08] bg-[#f6f5f0] p-7 sm:p-9 text-[#11100e] shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close application modal"
          className="absolute right-5 top-5 rounded-full p-2 text-[#6b6861] transition-all duration-200 hover:rotate-90 hover:bg-black/5 hover:text-[#11100e] cursor-pointer"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-6 text-center animate-hero-in" role="status">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#fc4d18]/12 text-[#fc4d18]">
              <CheckCircle2 aria-hidden="true" className="h-6 w-6" />
            </div>
            <p className="mt-5 font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#fc4d18]">
              APPLICATION RECEIVED
            </p>
            <h3
              id="apply-modal-title"
              className="mt-2 font-display text-[28px] font-bold tracking-[-0.02em]"
            >
              We&apos;ll be in touch soon.
            </h3>
            <p className="mt-3 text-[14px] leading-[1.6] text-[#5c5953] max-w-[400px] mx-auto">
              Thanks, <span className="font-medium text-[#11100e]">{name.trim()}</span>.
              We&apos;ve logged your interest for{' '}
              <span className="font-medium text-[#11100e]">{sprint}</span> and review
              every application within two business days.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-7 inline-flex items-center justify-center rounded-full bg-[#11100e] px-6 py-3 text-[13px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2a2824] cursor-pointer"
            >
              Back to studio
            </button>
          </div>
        ) : (
          <>
            <p className="eyebrow text-[#7c776e]">STEP 01 — APPLY</p>
            <h3
              id="apply-modal-title"
              className="mt-3 font-display text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] leading-[1.1]"
            >
              Tell us what you&apos;re building.
            </h3>
            <p className="mt-2 text-[13.5px] leading-[1.55] text-[#6b6861]">
              Takes about five minutes. Applications are reviewed within two business days.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label className="block font-mono text-[10.5px] tracking-[0.12em] uppercase text-[#7c776e] mb-2">
                  Starting point
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {TRACK_OPTIONS.map((option) => {
                    const selected = sprint === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSprint(option)}
                        className={`rounded-lg border px-3.5 py-2.5 text-left text-[13px] font-medium transition-all duration-150 cursor-pointer ${
                          selected
                            ? 'border-[#11100e] bg-[#11100e] text-white shadow-sm'
                            : 'border-black/[0.1] bg-white/75 text-[#3f3d38] hover:border-black/[0.25] hover:bg-white'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="apply-name"
                    className="block text-[12px] font-medium text-[#3f3d38] mb-1.5"
                  >
                    Your name *
                  </label>
                  <input
                    ref={nameInputRef}
                    id="apply-name"
                    type="text"
                    required
                    aria-invalid={Boolean(errors.name)}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                    }}
                    placeholder="Alex Rivera"
                    className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-[13.5px] text-[#11100e] placeholder:text-[#a6a198] transition-colors focus:outline-none ${
                      errors.name
                        ? 'border-[#dc2626] focus:border-[#dc2626]'
                        : 'border-black/[0.12] focus:border-[#fc4d18]'
                    }`}
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#dc2626]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="apply-email"
                    className="block text-[12px] font-medium text-[#3f3d38] mb-1.5"
                  >
                    Work email *
                  </label>
                  <input
                    id="apply-email"
                    type="email"
                    required
                    aria-invalid={Boolean(errors.email)}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                    }}
                    placeholder="alex@company.com"
                    className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-[13.5px] text-[#11100e] placeholder:text-[#a6a198] transition-colors focus:outline-none ${
                      errors.email
                        ? 'border-[#dc2626] focus:border-[#dc2626]'
                        : 'border-black/[0.12] focus:border-[#fc4d18]'
                    }`}
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#dc2626]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="apply-company"
                    className="block text-[12px] font-medium text-[#3f3d38] mb-1.5"
                  >
                    Company
                  </label>
                  <input
                    id="apply-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme Corp"
                    className="w-full rounded-lg border border-black/[0.12] bg-white px-3.5 py-2.5 text-[13.5px] text-[#11100e] placeholder:text-[#a6a198] transition-colors focus:border-[#fc4d18] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="apply-website"
                    className="block text-[12px] font-medium text-[#3f3d38] mb-1.5"
                  >
                    Website or product URL
                  </label>
                  <input
                    id="apply-website"
                    type="url"
                    aria-invalid={Boolean(errors.website)}
                    value={website}
                    onChange={(e) => {
                      setWebsite(e.target.value);
                      if (errors.website) setErrors((p) => ({ ...p, website: '' }));
                    }}
                    placeholder="https://company.com"
                    className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-[13.5px] text-[#11100e] placeholder:text-[#a6a198] transition-colors focus:outline-none ${
                      errors.website
                        ? 'border-[#dc2626] focus:border-[#dc2626]'
                        : 'border-black/[0.12] focus:border-[#fc4d18]'
                    }`}
                  />
                  {errors.website && (
                    <p role="alert" className="mt-1 text-[11.5px] text-[#dc2626]">
                      {errors.website}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="apply-goals"
                  className="block text-[12px] font-medium text-[#3f3d38] mb-1.5"
                >
                  What do you want to achieve in the next sprint? *
                </label>
                <textarea
                  id="apply-goals"
                  required
                  rows={3}
                  aria-invalid={Boolean(errors.goals)}
                  value={goals}
                  onChange={(e) => {
                    setGoals(e.target.value);
                    if (errors.goals) setErrors((p) => ({ ...p, goals: '' }));
                  }}
                  placeholder="Share context on your product, current bottlenecks, or launch timeline..."
                  className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-[13.5px] text-[#11100e] placeholder:text-[#a6a198] transition-colors focus:outline-none resize-none ${
                    errors.goals
                      ? 'border-[#dc2626] focus:border-[#dc2626]'
                      : 'border-black/[0.12] focus:border-[#fc4d18]'
                  }`}
                />
                {errors.goals && (
                  <p role="alert" className="mt-1 text-[11.5px] text-[#dc2626]">
                    {errors.goals}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#fc4d18] px-6 py-3.5 text-[13.5px] font-semibold text-white shadow-[0_6px_20px_-6px_rgba(252,77,24,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e54110] active:translate-y-0 active:scale-[0.99] cursor-pointer"
              >
                <span>Submit application</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
