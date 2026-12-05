import { X } from 'lucide-react';
import type { ConsentLevel } from '../utils/analytics';

interface CookieConsentProps {
  visible: boolean;
  onAccept: (level: Exclude<ConsentLevel, null>) => void;
  onOpenPrivacy: () => void;
  onClose: () => void;
}

export function CookieConsent({
  visible,
  onAccept,
  onOpenPrivacy,
  onClose,
}: CookieConsentProps) {
  if (!visible) return null;

  return (
    <aside
      aria-label="Cookie consent"
      className="fixed bottom-20 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-auto sm:max-w-[400px] z-40 rounded-2xl border border-[#11100e]/12 bg-[#efe9dc]/96 backdrop-blur-md p-4 sm:p-5 text-[#11100e] shadow-[0_20px_50px_-16px_rgba(0,0,0,0.75)] animate-modal-in"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#db4114]">
          PRIVACY &amp; COOKIES
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss cookie banner"
          className="rounded-full p-1 text-[#6a645a] hover:bg-[#11100e]/8 hover:text-[#11100e] cursor-pointer"
        >
          <X aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-2 text-[12.5px] leading-[1.55] text-[#4e4a42]">
        We use essential storage to remember your preferences and privacy-first
        analytics to improve the studio experience. Read our{' '}
        <a
          href="/privacy"
          onClick={(e) => {
            e.preventDefault();
            onOpenPrivacy();
          }}
          className="font-medium text-[#11100e] underline underline-offset-4 hover:text-[#db4114]"
        >
          Privacy Policy
        </a>
        .
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onAccept('all')}
          className="rounded-full bg-[#fc4d18] px-4 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#e54110] cursor-pointer"
        >
          Accept all
        </button>
        <button
          type="button"
          onClick={() => onAccept('essential')}
          className="rounded-full border border-[#11100e]/15 bg-[#faf7f0] px-4 py-2 text-[12px] font-medium text-[#11100e] transition-colors hover:border-[#11100e]/35 hover:bg-white cursor-pointer"
        >
          Essential only
        </button>
      </div>
    </aside>
  );
}
