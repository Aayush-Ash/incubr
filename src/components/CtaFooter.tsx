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
      await navigator.clipboard.writeText('hello@incubr.com');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = 'mailto:hello@incubr.com';
    }
  };

  return (
    <>
      <section
        id="final-cta"
        className="relative z-10 py-10 sm:py-14 px-4 sm:px-8"
      >
        <div className="relative mx-auto max-w-[1220px] overflow-hidden rounded-3xl border border-white/[0.14] bg-[#fc4d18]/92 backdrop-blur-md p-8 sm:p-12 lg:p-14 text-[#11100e] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/[0.12] blur-3xl"
          />

          <Reveal className="relative z-10">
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

      <footer className="relative z-10 pb-10 pt-2 px-4 sm:px-8">
        <div className="mx-auto max-w-[1220px] rounded-3xl border border-[#11100e]/10 bg-[#efe9dc]/92 backdrop-blur-md px-6 sm:px-10 lg:px-12 pt-12 pb-8 text-[#11100e] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-10 pb-12 border-b border-[#11100e]/10">
            <div className="sm:col-span-2 md:col-span-4">
              <a
                href="/"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/');
                  }
                }}
                className="group font-display text-[17px] tracking-tight text-[#11100e] inline-flex items-center gap-2"
              >
                <BrandMark className="h-6 w-6 transition-transform duration-200 group-hover:scale-105" />
                <span className="inline-flex items-baseline gap-0.5">
                  <span className="font-extrabold">incubr</span>
                  <span className="font-normal text-[#6a645a] transition-colors duration-200 group-hover:text-[#fc4d18]">
                    .build
                  </span>
                </span>
              </a>

              <p className="mt-4 max-w-[280px] text-[13px] leading-[1.6] text-[#4e4a42]">
                A design and execution studio for companies that want quality
                and outcomes.
              </p>
            </div>

            <div className="md:col-span-3 md:col-start-6">
              <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#6a645a]">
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
                      className="inline-block text-[13px] text-[#3d3a34] transition-all duration-200 hover:translate-x-0.5 hover:text-[#11100e]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#6a645a]">
                WORK WITH US
              </p>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <button
                    type="button"
                    onClick={onApply}
                    className="inline-block text-[13px] text-[#3d3a34] transition-all duration-200 hover:translate-x-0.5 hover:text-[#11100e] cursor-pointer"
                  >
                    Apply
                  </button>
                </li>
                <li className="flex items-center gap-2">
                  <a
                    href="mailto:hello@incubr.com"
                    className="text-[13px] text-[#3d3a34] transition-colors duration-200 hover:text-[#11100e]"
                  >
                    hello@incubr.com
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1 rounded border border-[#11100e]/15 bg-[#faf7f0] px-1.5 py-0.5 text-[10.5px] text-[#4e4a42] transition-colors hover:border-[#11100e]/35 hover:text-[#11100e] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check aria-hidden="true" className="h-2.5 w-2.5 text-[#fc4d18]" />
                        <span className="text-[#11100e]">Copied</span>
                      </>
                    ) : (
                      <Copy aria-hidden="true" className="h-2.5 w-2.5" />
                    )}
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#6a645a]">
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
                    className="inline-block text-[13px] text-[#3d3a34] transition-all duration-200 hover:translate-x-0.5 hover:text-[#11100e]"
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
                    className="inline-block text-[13px] text-[#3d3a34] transition-all duration-200 hover:translate-x-0.5 hover:text-[#11100e]"
                  >
                    Terms of Service
                  </a>
                </li>
                {onOpenCookieSettings && (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenCookieSettings}
                      className="inline-block text-[13px] text-[#3d3a34] transition-all duration-200 hover:translate-x-0.5 hover:text-[#11100e] cursor-pointer"
                    >
                      Cookie settings
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11.5px] text-[#5e5950]">
            <p>&copy; {new Date().getFullYear()} Incubr Build. All rights reserved.</p>
            <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#5e5950]">
              DESIGN &bull; BUILD &bull; GROW &bull; ENABLE
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
