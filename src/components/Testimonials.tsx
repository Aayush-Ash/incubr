import { ArrowRight, Quote } from 'lucide-react';
import { TESTIMONIALS } from '../data/studioData';
import { Reveal } from './Reveal';

interface TestimonialsProps {
  onApply: () => void;
}

export function Testimonials({ onApply }: TestimonialsProps) {
  return (
    <section
      id="testimonials"
      aria-label="Client recommendations and outcomes"
      className="relative z-10 bg-[#fc4d18]/95 backdrop-blur-md text-[#11100e] py-20 sm:py-24 border-y border-black/10"
    >
      <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#11100e]/75 mb-4">
                <span className="h-1.5 w-1.5 rounded-full bg-[#11100e]" />
                CLIENT RECOMMENDATIONS
              </p>
              <h2 className="font-display font-bold tracking-[-0.03em] leading-[1.03] text-[36px] sm:text-[48px] text-[#11100e]">
                Trusted by teams that
                <br />
                ship to win.
              </h2>
            </div>

            <button
              type="button"
              onClick={onApply}
              className="group self-start lg:self-end inline-flex items-center gap-2.5 rounded-full bg-[#11100e] px-6 py-3.5 text-[13.5px] font-semibold text-[#f6f5f0] shadow-[0_14px_30px_-10px_rgba(17,16,14,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#23201b] cursor-pointer"
            >
              <span>Book a discovery call</span>
              <ArrowRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((item, idx) => (
            <Reveal key={item.project} delay={idx * 80} className="flex">
              <article className="flex w-full flex-col justify-between rounded-2xl border border-[#11100e]/12 bg-[#faf7f0] p-7 text-[#11100e] shadow-[0_20px_44px_-22px_rgba(17,16,14,0.4)]">
                <div>
                  <div className="flex items-center justify-between">
                    <Quote
                      aria-hidden="true"
                      className="h-5 w-5 text-[#fc4d18]"
                    />
                    <span className="rounded-full bg-[#efe9dc] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#11100e]">
                      {item.outcome}
                    </span>
                  </div>

                  <blockquote className="mt-5 text-[15px] leading-[1.65] text-[#24221e] font-medium">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-7 border-t border-[#11100e]/10 pt-4">
                  <p className="font-display text-[14.5px] font-bold text-[#11100e]">
                    {item.author}
                  </p>
                  <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#6a645a]">
                    {item.project}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
