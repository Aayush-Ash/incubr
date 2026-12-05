import { ArrowRight, Check } from 'lucide-react';
import { SPRINT_PACKAGES, type SprintTrack } from '../data/studioData';
import { Reveal } from './Reveal';
import { StudioStickerPack } from './StudioStickers';

interface SprintsProps {
  onSelectSprint: (sprint: SprintTrack) => void;
}

export function Sprints({ onSelectSprint }: SprintsProps) {
  return (
    <section
      id="sprints"
      className="relative z-10 py-10 sm:py-14 px-4 sm:px-8 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1220px] rounded-3xl border border-[#11100e]/10 bg-[#efe9dc]/90 backdrop-blur-md p-6 sm:p-10 lg:p-12 text-[#11100e] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)]">
        <Reveal>
          <p className="eyebrow text-[#6a645a] mb-6">ENTRY POINTS</p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <h2 className="lg:col-span-6 font-display font-bold tracking-[-0.03em] leading-[1.04] text-[36px] sm:text-[48px] lg:text-[54px] text-[#11100e]">
              Pick a starting point.
            </h2>

            <p className="lg:col-span-5 lg:col-start-8 text-[14.5px] sm:text-[15px] leading-[1.6] text-[#4e4a42]">
              Every engagement runs in focused sprints. Choose the shape that fits
              where you are now; we&apos;ll scope the details together.
            </p>
          </div>

          <div className="mt-7">
            <StudioStickerPack />
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {SPRINT_PACKAGES.map((pkg, idx) => {
            const isFeatured = Boolean(pkg.featured);

            return (
              <Reveal key={pkg.id} delay={idx * 90} className="flex">
                <article
                  className={`group relative flex w-full flex-col justify-between overflow-hidden rounded-xl border p-7 sm:p-8 transition-all duration-300 ease-out hover:-translate-y-1.5 ${
                    isFeatured
                      ? 'border-[#11100e] bg-[#141311] text-[#f6f5f0] shadow-[0_24px_54px_-24px_rgba(17,16,14,0.75)] hover:border-[#fc4d18]/65'
                      : 'border-[#11100e]/10 bg-[#faf7f0]/95 text-[#11100e] hover:border-[#11100e]/25 hover:bg-white'
                  }`}
                >
                  {isFeatured && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-[#fc4d18]/14 blur-2xl transition-opacity duration-300 opacity-55 group-hover:opacity-95"
                    />
                  )}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-3 min-h-[24px]">
                      <span
                        className={`font-mono text-[10.5px] tracking-[0.14em] uppercase ${
                          isFeatured ? 'text-[#9e9a92]' : 'text-[#6a645a]'
                        }`}
                      >
                        {pkg.eyebrow}
                      </span>

                      {pkg.badge && (
                        <span className="rounded-full bg-[#fc4d18] px-3 py-1 text-[9.5px] font-bold tracking-[0.1em] uppercase text-white animate-pulse-dot">
                          {pkg.badge}
                        </span>
                      )}
                    </div>

                    <h3
                      className={`mt-5 font-display text-[28px] font-bold tracking-[-0.02em] ${
                        isFeatured ? 'text-[#f6f5f0]' : 'text-[#11100e]'
                      }`}
                    >
                      {pkg.title}
                    </h3>

                    <p
                      className={`mt-2.5 text-[13.5px] leading-[1.55] ${
                        isFeatured ? 'text-[#a7a298]' : 'text-[#4e4a42]'
                      }`}
                    >
                      {pkg.description}
                    </p>

                    <div
                      className={`my-6 h-px w-full ${
                        isFeatured ? 'bg-white/[0.1]' : 'bg-[#11100e]/10'
                      }`}
                    />

                    <ul className="space-y-3.5">
                      {pkg.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-[13px] leading-[1.45] transition-transform duration-200 group-hover:translate-x-0.5"
                        >
                          <Check
                            aria-hidden="true"
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#fc4d18] transition-transform duration-200 group-hover:scale-110"
                            strokeWidth={2.5}
                          />
                          <span
                            className={
                              isFeatured ? 'text-[#d4d0c8]' : 'text-[#2b2925]'
                            }
                          >
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectSprint(pkg.id)}
                    className={`relative z-10 mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-[13px] font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                      isFeatured
                        ? 'bg-[#fc4d18] text-white shadow-[0_6px_20px_-6px_rgba(252,77,24,0.55)] hover:bg-[#e54110] hover:shadow-[0_10px_24px_-4px_rgba(252,77,24,0.65)]'
                        : 'border border-[#11100e]/15 bg-white text-[#11100e] hover:border-[#11100e] hover:bg-[#11100e] hover:text-white'
                    }`}
                  >
                    <span>Apply</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </button>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
