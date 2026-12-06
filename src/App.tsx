import { lazy, Suspense, useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Navbar } from './components/Navbar';
import { LogoStrip } from './components/LogoStrip';
import { WhatWeDo } from './components/WhatWeDo';
import { Testimonials } from './components/Testimonials';
import { HowWeWork } from './components/HowWeWork';
import { Sprints } from './components/Sprints';
import { Process } from './components/Process';
import { Faq } from './components/Faq';
import { CtaFooter } from './components/CtaFooter';
import { CookieConsent } from './components/CookieConsent';
import { StickyLetsTalk } from './components/StickyLetsTalk';
import type { SprintTrack } from './data/studioData';
import {
  getConsent,
  saveConsent,
  trackEvent,
  type ConsentLevel,
} from './utils/analytics';

const StudioEngineStage = lazy(() =>
  import('./components/StudioEngineStage').then((m) => ({
    default: m.StudioEngineStage,
  }))
);

const ApplyModal = lazy(() =>
  import('./components/ApplyModal').then((m) => ({
    default: m.ApplyModal,
  }))
);

const PrivacyPage = lazy(() =>
  import('./components/LegalPages').then((m) => ({
    default: m.PrivacyPage,
  }))
);

const TermsPage = lazy(() =>
  import('./components/LegalPages').then((m) => ({
    default: m.TermsPage,
  }))
);

const NotFound = lazy(() =>
  import('./components/NotFound').then((m) => ({
    default: m.NotFound,
  }))
);

type RouteKey = '/' | '/privacy' | '/terms' | '404';

const BUILD_PREFIX = '/build';

function normalizeRoute(pathname: string): RouteKey {
  const stripped = pathname.replace(/^\/build(?=\/|$)/, '') || '/';
  const clean = stripped.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html') return '/';
  if (clean === '/privacy') return '/privacy';
  if (clean === '/terms') return '/terms';
  return '404';
}

function resolveBrowserPath(routePath: string): string {
  const usesBuildPrefix =
    window.location.pathname === BUILD_PREFIX ||
    window.location.pathname.startsWith(`${BUILD_PREFIX}/`) ||
    import.meta.env.BASE_URL.startsWith(`${BUILD_PREFIX}/`);

  if (!usesBuildPrefix) return routePath;
  return routePath === '/' ? BUILD_PREFIX : `${BUILD_PREFIX}${routePath}`;
}

const ROUTE_META: Record<
  RouteKey,
  { title: string; description: string; canonical: string }
> = {
  '/': {
    title: 'incubr.com/build — Design & Execution Studio',
    description:
      'Incubr Build (incubr.com/build) is a design and execution studio for companies that refuse to choose between quality and results. We design, build, grow, and enable brands that run themselves.',
    canonical: 'https://incubr.com/build',
  },
  '/privacy': {
    title: 'Privacy Policy — incubr.com/build',
    description:
      'Learn how Incubr Build (incubr.com/build) handles sprint applications, essential storage, and privacy-first analytics.',
    canonical: 'https://incubr.com/build/privacy',
  },
  '/terms': {
    title: 'Terms of Service — incubr.com/build',
    description:
      'Terms of Service for Incubr Build (incubr.com/build) sprint engagements, intellectual property, and website usage.',
    canonical: 'https://incubr.com/build/terms',
  },
  '404': {
    title: '404 Not Found — incubr.com/build',
    description: 'The requested page could not be found on incubr.com/build.',
    canonical: 'https://incubr.com/build',
  },
};

export function App() {
  const [route, setRoute] = useState<RouteKey>(() =>
    normalizeRoute(window.location.pathname)
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSprint, setSelectedSprint] = useState<
    SprintTrack | 'Not sure yet'
  >('Scale Sprint');
  const [consent, setConsent] = useState<ConsentLevel>(() => getConsent());
  const [showConsentBanner, setShowConsentBanner] = useState(false);

  useEffect(() => {
    if (getConsent() !== null) return;
    const t = setTimeout(() => setShowConsentBanner(true), 2200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[route];
    document.title = meta.title;
    const updates: Array<[string, string, string]> = [
      ['meta[name="description"]', 'content', meta.description],
      ['link[rel="canonical"]', 'href', meta.canonical],
      ['meta[property="og:title"]', 'content', meta.title],
      ['meta[property="og:description"]', 'content', meta.description],
      ['meta[property="og:url"]', 'content', meta.canonical],
      ['meta[name="robots"]', 'content', route === '404' ? 'noindex, nofollow' : 'index, follow'],
    ];
    for (const [selector, attr, value] of updates) {
      document.querySelector(selector)?.setAttribute(attr, value);
    }
  }, [route]);

  const navigate = (path: string, hash?: string) => {
    const nextRoute = normalizeRoute(path);
    const fullPath = resolveBrowserPath(path);
    const targetUrl = hash ? `${fullPath}${hash}` : fullPath;
    if (window.location.pathname !== fullPath || hash) {
      window.history.pushState({}, '', targetUrl);
    }
    setRoute(nextRoute);

    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash.slice(1));
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openApplyModal = (
    sprint: SprintTrack | 'Not sure yet' = 'Scale Sprint'
  ) => {
    setSelectedSprint(sprint);
    setModalOpen(true);
    trackEvent('apply_modal_open', { sprint });
  };

  const handleCookieAccept = (level: Exclude<ConsentLevel, null>) => {
    saveConsent(level);
    setConsent(level);
    setShowConsentBanner(false);
  };

  return (
    <div className="relative min-h-screen bg-[#0e0e0c] text-[#f6f5f0] overflow-x-hidden">
      <Navbar
        onApply={() => openApplyModal('Not sure yet')}
        onNavigate={navigate}
      />

      <Suspense fallback={null}>
        {route === '/' ? (
          <main id="main-content">
            <StudioEngineStage onApply={() => openApplyModal('Not sure yet')} />
            <LogoStrip />
            <WhatWeDo onSelectSprint={(sprint) => openApplyModal(sprint)} />
            <Testimonials onApply={() => openApplyModal('Not sure yet')} />
            <HowWeWork />
            <Sprints onSelectSprint={(sprint) => openApplyModal(sprint)} />
            <Process />
            <Faq onApply={() => openApplyModal('Not sure yet')} />
          </main>
        ) : (
          <main id="main-content">
            {route === '/privacy' && (
              <PrivacyPage onNavigateHome={() => navigate('/')} />
            )}
            {route === '/terms' && (
              <TermsPage onNavigateHome={() => navigate('/')} />
            )}
            {route === '404' && (
              <NotFound
                onNavigateHome={() => navigate('/')}
                onApply={() => openApplyModal('Not sure yet')}
              />
            )}
          </main>
        )}
      </Suspense>

      <CtaFooter
        onApply={() => openApplyModal('Not sure yet')}
        onNavigate={navigate}
        onOpenCookieSettings={() => setShowConsentBanner(true)}
      />

      <StickyLetsTalk
        onClick={() => openApplyModal('Not sure yet')}
        hidden={modalOpen}
      />

      <Suspense fallback={null}>
        {modalOpen && (
          <ApplyModal
            open={modalOpen}
            initialSprint={selectedSprint}
            onClose={() => setModalOpen(false)}
          />
        )}
      </Suspense>

      <CookieConsent
        visible={showConsentBanner}
        onAccept={handleCookieAccept}
        onOpenPrivacy={() => {
          setShowConsentBanner(false);
          navigate('/privacy');
        }}
        onClose={() => setShowConsentBanner(false)}
      />

      {consent !== 'essential' && <Analytics />}
    </div>
  );
}

export default App;
