import { ArrowLeft } from 'lucide-react';

interface LegalPageProps {
  onNavigateHome: () => void;
}

export function PrivacyPage({ onNavigateHome }: LegalPageProps) {
  return (
    <section className="relative z-10 mx-auto max-w-[820px] px-6 sm:px-10 pt-32 pb-24 text-[#f6f5f0]">
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onNavigateHome();
        }}
        className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.12em] text-[#fc4d18] hover:underline underline-offset-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to studio</span>
      </a>

      <div className="mt-8 rounded-2xl border border-white/[0.1] bg-[#141311]/75 backdrop-blur-md p-7 sm:p-11">
        <p className="eyebrow text-[#8a867e]">LEGAL</p>
        <h1 className="mt-4 font-display text-[36px] sm:text-[48px] font-bold tracking-[-0.03em] leading-[1.05]">
          Privacy Policy
        </h1>
        <p className="mt-3 font-mono text-[11.5px] text-[#8a867e]">
          Last updated: December 5, 2026 &bull; Incubr Build
        </p>

        <div className="mt-8 space-y-6 text-[14.5px] leading-[1.7] text-[#c4bfb5]">
          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#f6f5f0]">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you submit a sprint application or contact Incubr Build, we
              collect only the details you choose to share—such as your name,
              work email, company name, website URL, and project goals.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#f6f5f0]">
              2. How We Use Your Information
            </h2>
            <p className="mt-2">
              We use your submitted information strictly to review your inquiry,
              schedule discovery calls, and prepare sprint proposals. We never
              sell, rent, or trade your contact details to third parties.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#f6f5f0]">
              3. Cookies &amp; Analytics
            </h2>
            <p className="mt-2">
              We store a minimal preference key in your browser&apos;s{' '}
              <code>localStorage</code> to remember your cookie consent choice.
              Privacy-first Vercel Web Analytics only records aggregated page
              and interaction metrics when permitted by your consent settings.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#f6f5f0]">
              4. Data Retention &amp; Your Rights
            </h2>
            <p className="mt-2">
              You may request access to, correction of, or deletion of any
              personal information we hold at any time by emailing{' '}
              <a
                href="mailto:hello@incubr.com"
                className="text-[#fc4d18] underline underline-offset-4"
              >
                hello@incubr.com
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
    <section className="relative z-10 mx-auto max-w-[820px] px-6 sm:px-10 pt-32 pb-24 text-[#f6f5f0]">
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onNavigateHome();
        }}
        className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.12em] text-[#fc4d18] hover:underline underline-offset-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to studio</span>
      </a>

      <div className="mt-8 rounded-2xl border border-white/[0.1] bg-[#141311]/75 backdrop-blur-md p-7 sm:p-11">
        <p className="eyebrow text-[#8a867e]">LEGAL</p>
        <h1 className="mt-4 font-display text-[36px] sm:text-[48px] font-bold tracking-[-0.03em] leading-[1.05]">
          Terms of Service
        </h1>
        <p className="mt-3 font-mono text-[11.5px] text-[#8a867e]">
          Last updated: December 5, 2026 &bull; Incubr Build
        </p>

        <div className="mt-8 space-y-6 text-[14.5px] leading-[1.7] text-[#c4bfb5]">
          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#f6f5f0]">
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
            <h2 className="font-display text-[18px] font-semibold text-[#f6f5f0]">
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
            <h2 className="font-display text-[18px] font-semibold text-[#f6f5f0]">
              3. Acceptable Use &amp; Availability
            </h2>
            <p className="mt-2">
              You agree not to misuse, scrape, or disrupt the site&apos;s
              services. While we aim for uninterrupted availability, the site is
              provided &ldquo;as is&rdquo; without warranties of any kind.
            </p>
          </section>

          <section>
            <h2 className="font-display text-[18px] font-semibold text-[#f6f5f0]">
              4. Contact
            </h2>
            <p className="mt-2">
              Questions regarding these terms can be sent to{' '}
              <a
                href="mailto:hello@incubr.com"
                className="text-[#fc4d18] underline underline-offset-4"
              >
                hello@incubr.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
