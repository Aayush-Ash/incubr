import { useState, useEffect, useRef, type FormEvent } from 'react';
import { X, ArrowLeft, ArrowRight, Check, CheckCircle2 } from 'lucide-react';
import type { SprintTrack } from '../data/studioData';
import { trackEvent } from '../utils/analytics';

interface ApplyModalProps {
  open: boolean;
  initialSprint: SprintTrack | 'Not sure yet';
  onClose: () => void;
}

interface OnboardingDraft {
  step: number;
  name: string;
  role: string;
  whatsapp: string;
  email: string;
  brandName: string;
  websiteOrSocial: string;
  sprint: SprintTrack | 'Not sure yet';
  stage: string;
  capabilities: string[];
  primaryGoal: string;
  goalsNotes: string;
  timeline: string;
  budget: string;
}

const DRAFT_STORAGE_KEY = 'incubr_onboarding_draft_v1';
const TOTAL_STEPS = 6;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TRACK_OPTIONS: Array<{
  title: SprintTrack | 'Not sure yet';
  note: string;
}> = [
  { title: 'Launch Sprint', note: 'Design + build a flagship site or product in weeks' },
  { title: 'Scale Sprint', note: 'Traffic, conversion rate & CRM automation for live brands' },
  { title: 'Custom', note: 'Combine design, build, growth & enablement your way' },
  { title: 'Not sure yet', note: 'Help me choose the highest-leverage starting point' },
];

const STAGE_OPTIONS = [
  'Just an idea',
  'Pre-launch',
  'Live & generating revenue',
  'Rebrand / replatform',
];

const CAPABILITY_OPTIONS = [
  'Brand Identity & Direction',
  'UX / UI Design',
  'Custom Website / Web App',
  'Shopify Storefront',
  'Performance Marketing & PR',
  'Analytics & CRM Automation',
];

const GOAL_OPTIONS = [
  'Launch flagship presence',
  'Generate qualified leads',
  'Increase store conversion',
  'Automate intake & CRM',
];

const TIMELINE_OPTIONS = [
  'Immediately',
  'Within 2–4 weeks',
  'Next 1–2 months',
  'Just exploring',
];

const BUDGET_OPTIONS = [
  'Under $5k',
  '$5k – $12k',
  '$12k – $25k',
  '$25k+ / Custom',
  'Prefer to discuss',
];

const STEP_META: Record<
  number,
  { title: string; subtitle: string; footerNote: string; optional?: boolean }
> = {
  1: {
    title: 'First, a little about you',
    subtitle: "So we know who we're talking to and how to reach you.",
    footerNote: 'Nice to meet you',
  },
  2: {
    title: 'Where are you starting from?',
    subtitle: "Pick what fits closest today — we'll sharpen scope together on our call.",
    footerNote: 'Takes 15 seconds',
  },
  3: {
    title: 'What are we building together?',
    subtitle: "Select everything that sounds relevant. Unsure? Skip straight ahead.",
    footerNote: 'Pick all that apply',
    optional: true,
  },
  4: {
    title: 'What does a win look like?',
    subtitle: 'Share the primary outcome you want your next sprint to unlock.',
    footerNote: 'Almost there',
    optional: true,
  },
  5: {
    title: 'Timeline & sprint comfort',
    subtitle: 'Helps us match you with the right team and sprint cadence.',
    footerNote: 'One last check next',
    optional: true,
  },
  6: {
    title: 'Ready when you are',
    subtitle: 'Quick snapshot of your answers before we send this to the studio.',
    footerNote: 'Reviewed within 2 business days',
  },
};

function createEmptyDraft(sprint: SprintTrack | 'Not sure yet'): OnboardingDraft {
  return {
    step: 1,
    name: '',
    role: '',
    whatsapp: '',
    email: '',
    brandName: '',
    websiteOrSocial: '',
    sprint,
    stage: '',
    capabilities: [],
    primaryGoal: '',
    goalsNotes: '',
    timeline: '',
    budget: '',
  };
}

function loadSavedDraft(fallbackSprint: SprintTrack | 'Not sure yet'): OnboardingDraft {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return createEmptyDraft(fallbackSprint);
    const parsed = JSON.parse(raw) as Partial<OnboardingDraft>;
    return {
      ...createEmptyDraft(fallbackSprint),
      ...parsed,
      step:
        typeof parsed.step === 'number' && parsed.step >= 1 && parsed.step <= TOTAL_STEPS
          ? parsed.step
          : 1,
    };
  } catch {
    return createEmptyDraft(fallbackSprint);
  }
}

