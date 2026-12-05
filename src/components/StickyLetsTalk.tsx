import { MessageSquare, ArrowUpRight } from 'lucide-react';

interface StickyLetsTalkProps {
  onClick: () => void;
  hidden?: boolean;
}

export function StickyLetsTalk({ onClick, hidden = false }: StickyLetsTalkProps) {
  if (hidden) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open onboarding form — Let's Talk"
      className="group fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#fc4d18] px-5 py-3.5 text-[15px] font-semibold text-white shadow-[0_16px_38px_-10px_rgba(252,77,24,0.6)] transition-all duration-200 hover:bg-[#e54110] active:scale-[0.98] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:rounded-full sm:border-2 sm:border-[#f6f5f0] sm:bg-[#11100e] sm:px-5 sm:py-3 sm:text-[13px] sm:text-[#f6f5f0] sm:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.75)] sm:hover:-translate-y-1 sm:hover:border-[#fc4d18] sm:hover:bg-[#fc4d18] sm:hover:text-white cursor-pointer"
    >
      <span className="relative hidden sm:flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#fc4d18] opacity-75 group-hover:bg-white" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#fc4d18] group-hover:bg-white" />
      </span>
      <MessageSquare aria-hidden="true" className="h-3.5 w-3.5 hidden sm:block" />
      <span>Let&apos;s Talk</span>
      <ArrowUpRight
        aria-hidden="true"
        className="hidden sm:inline-block h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </button>
  );
}
