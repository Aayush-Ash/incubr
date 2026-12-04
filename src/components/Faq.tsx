import { useState } from 'react';
import { Plus, ArrowRight } from 'lucide-react';
import { FAQ_ITEMS } from '../data/studioData';
import { Reveal } from './Reveal';
import { trackEvent } from '../utils/analytics';

interface FaqProps {
  onApply: () => void;
}

export function Faq({ onApply }: FaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number, question: string) => {
    const next = openIndex === idx ? null : idx;
    setOpenIndex(next);
    if (next !== null) {
      trackEvent('faq_expand', { question });
    }
  };

  return (
    <section
      id="faq"
      className="relative z-10 bg-transparent text-[#f6f5f0] py-20 sm:py-28 scroll-mt-16"
    >
      <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow text-[#8a867e] mb-6">FAQ</p>
            <h2 className="font-display font-bold tracking-[-0.03em] leading-[1.04] text-[36px] sm:text-[48px] text-[#f6f5f0]">
              Common questions,
              <br />
              direct answers.
            </h2>
            <p className="mt-4 max-w-[380px] text-[14.5px] leading-[1.6] text-[#a7a298]">
              Everything you need to know about how sprints work, ownership,
              timelines, and kicking off together.
            </p>
            <button
              type="button"
              onClick={onApply}
              className="group mt-7 inline-flex items-center gap-2 rounded-full border border-white/[0.16] bg-white/[0.05] px-5 py-2.5 text-[13px] font-semibold text-[#f6f5f0] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#fc4d18] hover:bg-[#fc4d18] hover:text-white cursor-pointer"
            >
              <span>Ask about your project</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </Reveal>

          <div className="lg:col-span-7 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const btnId = `faq-button-${idx}`;

              return (
                <Reveal key={item.question} delay={idx * 45}>
                  <div
                    className={`rounded-xl border backdrop-blur-[5px] transition-colors duration-200 ${
                      isOpen
                        ? 'border-[#fc4d18]/45 bg-[#191412]/50'
                        : 'border-white/[0.1] bg-[#141311]/36 hover:border-white/[0.2]'
                    }`}
                  >
                    <h3>
                      <button
                        id={btnId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggle(idx, item.question)}
                        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                      >
                        <span className="font-display text-[16px] sm:text-[17px] font-semibold tracking-[-0.01em] text-[#f6f5f0]">
                          {item.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                            isOpen
                              ? 'rotate-45 border-[#fc4d18] bg-[#fc4d18] text-white'
                              : 'border-white/[0.15] bg-white/[0.04] text-[#b4b0a8]'
                          }`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      hidden={!isOpen}
                      className="px-6 pb-5 pt-0 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#b4b0a8]"
                    >
                      {item.answer}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
