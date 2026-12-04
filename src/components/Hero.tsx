import { ArrowRight } from 'lucide-react';
import { HERO_METRICS } from '../data/studioData';

interface HeroProps {
  onApply: () => void;
}

export function Hero({ onApply }: HeroProps) {
  return (
    <section className="bg-[#f6f5f0] pt-14 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
      <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
        <p
          className="eyebrow text-[#7c776e] mb-7 sm:mb-9 animate-hero-in"
          style={{ animationDelay: '40ms' }}
        >
          DESIGN &amp; EXECUTION STUDIO
        </p>

        <h1 className="font-display font-bold text-[#11100e] tracking-[-0.04em] leading-[0.98] text-[44px] sm:text-[68px] lg:text-[84px] max-w-[920px]">
          <span
            className="block animate-hero-in"
            style={{ animationDelay: '100ms' }}
          >
            We design, build
          </span>
          <span
            className="block animate-hero-in"
            style={{ animationDelay: '180ms' }}
          >
            and grow brands
          </span>
          <span
            className="block animate-hero-in"
            style={{ animationDelay: '260ms' }}
          >
            that{' '}
            <span className="group relative inline-block text-[#db4114]">
              run themselves.
              <span
                aria-hidden="true"
                className="absolute left-0 -bottom-1 h-[3px] w-full origin-left scale-x-0 rounded-full bg-[#fc4d18]/45 transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
            </span>
          </span>
        </h1>

        <div className="mt-14 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div
            className="lg:col-span-6 max-w-[460px] animate-hero-in"
            style={{ animationDelay: '340ms' }}
          >
            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#5c5953]">
              Incubr Build is a studio for companies that refuse to choose between
              quality and results. We craft digital products to a high standard,
              then wire them to the numbers that matter: leads, revenue and
              retention.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onApply}
                className="group inline-flex items-center gap-2 rounded-full bg-[#fc4d18] px-6 py-3 text-[13.5px] font-semibold text-white shadow-[0_6px_20px_-6px_rgba(252,77,24,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e54110] hover:shadow-[0_12px_26px_-6px_rgba(252,77,24,0.55)] active:translate-y-0 active:scale-[0.98] cursor-pointer"
              >
                <span>Apply to work with us</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <a
                href="#what-we-do"
                className="group inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-white/70 px-6 py-3 text-[13.5px] font-medium text-[#11100e] transition-all duration-200 hover:-translate-y-0.5 hover:border-black/[0.25] hover:bg-white hover:shadow-[0_8px_20px_-10px_rgba(17,16,14,0.2)] active:translate-y-0"
              >
                <span>See what we do</span>
              </a>
            </div>
          </div>

          <div
            className="lg:col-span-5 lg:col-start-8 w-full animate-hero-in"
            style={{ animationDelay: '420ms' }}
          >
            <div className="border-t border-black/[0.08]">
              {HERO_METRICS.map((item) => (
                <div
                  key={item.label}
                  className="group relative flex items-baseline justify-between gap-6 border-b border-black/[0.08] py-4 transition-colors duration-200 hover:border-black/[0.2]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1/2 h-0 w-[2px] -translate-y-1/2 rounded-full bg-[#fc4d18] transition-all duration-200 group-hover:h-5"
                  />
                  <span className="font-display text-[15px] font-semibold text-[#11100e] tracking-tight transition-transform duration-200 group-hover:translate-x-3">
                    {item.label}
                  </span>
                  <span className="text-[13.5px] text-[#7c776e] text-right transition-colors duration-200 group-hover:text-[#11100e]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
