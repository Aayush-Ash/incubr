import { useState, useEffect } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/studioData';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  onApply: () => void;
  onNavigate?: (path: string, hash?: string) => void;
}

export function Navbar({ onApply, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(
        docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0
      );
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.href.slice(1));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(`#${visible[0].target.id}`);
        } else if (window.scrollY < 400) {
          setActiveSection('');
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.1, 0.35] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate('/', href);
    }
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0e0e0c]/75 backdrop-blur-md border-b border-white/[0.08] text-[#f6f5f0]'
          : 'bg-transparent border-b border-transparent text-[#f6f5f0]'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#fc4d18] focus:px-4 focus:py-2 focus:text-[12px] focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* Top reading progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[2px] bg-[#fc4d18] transition-[width] duration-150 ease-out"
        style={{ width: `${scrollProgress * 100}%` }}
      />

      <div className="mx-auto flex h-16 max-w-[1220px] items-center justify-between px-6 sm:px-10">
        <a
          href="/"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate('/');
            }
          }}
          className="group font-display text-[17px] tracking-tight flex items-center gap-2 transition-opacity hover:opacity-90"
        >
          <BrandMark className="h-6 w-6 transition-transform duration-200 group-hover:scale-105" />
          <span className="flex items-baseline gap-0.5">
            <span className="font-extrabold">incubr</span>
            <span className="font-normal text-[#8a867e] transition-colors duration-200 group-hover:text-[#fc4d18]">
              .build
            </span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href;
            return (
              <a
                key={link.href}
                href={`/${link.href}`}
                onClick={(e) => handleNavClick(e, link.href)}
                className={`group relative py-1 text-[13px] font-medium transition-colors duration-200 ${
                  isActive ? 'text-white' : 'text-[#a7a298] hover:text-white'
                }`}
              >
                {link.label}
                <span
                  className={`absolute left-0 -bottom-0.5 h-[1.5px] bg-[#fc4d18] transition-all duration-250 ease-out ${
                    isActive
                      ? 'w-full opacity-100'
                      : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-100'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center">
          <button
            type="button"
            onClick={onApply}
            className="group inline-flex items-center gap-2 rounded-full bg-[#fc4d18] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_4px_14px_-4px_rgba(252,77,24,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e54110] hover:shadow-[0_8px_20px_-4px_rgba(252,77,24,0.55)] active:translate-y-0 active:scale-[0.98] cursor-pointer"
          >
            <span>Apply</span>
            <ArrowRight
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex md:hidden items-center justify-center rounded-md p-2.5 text-[#f6f5f0] transition-colors hover:bg-white/10"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X aria-hidden="true" className="h-5 w-5" />
          ) : (
            <Menu aria-hidden="true" className="h-5 w-5" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#0e0e0c]/94 backdrop-blur-md px-6 py-5 space-y-4 text-[#f6f5f0] animate-backdrop-in">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={`/${link.href}`}
                onClick={(e) => handleNavClick(e, link.href)}
                className={`py-1 text-[15px] font-medium transition-colors ${
                  activeSection === link.href
                    ? 'text-[#fc4d18]'
                    : 'text-[#c4bfb5] hover:text-white'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onApply();
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#fc4d18] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#e54110]"
          >
            <span>Apply</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      )}
    </header>
  );
}