const inputBase =
  'w-full rounded-lg border bg-[#1d1c19] px-3.5 py-2.5 text-[13.5px] text-[#f6f5f0] placeholder:text-[#6f6a61] transition-colors focus:outline-none';

export function ApplyModal({ open, initialSprint, onClose }: ApplyModalProps) {
  const [draft, setDraft] = useState<OnboardingDraft>(() =>
    loadSavedDraft(initialSprint)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft((prev) => ({ ...prev, sprint: initialSprint }));
  }, [initialSprint]);

  useEffect(() => {
    if (!open || submitted) return;
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Storage unavailable
    }
  }, [draft, open, submitted]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = setTimeout(() => {
      if (draft.step === 1) nameInputRef.current?.focus();
    }, 60);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose, draft.step]);

  if (!open) return null;

  const updateField = <K extends keyof OnboardingDraft>(
    key: K,
    value: OnboardingDraft[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (errors[key as string]) {
      setErrors((prev) => ({ ...prev, [key as string]: '' }));
    }
  };

  const toggleCapability = (cap: string) => {
    setDraft((prev) => ({
      ...prev,
      capabilities: prev.capabilities.includes(cap)
        ? prev.capabilities.filter((item) => item !== cap)
        : [...prev.capabilities, cap],
    }));
  };

  const validateCurrentStep = (): boolean => {
    if (draft.step === 1) {
      const next: Record<string, string> = {};
      if (draft.name.trim().length < 2) {
        next.name = 'Please enter your name.';
      }
      if (!draft.whatsapp.trim() && !draft.email.trim()) {
        next.whatsapp = 'Share either a WhatsApp number or email so we can reach you.';
      } else if (draft.email.trim() && !EMAIL_RE.test(draft.email.trim())) {
        next.email = 'Enter a valid email address.';
      }
      setErrors(next);
      return Object.keys(next).length === 0;
    }
    return true;
  };

  const goToStep = (nextStep: number) => {
    setErrors({});
    setDraft((prev) => ({ ...prev, step: nextStep }));
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    if (draft.step < TOTAL_STEPS) {
      goToStep(draft.step + 1);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (draft.step < TOTAL_STEPS) {
      handleNext();
      return;
    }
    trackEvent('application_submitted', { sprint: draft.sprint });
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setDraft(createEmptyDraft(initialSprint));
    setErrors({});
    onClose();
  };

  const meta = STEP_META[draft.step];
  const progressPercent = Math.round((draft.step / TOTAL_STEPS) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5 animate-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      onClick={onClose}
    >
      <div
        ref={scrollBodyRef}
        className="relative w-full max-w-[640px] max-h-[92vh] overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#0e0e0c] p-5 sm:p-8 text-[#f6f5f0] shadow-[0_32px_90px_-15px_rgba(0,0,0,0.85)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={submitted ? handleResetAndClose : onClose}
          aria-label="Close application modal"
          className="absolute right-4 top-4 sm:right-6 sm:top-6 rounded-full p-2 text-[#8a867e] transition-all duration-200 hover:rotate-90 hover:bg-white/[0.08] hover:text-white cursor-pointer"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-10 text-center animate-hero-in" role="status">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#fc4d18]/15 text-[#fc4d18]">
              <CheckCircle2 aria-hidden="true" className="h-6 w-6" />
            </div>
            <p className="mt-5 font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#fc4d18]">
              BRIEF RECEIVED
            </p>
            <h3
              id="apply-modal-title"
              className="mt-2 font-display text-[30px] font-bold tracking-[-0.02em] text-[#f6f5f0]"
            >
              We&apos;ll be in touch soon.
            </h3>
            <p className="mt-3 text-[14px] leading-[1.6] text-[#a5a096] max-w-[420px] mx-auto">
              Thanks, <span className="font-medium text-white">{draft.name.trim() || 'there'}</span>.
              We&apos;ve logged{' '}
              <span className="font-medium text-white">
                {draft.brandName.trim() || 'your brand'}
              </span>{' '}
              under <span className="font-medium text-white">{draft.sprint}</span> and will
              reach out within two business days.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-7 inline-flex items-center justify-center rounded-full bg-[#fc4d18] px-6 py-3 text-[13.5px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e54110] cursor-pointer"
            >
              Back to studio
            </button>
          </div>
        ) : (
          <>
            {/* Top editorial header matching reference */}
            <div className="pr-8">
              <h3
                id="apply-modal-title"
                className="font-display text-[30px] sm:text-[38px] font-extrabold tracking-[-0.03em] leading-[1.06] text-[#f6f5f0]"
              >
                Let&apos;s build your{' '}
                <span className="text-[#fc4d18]">brand</span> together
              </h3>
              <p className="mt-3 text-[13.5px] sm:text-[14px] leading-[1.58] text-[#a5a096] max-w-[520px]">
                A few quick questions so we understand your business before our
                first call. No right or wrong answers, and you can skip anything
                you&apos;re unsure about.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[#c4bfb5]">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#fc4d18]" />
                  About 5 minutes
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#fc4d18]" />
                  6 short steps
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#fc4d18]" />
                  Progress saves as you go
                </span>
              </div>
            </div>

            {/* Inner dark card with top orange progress bar */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-6 overflow-hidden rounded-xl border border-white/[0.1] bg-[#161513]"
            >
              {/* Progress bar */}
              <div className="h-[3px] w-full bg-white/[0.08]">
                <div
                  className="h-full bg-[#fc4d18] transition-all duration-300 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="p-5 sm:p-7">
                <p className="text-[12px] font-semibold text-[#fc4d18]">
                  Step {draft.step} of {TOTAL_STEPS}
                </p>
                <h4 className="mt-1.5 font-display text-[22px] sm:text-[25px] font-bold tracking-[-0.02em] text-[#f6f5f0]">
                  {meta.title}
                </h4>
                <p className="mt-1 text-[13px] leading-[1.5] text-[#9e9a92]">
                  {meta.subtitle}
                </p>

                {/* Step 1: About You */}
                {draft.step === 1 && (
                  <div className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="apply-name"
                          className="block text-[12px] font-semibold text-[#e6e1d8] mb-1.5"
                        >
                          Your name
                        </label>
                        <input
                          ref={nameInputRef}
                          id="apply-name"
                          type="text"
                          value={draft.name}
                          onChange={(e) => updateField('name', e.target.value)}
                          placeholder="Full name"
                          aria-invalid={Boolean(errors.name)}
                          className={`${inputBase} ${
                            errors.name
                              ? 'border-[#ef4444] focus:border-[#ef4444]'
                              : 'border-white/[0.12] focus:border-[#fc4d18]'
                          }`}
                        />
                        {errors.name && (
                          <p role="alert" className="mt-1 text-[11px] text-[#f87171]">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="apply-role"
                          className="block text-[12px] font-semibold text-[#e6e1d8] mb-1.5"
                        >
                          Your role{' '}
                          <span className="font-normal text-[#7c776e]">(optional)</span>
                        </label>
                        <input
                          id="apply-role"
                          type="text"
                          value={draft.role}
                          onChange={(e) => updateField('role', e.target.value)}
                          placeholder="Founder, marketing head..."
                          className={`${inputBase} border-white/[0.12] focus:border-[#fc4d18]`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="apply-whatsapp"
                          className="block text-[12px] font-semibold text-[#e6e1d8] mb-1.5"
                        >
                          WhatsApp number
                        </label>
                        <input
                          id="apply-whatsapp"
                          type="tel"
                          value={draft.whatsapp}
                          onChange={(e) => updateField('whatsapp', e.target.value)}
                          placeholder="+91"
                          aria-invalid={Boolean(errors.whatsapp)}
                          className={`${inputBase} ${
                            errors.whatsapp
                              ? 'border-[#ef4444] focus:border-[#ef4444]'
                              : 'border-white/[0.12] focus:border-[#fc4d18]'
                          }`}
                        />
                        {errors.whatsapp && (
                          <p role="alert" className="mt-1 text-[11px] text-[#f87171]">
                            {errors.whatsapp}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="apply-email"
                          className="block text-[12px] font-semibold text-[#e6e1d8] mb-1.5"
                        >
                          Email{' '}
                          <span className="font-normal text-[#7c776e]">(optional)</span>
                        </label>
                        <input
                          id="apply-email"
                          type="email"
                          value={draft.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          placeholder="you@brand.com"
                          aria-invalid={Boolean(errors.email)}
                          className={`${inputBase} ${
                            errors.email
                              ? 'border-[#ef4444] focus:border-[#ef4444]'
                              : 'border-white/[0.12] focus:border-[#fc4d18]'
                          }`}
                        />
                        {errors.email && (
                          <p role="alert" className="mt-1 text-[11px] text-[#f87171]">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="apply-brand"
                        className="block text-[12px] font-semibold text-[#e6e1d8] mb-1.5"
                      >
                        What is the name of your brand?
                      </label>
                      <input
                        id="apply-brand"
                        type="text"
                        value={draft.brandName}
                        onChange={(e) => updateField('brandName', e.target.value)}
                        placeholder="Or a working name if it's not final"
                        className={`${inputBase} border-white/[0.12] focus:border-[#fc4d18]`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="apply-website"
                        className="block text-[12px] font-semibold text-[#e6e1d8] mb-1.5"
                      >
                        Website or Instagram{' '}
                        <span className="font-normal text-[#7c776e]">(if you have one)</span>
                      </label>
                      <input
                        id="apply-website"
                        type="text"
                        value={draft.websiteOrSocial}
                        onChange={(e) => updateField('websiteOrSocial', e.target.value)}
                        placeholder="www... or @handle"
                        className={`${inputBase} border-white/[0.12] focus:border-[#fc4d18]`}
                      />
                    </div>
                  </div>
                )}

                {/* Step 2: Starting Point & Stage */}
                {draft.step === 2 && (
                  <div className="mt-6 space-y-5">
                    <div>
                      <p className="text-[12px] font-semibold text-[#e6e1d8] mb-2.5">
                        Recommended sprint track
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {TRACK_OPTIONS.map((opt) => {
                          const active = draft.sprint === opt.title;
                          return (
                            <button
                              key={opt.title}
                              type="button"
                              aria-pressed={active}
                              onClick={() => updateField('sprint', opt.title)}
                              className={`rounded-lg border p-3.5 text-left transition-all cursor-pointer ${
                                active
                                  ? 'border-[#fc4d18] bg-[#fc4d18]/12 text-white'
                                  : 'border-white/[0.1] bg-[#1d1c19] text-[#c4bfb5] hover:border-white/[0.24]'
                              }`}
                            >
                              <p className="text-[13.5px] font-semibold text-white">
                                {opt.title}
                              </p>
                              <p className="mt-1 text-[11.5px] leading-[1.45] text-[#9e9a92]">
                                {opt.note}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-[12px] font-semibold text-[#e6e1d8] mb-2.5">
                        Where is your brand right now?
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {STAGE_OPTIONS.map((stage) => {
                          const active = draft.stage === stage;
                          return (
                            <button
                              key={stage}
                              type="button"
                              aria-pressed={active}
                              onClick={() => updateField('stage', stage)}
                              className={`rounded-full border px-3.5 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#fc4d18] bg-[#fc4d18] text-white'
                                  : 'border-white/[0.12] bg-[#1d1c19] text-[#c4bfb5] hover:border-white/[0.28]'
                              }`}
                            >
                              {stage}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Capabilities Needed */}
                {draft.step === 3 && (
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {CAPABILITY_OPTIONS.map((cap) => {
                      const active = draft.capabilities.includes(cap);
                      return (
                        <button
                          key={cap}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleCapability(cap)}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-3 text-left text-[13px] font-medium transition-all cursor-pointer ${
                            active
                              ? 'border-[#fc4d18] bg-[#fc4d18]/12 text-white'
                              : 'border-white/[0.1] bg-[#1d1c19] text-[#c4bfb5] hover:border-white/[0.25]'
                          }`}
                        >
                          <span>{cap}</span>
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              active
                                ? 'border-[#fc4d18] bg-[#fc4d18] text-white'
                                : 'border-white/25'
                            }`}
                          >
                            {active && <Check aria-hidden="true" className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Step 4: Outcomes & Context */}
                {draft.step === 4 && (
                  <div className="mt-6 space-y-4">
                    <div>
                      <p className="text-[12px] font-semibold text-[#e6e1d8] mb-2.5">
                        Primary focus
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {GOAL_OPTIONS.map((goal) => {
                          const active = draft.primaryGoal === goal;
                          return (
                            <button
                              key={goal}
                              type="button"
                              aria-pressed={active}
                              onClick={() => updateField('primaryGoal', goal)}
                              className={`rounded-lg border px-3.5 py-2.5 text-left text-[13px] font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#fc4d18] bg-[#fc4d18]/12 text-white'
                                  : 'border-white/[0.1] bg-[#1d1c19] text-[#c4bfb5] hover:border-white/[0.25]'
                              }`}
                            >
                              {goal}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="apply-notes"
                        className="block text-[12px] font-semibold text-[#e6e1d8] mb-1.5"
                      >
                        Anything specific we should know?{' '}
                        <span className="font-normal text-[#7c776e]">(optional)</span>
                      </label>
                      <textarea
                        id="apply-notes"
                        rows={3}
                        value={draft.goalsNotes}
                        onChange={(e) => updateField('goalsNotes', e.target.value)}
                        placeholder="Share your current bottlenecks, product context, or what you want to fix first..."
                        className={`${inputBase} resize-none border-white/[0.12] focus:border-[#fc4d18]`}
                      />
                    </div>
                  </div>
                )}

                {/* Step 5: Timeline & Comfort */}
                {draft.step === 5 && (
                  <div className="mt-6 space-y-5">
                    <div>
                      <p className="text-[12px] font-semibold text-[#e6e1d8] mb-2.5">
                        When would you ideally like to kick off?
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {TIMELINE_OPTIONS.map((tl) => {
                          const active = draft.timeline === tl;
                          return (
                            <button
                              key={tl}
                              type="button"
                              aria-pressed={active}
                              onClick={() => updateField('timeline', tl)}
                              className={`rounded-lg border px-3.5 py-2.5 text-left text-[13px] font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#fc4d18] bg-[#fc4d18]/12 text-white'
                                  : 'border-white/[0.1] bg-[#1d1c19] text-[#c4bfb5] hover:border-white/[0.25]'
                              }`}
                            >
                              {tl}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-[12px] font-semibold text-[#e6e1d8] mb-2.5">
                        Estimated sprint investment comfort
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {BUDGET_OPTIONS.map((b) => {
                          const active = draft.budget === b;
                          return (
                            <button
                              key={b}
                              type="button"
                              aria-pressed={active}
                              onClick={() => updateField('budget', b)}
                              className={`rounded-full border px-3.5 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#fc4d18] bg-[#fc4d18] text-white'
                                  : 'border-white/[0.12] bg-[#1d1c19] text-[#c4bfb5] hover:border-white/[0.28]'
                              }`}
                            >
                              {b}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 6: Review */}
                {draft.step === 6 && (
                  <div className="mt-6 space-y-3 rounded-lg border border-white/[0.08] bg-[#1d1c19] p-4 text-[13px]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7c776e]">
                          Contact
                        </p>
                        <p className="mt-0.5 font-medium text-white">
                          {draft.name || '—'}
                          {draft.role ? ` · ${draft.role}` : ''}
                        </p>
                        <p className="text-[12px] text-[#9e9a92]">
                          {[draft.whatsapp, draft.email].filter(Boolean).join(' · ') || '—'}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7c776e]">
                          Brand &amp; Track
                        </p>
                        <p className="mt-0.5 font-medium text-white">
                          {draft.brandName || 'Working name pending'}
                        </p>
                        <p className="text-[12px] text-[#fc4d18]">
                          {draft.sprint}
                          {draft.stage ? ` · ${draft.stage}` : ''}
                        </p>
                      </div>
                    </div>

                    {(draft.capabilities.length > 0 || draft.primaryGoal || draft.timeline || draft.budget) && (
                      <div className="border-t border-white/[0.08] pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7c776e]">
                            Scope &amp; Goal
                          </p>
                          <p className="mt-0.5 text-[12.5px] text-[#d8d3c8]">
                            {draft.capabilities.length > 0
                              ? draft.capabilities.join(', ')
                              : draft.primaryGoal || 'Open to recommendation'}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7c776e]">
                            Timing &amp; Range
                          </p>
                          <p className="mt-0.5 text-[12.5px] text-[#d8d3c8]">
                            {[draft.timeline, draft.budget].filter(Boolean).join(' · ') ||
                              'To be discussed'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Card bottom navigation bar */}
              <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] px-5 sm:px-7 py-4">
                {draft.step > 1 ? (
                  <button
                    type="button"
                    onClick={() => goToStep(draft.step - 1)}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#9e9a92] transition-colors hover:text-white cursor-pointer"
                  >
                    <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Back</span>
                  </button>
                ) : (
                  <span className="text-[12px] text-[#7c776e]">{meta.footerNote}</span>
                )}

                <div className="flex items-center gap-3">
                  {meta.optional && draft.step < TOTAL_STEPS && (
                    <button
                      type="button"
                      onClick={() => goToStep(draft.step + 1)}
                      className="text-[12.5px] font-medium text-[#8a867e] transition-colors hover:text-white cursor-pointer"
                    >
                      Skip
                    </button>
                  )}

                  {draft.step < TOTAL_STEPS ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 rounded-full bg-[#fc4d18] px-6 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(252,77,24,0.65)] transition-all duration-150 hover:bg-[#e54110] active:scale-[0.98] cursor-pointer"
                    >
                      <span>Next</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#fc4d18] px-6 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(252,77,24,0.65)] transition-all duration-150 hover:bg-[#e54110] active:scale-[0.98] cursor-pointer"
                    >
                      <span>Submit application</span>
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
