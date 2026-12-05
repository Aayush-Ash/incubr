import { useState, type MouseEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { JOURNEY_STAGES } from '../data/studioData';
import { Reveal } from './Reveal';
import { SprintBadgeSticker } from './StudioStickers';

export function WhatWeDo() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [spotlight, setSpotlight] = useState<{ x: number; y: number } | null>(
    null
  );

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <section
      id="what-we-do"
      className="relative z-10 bg-transparent text-[#f6f5f0] py-20 sm:py-28 scroll-mt-16"
    >
      <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <p className="eyebrow text-[#8a867e]">WHAT WE DO</p>
            <SprintBadgeSticker className="hidden sm:inline-flex" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <h2 className="lg:col-span-6 font-display font-bold tracking-[-0.03em] leading-[1.05] text-[36px] sm:text-[48px] lg:text-[54px] text-[#f6f5f0]">
              One studio. The
              <br />
              whole journey.
            </h2>

            <p className="lg:col-span-5 lg:col-start-8 text-[14.5px] sm:text-[15px] leading-[1.6] text-[#b4b0a8]">
              Most companies stitch together a designer, a developer, an agency
              and a freelancer, and the handoffs eat the results. We run it end
              to end, in four connected stages.
            </p>
          </div>
        </Reveal>

        {/* 4-stage track line */}
        <div className="hidden lg:grid grid-cols-4 gap-4 mt-14 mb-4 items-center">
          {JOURNEY_STAGES.map((stage, idx) => {
            const isActive = idx === activeIndex;
            const isPassed = idx < activeIndex;
            const isLast = idx === JOURNEY_STAGES.length - 1;
            return (
              <div key={stage.step} className="relative flex items-center">
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Highlight ${stage.title}`}
                  className="relative z-10 flex items-center gap-1.5 cursor-pointer py-1"
                >
                  <span
                    className={`block h-[6px] rounded-full transition-all duration-300 ease-out ${
                      isActive
                        ? 'w-6 bg-[#fc4d18] shadow-[0_0_10px_rgba(252,77,24,0.75)]'
                        : isPassed
                          ? 'w-2.5 bg-[#fc4d18]/70'
                          : 'w-2 bg-[#4a4741] hover:bg-[#9e9a92]'
                    }`}
                  />
                </button>
                <div className="relative ml-2 h-px flex-1 overflow-hidden bg-white/[0.12]">
                  <div
                    className="h-full bg-[#fc4d18]/75 transition-all duration-500 ease-out"
                    style={{
                      width: isPassed ? '100%' : isActive ? '35%' : '0%',
                    }}
                  />
                </div>
                {isLast && (
                  <span
                    className={`ml-1.5 h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                      activeIndex === JOURNEY_STAGES.length - 1
                        ? 'bg-[#fc4d18] shadow-[0_0_8px_rgba(252,77,24,0.8)]'
                        : 'bg-[#fc4d18]/50'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* 4 translucent glass stage cards revealing neurons behind */}
        <div className="mt-10 lg:mt-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {JOURNEY_STAGES.map((stage, idx) => {
            const isActive = idx === activeIndex;
            return (
              <Reveal key={stage.step} delay={idx * 80} className="flex">
                <article
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={() => setSpotlight(null)}
                  onClick={() => setActiveIndex(idx)}
                  className={`group relative flex w-full flex-col justify-between overflow-hidden rounded-xl border p-6 sm:p-7 backdrop-blur-[5px] transition-all duration-300 ease-out cursor-default ${
                    isActive
                      ? 'border-[#fc4d18]/45 bg-[#1b1412]/42 -translate-y-1 shadow-[0_20px_40px_-24px_rgba(252,77,24,0.3)]'
                      : 'border-white/[0.11] bg-[#141311]/34 hover:border-white/[0.22] hover:bg-[#161513]/45 hover:-translate-y-0.5'
                  }`}
                >
                  {isActive && spotlight && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                      style={{
                        background: `radial-gradient(240px circle at ${spotlight.x}px ${spotlight.y}px, rgba(252,77,24,0.14), transparent 70%)`,
                      }}
                    />
                  )}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors duration-200 ${
                          isActive ? 'text-[#fc4d18]' : 'text-[#9e9a92]'
                        }`}
                      >
                        {stage.step}
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          isActive ? 'text-[#fc4d18]' : 'text-[#7c776e]'
                        }`}
                      />
                    </div>

                    <h3 className="mt-5 font-display text-[28px] font-bold tracking-[-0.02em] text-[#f6f5f0] transition-transform duration-200 group-hover:translate-x-0.5">
                      {stage.title}
                    </h3>

                    <p className="mt-1.5 text-[13px] font-medium text-[#fc4d18]">
                      {stage.tagline}
                    </p>

                    <div className="mt-4 overflow-hidden rounded-lg border border-white/[0.09] bg-[#0e0e0c]/70">
                      <img
                        src={stage.image}
                        alt={stage.imageAlt}
                        width={960}
                        height={535}
                        loading="lazy"
                        className="aspect-[16/9] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>

                    <p className="mt-4 text-[13.5px] leading-[1.55] text-[#b4b0a8]">
                      {stage.summary}
                    </p>

                    <div
                      className={`my-6 h-px w-full transition-colors duration-300 ${
                        isActive ? 'bg-[#fc4d18]/25' : 'bg-white/[0.1]'
                      }`}
                    />

                    <ul className="space-y-4">
                      {stage.capabilities.map((cap) => (
                        <li
                          key={cap.title}
                          className="group/item relative pl-0 transition-all duration-200 hover:pl-2.5"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-[7px] h-1 w-1 rounded-full bg-[#fc4d18] opacity-0 transition-opacity duration-200 group-hover/item:opacity-100"
                          />
                          <h4 className="text-[13px] font-semibold text-[#f6f5f0] transition-colors duration-200 group-hover/item:text-white">
                            {cap.title}
                          </h4>
                          <p className="mt-0.5 text-[12px] leading-[1.45] text-[#8a867e] transition-colors duration-200 group-hover/item:text-[#b4b0a8]">
                            {cap.description}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
