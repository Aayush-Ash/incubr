import { ArrowLeft } from 'lucide-react';

interface LegalPageProps {
  onNavigateHome: () => void;
}

export function PrivacyPage({ onNavigateHome }: LegalPageProps) {
  return (
    <section className="relative z-20 mx-auto max-w-[860px] px-5 sm:px-10 pt-28 pb-20">
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onNavigateHome();
        }}
        className="inline-flex items-center gap-2 rounded-full bg-[#efe9dc]/90 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#11100e] hover:bg-white"
      >
        <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5 text-[#fc4d18]" />
        <span>Back to studio</span>
      </a>

      <div className="mt-6 rounded-3xl border border-[#11100e]/10 bg-[#efe9dc]/94 backdrop-blur-md p-7 sm:p-11 text-[#11100e] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)]">
        <p className="eyebrow text-[#6a645a]">LEGAL</p>
        <h1 className="mt-4 font-display text-[36px] sm:text-[48px] font-bold tracking-[-0.03em] leading-[1.05]">
          Privacy Policy
        </h1>
        <p className="mt-3 font-mono text-[11.5px] text-[#6a645a]">
          Last updated: December 5, 2026 &bull; Incubr Build
        </p>

        <div className="mt-8 space-y-6 text-[14.5px] leading-[1.7] text-[#3d3a34]">
          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#11100e]">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you submit a sprint application or contact Incubr Build, we
              collect only the details you choose to share—such as your name,
              role, WhatsApp number, email address, brand name, website or social
              handle, and project goals.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#11100e]">
              2. How We Use Your Information
            </h2>
            <p className="mt-2">
              We use your submitted information strictly to review your inquiry,
              schedule discovery calls, and prepare sprint proposals. We never
              sell, rent, or trade your contact details to third parties.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#11100e]">
              3. Cookies &amp; Analytics
            </h2>
            <p className="mt-2">
              We store minimal preference keys in your browser&apos;s{' '}
              <code className="rounded bg-[#11100e]/8 px-1.5 py-0.5 text-[13px]">
                localStorage
              </code>{' '}
              to remember your cookie consent choice and save your onboarding
              brief draft in progress. Privacy-first Vercel Web Analytics only
              records aggregated page and interaction metrics when permitted by
              your consent settings.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#11100e]">
              4. Data Retention &amp; Your Rights
            </h2>
            <p className="mt-2">
              You may request access to, correction of, or deletion of any
              personal information we hold at any time by emailing{' '}
              <a
                href="mailto:products@incubr.com"
                className="font-medium text-[#db4114] underline underline-offset-4"
              >
                products@incubr.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}

export function TermsPage({ onNavigateHome }: LegalPageProps) {
  return (
    <section className="relative z-20 mx-auto max-w-[860px] px-5 sm:px-10 pt-28 pb-20">
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onNavigateHome();
        }}
        className="inline-flex items-center gap-2 rounded-full bg-[#efe9dc]/90 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#11100e] hover:bg-white"
      >
        <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5 text-[#fc4d18]" />
        <span>Back to studio</span>
      </a>

      <div className="mt-6 rounded-3xl border border-[#11100e]/10 bg-[#efe9dc]/94 backdrop-blur-md p-7 sm:p-11 text-[#11100e] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)]">
        <p className="eyebrow text-[#6a645a]">LEGAL</p>
        <h1 className="mt-4 font-display text-[36px] sm:text-[48px] font-bold tracking-[-0.03em] leading-[1.05]">
          Terms of Service
        </h1>
        <p className="mt-3 font-mono text-[11.5px] text-[#6a645a]">
          Last updated: December 5, 2026 &bull; Incubr Build
        </p>

        <div className="mt-8 space-y-6 text-[14.5px] leading-[1.7] text-[#3d3a34]">
          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#11100e]">
              1. Scope of Website
            </h2>
            <p className="mt-2">
              This website provides information about Incubr Build&apos;s
              design, engineering, growth, and enablement sprint services.
              Submitting an application does not create a binding client
              contract until a written Sprint Plan is agreed upon by both
              parties.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#11100e]">
              2. Intellectual Property
            </h2>
            <p className="mt-2">
              All brand assets, copy, interactive 3D shaders, and code on this
              site are owned by Incubr Build unless otherwise stated. For client
              engagements, full ownership of custom deliverables transfers to
              the client upon final sprint completion as specified in the
              Sprint Plan.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#11100e]">
              3. Acceptable Use &amp; Availability
            </h2>
            <p className="mt-2">
              You agree not to misuse, scrape, or disrupt the site&apos;s
              services. While we aim for uninterrupted availability, the site is
              provided &ldquo;as is&rdquo; without warranties of any kind.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#11100e]">
              4. Contact
            </h2>
            <p className="mt-2">
              Questions regarding these terms can be sent to{' '}
              <a
                href="mailto:products@incubr.com"
                className="font-medium text-[#db4114] underline underline-offset-4"
              >
                products@incubr.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
