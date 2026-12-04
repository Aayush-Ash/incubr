import { ArrowLeft, ArrowRight } from 'lucide-react';

interface NotFoundProps {
  onNavigateHome: () => void;
  onApply: () => void;
}

export function NotFound({ onNavigateHome, onApply }: NotFoundProps) {
  return (
    <section className="relative z-10 flex min-h-[82vh] items-center justify-center px-6 sm:px-10 pt-24 pb-20 text-[#f6f5f0]">
      <div className="max-w-[540px] rounded-2xl border border-white/[0.12] bg-[#141311]/70 backdrop-blur-md p-8 sm:p-11 text-center">
        <p className="eyebrow justify-center text-[#8a867e]">ERROR 404</p>
        <h1 className="mt-4 font-display text-[40px] sm:text-[52px] font-bold tracking-[-0.03em] leading-[1.04]">
          Signal lost in the network.
        </h1>
        <p className="mt-4 text-[14.5px] leading-[1.6] text-[#a7a298]">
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
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to home</span>
          </a>
          <button
            type="button"
            onClick={onApply}
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.18] bg-white/[0.05] px-6 py-3 text-[13.5px] font-medium text-[#f6f5f0] transition-all hover:border-white/[0.35] hover:bg-white/[0.1] cursor-pointer"
          >
            <span>Apply to work with us</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
