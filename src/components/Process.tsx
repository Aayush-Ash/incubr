import { useState } from 'react';
import { PROCESS_STEPS } from '../data/studioData';
import { Reveal } from './Reveal';

export function Process() {
  const [activeStep, setActiveStep] = useState(1);

  return (
    <section
      id="process"
      className="relative z-10 py-10 sm:py-14 px-4 sm:px-8 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1220px] rounded-3xl border border-[#11100e]/10 bg-[#efe9dc]/90 backdrop-blur-md p-6 sm:p-10 lg:p-12 text-[#11100e] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)]">
        <Reveal>
          <p className="eyebrow text-[#6a645a] mb-6">PROCESS</p>

          <h2 className="font-display font-bold tracking-[-0.03em] leading-[1.04] text-[36px] sm:text-[48px] lg:text-[54px] text-[#11100e] max-w-[660px]">
            From application to
            <br />
            always improving.
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-5">
          {PROCESS_STEPS.map((item, idx) => {
            const isActive = item.index === activeStep;
            const isPassed = item.index < activeStep;
            const isLast = idx === PROCESS_STEPS.length - 1;

            return (
              <Reveal key={item.step} delay={idx * 70}>
                <div
                  onMouseEnter={() => setActiveStep(item.index)}
                  onClick={() => setActiveStep(item.index)}
                  className={`group h-full cursor-pointer rounded-xl border p-5 transition-all duration-250 ${
                    isActive
                      ? 'border-[#fc4d18]/55 bg-white shadow-[0_14px_30px_-18px_rgba(17,16,14,0.28)]'
                      : 'border-[#11100e]/10 bg-[#faf7f0]/80 hover:border-[#11100e]/25 hover:bg-white/95'
                  }`}
                >
                  {/* Horizontal timeline track */}
                  <div className="flex items-center mb-6">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveStep(item.index);
                      }}
                      aria-label={`Select ${item.step}: ${item.title}`}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center text-[10.5px] font-mono font-medium transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'rounded-full bg-[#fc4d18] text-white scale-110 shadow-[0_0_0_5px_rgba(252,77,24,0.16)]'
                          : isPassed
                            ? 'rounded-full bg-[#fc4d18]/20 text-[#db4114] border border-[#fc4d18]/50'
                            : 'rounded-md border border-[#11100e]/15 bg-white text-[#5e5950] group-hover:border-[#fc4d18]/60 group-hover:text-[#11100e]'
                      }`}
                    >
                      {isActive ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      ) : (
                        item.index
                      )}
                    </button>

                    {!isLast && (
                      <div className="hidden lg:block ml-2 h-px flex-1 overflow-hidden bg-[#11100e]/12">
                        <div
                          className="h-full bg-[#fc4d18] transition-all duration-400 ease-out"
                          style={{
                            width: isPassed ? '100%' : isActive ? '25%' : '0%',
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <span
                    className={`font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors duration-200 ${
                      isActive ? 'text-[#db4114]' : 'text-[#6a645a]'
                    }`}
                  >
                    {item.step}
                  </span>

                  <h3 className="mt-2 font-display text-[17px] font-bold tracking-[-0.01em] text-[#11100e] transition-transform duration-200 group-hover:translate-x-0.5">
                    {item.title}
                  </h3>

                  <p className="mt-2.5 text-[13px] leading-[1.55] text-[#4e4a42] transition-colors duration-200 group-hover:text-[#11100e]">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
