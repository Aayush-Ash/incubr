import { useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { NAV_LINKS } from '../data/studioData';
import { Reveal } from './Reveal';
import { BrandMark } from './BrandMark';
import { RunsItselfSeal } from './StudioStickers';

interface CtaFooterProps {
  onApply: () => void;
  onNavigate?: (path: string, hash?: string) => void;
  onOpenCookieSettings?: () => void;
}

export function CtaFooter({
  onApply,
  onNavigate,
  onOpenCookieSettings,
}: CtaFooterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('products@incubr.com');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = 'mailto:products@incubr.com';
    }
  };

  return (
    <>
      <section
        id="final-cta"
        className="relative overflow-hidden border-y border-black/10 bg-[#fc4d18] text-[#11100e] py-20 sm:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/[0.12] blur-3xl"
        />

        <div className="relative z-20 mx-auto max-w-[1220px] px-6 sm:px-10">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <h2 className="lg:col-span-6 font-display font-bold tracking-[-0.03em] leading-[1.03] text-[36px] sm:text-[48px] lg:text-[54px] text-[#11100e]">
                Ready to build
                <br />
                something that
                <br />
                runs itself?
              </h2>

              <div className="lg:col-span-5 lg:col-start-8">
                <p className="text-[14.5px] sm:text-[15px] leading-[1.6] text-[#1c1410]/90 max-w-[420px]">
                  We take on a limited number of companies at a time so every
                  project gets our full attention. Applications are reviewed
                  within two business days.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={onApply}
                    className="group inline-flex items-center gap-2.5 rounded-full bg-[#11100e] px-6 py-3.5 text-[13.5px] font-semibold text-white shadow-[0_14px_30px_-10px_rgba(17,16,14,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1e1c18] hover:shadow-[0_18px_36px_-10px_rgba(17,16,14,0.55)] active:translate-y-0 active:scale-[0.98] cursor-pointer"
                  >
                    <span>Apply to work with us</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </button>
                  <RunsItselfSeal className="hidden sm:inline-block" />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="relative bg-[#0e0e0c] text-[#f6f5f0] pt-16 pb-24 sm:pb-20">
        <div className="relative z-20 mx-auto max-w-[1220px] px-6 sm:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-10 pb-14 border-b border-white/[0.1]">
            <div className="sm:col-span-2 md:col-span-4">
              <a
                href="/"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/');
                  }
                }}
                className="group font-display text-[17px] tracking-tight text-[#f6f5f0] inline-flex items-center gap-2"
              >
                <BrandMark className="h-6 w-6 transition-transform duration-200 group-hover:scale-105" />
                <span className="inline-flex items-baseline gap-0.5">
                  <span className="font-extrabold">incubr</span>
                  <span className="font-normal text-[#8a867e] transition-colors duration-200 group-hover:text-[#fc4d18]">
                    .build
                  </span>
                </span>
              </a>

              <p className="mt-4 max-w-[280px] text-[13px] leading-[1.6] text-[#9e9a92]">
                A design and execution studio for companies that want quality
                and outcomes.
              </p>
            </div>

            <div className="md:col-span-2 md:col-start-6">
              <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#7c776e]">
                STUDIO
              </p>
              <ul className="mt-4 space-y-2.5">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={`/${link.href}`}
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault();
                          onNavigate('/', link.href);
                        }
                      }}
                      className="inline-block text-[13px] text-[#c4bfb5] transition-all duration-200 hover:translate-x-0.5 hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#7c776e]">
                GET IN TOUCH
              </p>
              <ul className="mt-4 space-y-2.5">
                <li className="flex items-center gap-2">
                  <a
                    href="mailto:products@incubr.com"
                    className="text-[13px] text-[#c4bfb5] transition-colors duration-200 hover:text-white"
                  >
                    products@incubr.com
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1 rounded border border-white/[0.14] bg-white/[0.04] px-1.5 py-0.5 text-[10.5px] text-[#9e9a92] transition-colors hover:border-white/[0.28] hover:text-white cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check aria-hidden="true" className="h-2.5 w-2.5 text-[#fc4d18]" />
                        <span className="text-[#f6f5f0]">Copied</span>
                      </>
                    ) : (
                      <Copy aria-hidden="true" className="h-2.5 w-2.5" />
                    )}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onApply}
                    className="inline-block text-[13px] text-[#c4bfb5] transition-all duration-200 hover:translate-x-0.5 hover:text-white cursor-pointer"
                  >
                    Book a call
                  </button>
                </li>
                <li className="text-[13px] text-[#9e9a92]">
                  India &middot; UAE
                </li>
              </ul>

              <p className="mt-7 font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#7c776e]">
                ASSOCIATED SITES
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href="https://incubr.com/build"
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        onNavigate('/');
                      }
                    }}
                    className="inline-block text-[13px] text-[#c4bfb5] transition-all duration-200 hover:translate-x-0.5 hover:text-white"
                  >
                    incubr.com/build
                  </a>
                </li>
                <li>
                  <a
                    href="https://incubr.com"
                    className="inline-block text-[13px] text-[#9e9a92] transition-all duration-200 hover:translate-x-0.5 hover:text-white"
                  >
                    incubr.com
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#7c776e]">
                LEGAL
              </p>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a
                    href="/privacy"
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        onNavigate('/privacy');
                      }
                    }}
                    className="inline-block text-[13px] text-[#c4bfb5] transition-all duration-200 hover:translate-x-0.5 hover:text-white"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="/terms"
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        onNavigate('/terms');
                      }
                    }}
                    className="inline-block text-[13px] text-[#c4bfb5] transition-all duration-200 hover:translate-x-0.5 hover:text-white"
                  >
                    Terms of Service
                  </a>
                </li>
                {onOpenCookieSettings && (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenCookieSettings}
                      className="inline-block text-[13px] text-[#c4bfb5] transition-all duration-200 hover:translate-x-0.5 hover:text-white cursor-pointer"
                    >
                      Cookie settings
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11.5px] text-[#7c776e]">
            <p>&copy; {new Date().getFullYear()} Incubr Build. All rights reserved.</p>
            <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#7c776e]">
              DESIGN &bull; BUILD &bull; GROW &bull; ENABLE
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
