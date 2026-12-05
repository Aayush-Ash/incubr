import { STUDIO_RULES } from '../data/studioData';
import { Reveal } from './Reveal';
import { DayOneSticker } from './StudioStickers';

export function HowWeWork() {
  return (
    <section
      id="how-we-work"
      className="relative z-10 bg-[#f6f5f0]/96 backdrop-blur-md text-[#11100e] py-20 sm:py-28 scroll-mt-16 border-b border-[#11100e]/10"
    >
      <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
        <Reveal>
          <p className="eyebrow text-[#6a645a] mb-6">HOW WE WORK</p>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <h2 className="font-display font-bold tracking-[-0.03em] leading-[1.04] text-[36px] sm:text-[48px] lg:text-[54px] text-[#11100e] max-w-[520px]">
              Three rules we
              <br />
              don&apos;t break.
            </h2>
            <DayOneSticker className="self-start sm:self-end" />
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-0 md:divide-x divide-[#11100e]/12 rounded-2xl border border-[#11100e]/12 bg-[#efe9dc]">
          {STUDIO_RULES.map((rule, index) => (
            <Reveal
              key={rule.number}
              delay={index * 90}
              className="group relative p-7 sm:p-9 transition-colors duration-200 hover:bg-[#faf7f0]"
            >
              <span
                aria-hidden="true"
                className="absolute top-0 left-0 h-[2px] w-0 bg-[#fc4d18] transition-all duration-300 ease-out group-hover:w-full"
              />

              <span className="inline-block font-mono text-[11px] font-semibold tracking-[0.12em] text-[#db4114] transition-transform duration-200 group-hover:translate-x-0.5">
                {rule.number}
              </span>

              <h3 className="mt-5 font-display text-[20px] font-bold tracking-[-0.02em] text-[#11100e] transition-transform duration-200 group-hover:translate-x-0.5">
                {rule.title}
              </h3>

              <p className="mt-3 text-[13.5px] leading-[1.6] text-[#4e4a42] transition-colors duration-200 group-hover:text-[#11100e]">
                {rule.description}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
