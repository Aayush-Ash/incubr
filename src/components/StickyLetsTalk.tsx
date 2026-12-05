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
      className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border-2 border-[#f6f5f0] bg-[#11100e] px-5 py-3 text-[13px] font-semibold text-[#f6f5f0] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.75)] transition-all duration-200 hover:-translate-y-1 hover:border-[#fc4d18] hover:bg-[#fc4d18] hover:text-white active:translate-y-0 cursor-pointer"
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#fc4d18] opacity-75 group-hover:bg-white" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#fc4d18] group-hover:bg-white" />
      </span>
      <MessageSquare aria-hidden="true" className="h-3.5 w-3.5 hidden sm:block" />
      <span>Let&apos;s Talk</span>
      <ArrowUpRight
        aria-hidden="true"
        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </button>
  );
}
