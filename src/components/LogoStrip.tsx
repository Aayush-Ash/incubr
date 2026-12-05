import { Reveal } from './Reveal';

const STACK_LOGOS = [
  {
    name: 'Figma',
    role: 'Design Systems',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
        <path d="M8.5 3h3.5v6H8.5a3 3 0 1 1 0-6Z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 3h3.5a3 3 0 1 1 0 6H12V3Z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8.5 9H12v6H8.5a3 3 0 1 1 0-6Z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8.5 15H12v3a3 3 0 1 1-3.5-3Z" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="15" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    name: 'React',
    role: 'Interfaces',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="1.8" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="currentColor" strokeWidth="1.4" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" stroke="currentColor" strokeWidth="1.4" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    name: 'Next.js',
    role: 'Custom Web',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 15.5V8.5l7.2 9.4M15 8.5v4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: 'Shopify',
    role: 'Commerce',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
        <path d="M6.5 7.5h11l1.2 12.5H5.3L6.5 7.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M9 7.5V6a3 3 0 0 1 6 0v1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M10.5 13.5c0-.9.8-1.5 1.7-1.5 1 0 1.6.5 1.6 1.3 0 1.4-2.8 1.2-2.8 2.8 0 .8.7 1.4 1.7 1.4.9 0 1.6-.4 1.8-1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'WordPress',
    role: 'Editorial',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6.8 9.2l3.1 8 2.1-5.6 2.1 5.6 3.1-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: 'Stripe',
    role: 'Payments',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
        <rect x="3.5" y="5.5" width="17" height="13" rx="3" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14.5 9.8c-.7-.4-1.5-.6-2.4-.6-1.4 0-2.3.7-2.3 1.7 0 2.1 4.6 1.5 4.6 3.7 0 1.1-1 1.9-2.5 1.9-1 0-1.9-.2-2.6-.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'HubSpot',
    role: 'CRM & Flows',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
        <circle cx="13.5" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
        <path d="M13.5 9V5.5M16.2 13.5l2.8 1.6M10.8 13.5l-3.8 2.2M13.5 4a1.5 1.5 0 1 1 0 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="6.2" cy="16.2" r="1.6" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="19.6" cy="15.6" r="1.4" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: 'Vercel',
    role: 'Edge Deploy',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
        <path d="M12 4.5L20.5 19H3.5L12 4.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
  },
] as const;

export function LogoStrip() {
  return (
    <section
      aria-label="Platforms and stack we ship with"
      className="relative z-10 py-6 sm:py-8 px-4 sm:px-8"
    >
      <div className="mx-auto max-w-[1220px] rounded-2xl border border-[#11100e]/10 bg-[#efe9dc]/90 backdrop-blur-md px-6 py-7 sm:px-9 text-[#11100e] shadow-[0_20px_50px_-24px_rgba(0,0,0,0.65)]">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="shrink-0">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#6a645a]">
                STACK &amp; PLATFORMS
              </p>
              <p className="mt-1 text-[12.5px] text-[#4e4a42]">
                Shipped on modern tools your team owns.
              </p>
            </div>

            <ul className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 flex-1">
              {STACK_LOGOS.map((item) => (
                <li
                  key={item.name}
                  className="group flex items-center gap-2.5 rounded-lg border border-[#11100e]/10 bg-[#faf7f0]/80 px-3 py-2.5 text-[#3f3c35] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#fc4d18]/50 hover:bg-white hover:text-[#11100e]"
                >
                  <span className="transition-colors duration-200 group-hover:text-[#fc4d18]">
                    {item.svg}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[12px] font-semibold tracking-tight leading-none text-[#11100e]">
                      {item.name}
                    </p>
                    <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-[0.06em] text-[#6a645a]">
                      {item.role}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
