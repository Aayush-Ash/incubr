import { ArrowLeft, ArrowRight } from 'lucide-react';

interface NotFoundProps {
  onNavigateHome: () => void;
  onApply: () => void;
}

export function NotFound({ onNavigateHome, onApply }: NotFoundProps) {
  return (
    <section className="relative z-20 flex min-h-[78vh] items-center justify-center px-5 sm:px-10 pt-28 pb-16">
      <div className="max-w-[560px] rounded-3xl border border-[#11100e]/10 bg-[#efe9dc]/94 backdrop-blur-md p-8 sm:p-11 text-center text-[#11100e] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)]">
        <p className="eyebrow justify-center text-[#6a645a]">ERROR 404</p>
        <h1 className="mt-4 font-display text-[40px] sm:text-[52px] font-bold tracking-[-0.03em] leading-[1.04]">
          Signal lost in the grid.
        </h1>
        <p className="mt-4 text-[14.5px] leading-[1.6] text-[#4e4a42]">
          The page you&apos;re looking for doesn&apos;t exist or has moved. You
          can head back to the studio or start a sprint application below.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#fc4d18] px-6 py-3 text-[13.5px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#e54110]"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Back to home</span>
          </a>
          <button
            type="button"
            onClick={onApply}
            className="inline-flex items-center gap-2 rounded-full border border-[#11100e]/15 bg-[#faf7f0] px-6 py-3 text-[13.5px] font-medium text-[#11100e] transition-all hover:border-[#11100e]/35 hover:bg-white cursor-pointer"
          >
            <span>Apply to work with us</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
