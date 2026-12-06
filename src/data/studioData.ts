export type SprintTrack = 'Launch Sprint' | 'Scale Sprint' | 'Custom';

export interface HeroMetric {
  label: string;
  value: string;
}

export interface StageCapability {
  title: string;
  description: string;
}

export interface JourneyStage {
  step: string;
  title: string;
  tagline: string;
  summary: string;
  image: string;
  imageAlt: string;
  capabilities: StageCapability[];
}

export interface StudioRule {
  number: string;
  title: string;
  description: string;
}

export interface SprintPackage {
  id: SprintTrack;
  eyebrow: string;
  title: string;
  description: string;
  features: string[];
  featured?: boolean;
  badge?: string;
}

export interface ProcessStep {
  step: string;
  index: number;
  title: string;
  description: string;
}

export type ProjectCategory = 'All' | 'Commerce' | 'Product & SaaS' | 'Editorial';

export interface PortfolioProject {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  tagline: string;
  summary: string;
  deliverables: string[];
  stack: string[];
  metric: string;
  recommendedSprint: SprintTrack;
  image: string;
  imageAlt: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  project: string;
  outcome: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const NAV_LINKS = [
  { label: 'What we do', href: '#what-we-do' },
  { label: 'How we work', href: '#how-we-work' },
  { label: 'Sprints', href: '#sprints' },
  { label: 'FAQ', href: '#faq' },
] as const;

export const HERO_METRICS: HeroMetric[] = [
  { label: 'Sprints', value: 'set outcomes that ship' },
  { label: 'Day one', value: 'value from the first meeting' },
  { label: 'v1 → vN', value: 'each launch keeps evolving' },
];

export const BASE_ASSET_URL = import.meta.env.BASE_URL || '/';

export const JOURNEY_STAGES: JourneyStage[] = [
  {
    step: 'STEP 01',
    title: 'Design',
    tagline: 'Make it clear. Make it yours.',
    summary:
      'Interfaces and identities that feel effortless, convert well and stand unmistakably like you.',
    image: `${BASE_ASSET_URL}images/stage-design.webp`,
    imageAlt: 'Layered smoked-glass Swiss grid UI planes with a warm ember edge highlight',
    capabilities: [
      {
        title: 'UX/UI Design',
        description:
          'Research-led flows, design systems and interfaces built to convert.',
      },
      {
        title: 'Visual ID & Branding',
        description:
          'Cohesive brand, visual identity and a distinctive presence.',
      },
    ],
  },
  {
    step: 'STEP 02',
    title: 'Build',
    tagline: 'Ship fast. Ship solid.',
    summary:
      'Production-grade sites and apps on the right platform for your stage, with no bloat or re-work.',
    image: `${BASE_ASSET_URL}images/stage-build.webp`,
    imageAlt: 'Precision-milled matte black aluminum blocks interlocking with dark glass and an ember seam',
    capabilities: [
      {
        title: 'Custom Websites',
        description: 'Fast, accessible, bespoke builds on modern stacks.',
      },
      {
        title: 'Shopify',
        description: 'Storefronts, themes and apps tuned for conversion.',
      },
      {
        title: 'WordPress',
        description: 'Flexible editorial builds teams can own and run.',
      },
    ],
  },
  {
    step: 'STEP 03',
    title: 'Grow',
    tagline: 'Put it in front of the right people.',
    summary:
      'Paid and earned attention, pointed at outcomes instead of vanity metrics.',
    image: `${BASE_ASSET_URL}images/stage-grow.webp`,
    imageAlt: 'Ascending translucent obsidian prism waves with glowing vermilion-orange trajectory lines',
    capabilities: [
      {
        title: 'Performance Marketing',
        description:
          'Paid acquisition, creative testing and clear attribution.',
      },
      {
        title: 'PR & Media',
        description:
          'Stories, placements and launches that build credibility.',
      },
    ],
  },
  {
    step: 'STEP 04',
    title: 'Enable',
    tagline: 'Make it run without us.',
    summary:
      'The systems, data and know-how that keep your product compounding after launch.',
    image: `${BASE_ASSET_URL}images/stage-enable.webp`,
    imageAlt: 'Concentric dark carbon and smoked glass gyroscopic rings orbiting a glowing orange core',
    capabilities: [
      {
        title: 'Analytics & Conversion Tracking',
        description:
          'Clean data you can trust, from first click to closed deal.',
      },
      {
        title: 'CRM & Automation',
        description: 'Pipelines and workflows that follow up for you.',
      },
      {
        title: 'Ongoing Support',
        description: 'Post-launch retainers when you want us on call.',
      },
      {
        title: 'Team Handover & Training',
        description:
          'Docs and training so your people own what we built.',
      },
    ],
  },
];

export const STUDIO_RULES: StudioRule[] = [
  {
    number: '01',
    title: 'Work in Sprints',
    description:
      'Short cycles, clear deliverables, no long-winded retainers. You see real progress every couple of weeks, not at the end of a quarter.',
  },
  {
    number: '02',
    title: 'Aim to Evolve',
    description:
      'Every launch is v1. We measure, learn and keep improving, because what you ship first is the start of the work.',
  },
  {
    number: '03',
    title: 'Give Value from Day-One',
    description:
      'Useful from the first meeting, not the first invoice. Expect sharp thinking and concrete next steps on our very first call.',
  },
];

export const SPRINT_PACKAGES: SprintPackage[] = [
  {
    id: 'Launch Sprint',
    eyebrow: 'DESIGN + BUILD',
    title: 'Launch Sprint',
    description:
      'Go from idea or outdated site to a polished, high-converting product in weeks.',
    features: [
      'UX/UI or brand direction',
      'Custom, Shopify or WordPress build',
      'Launch-ready QA and performance',
      'Analytics set up from day one',
    ],
  },
  {
    id: 'Scale Sprint',
    eyebrow: 'GROW + ENABLE',
    title: 'Scale Sprint',
    badge: 'RECOMMENDED',
    featured: true,
    description:
      'Already live? Turn your product into a growth engine with traffic, tracking and automation.',
    features: [
      'Performance marketing and PR',
      'Conversion tracking and dashboards',
      'CRM pipelines and automation',
      'Team handover and training',
    ],
  },
  {
    id: 'Custom',
    eyebrow: 'MIX AND MATCH',
    title: 'Custom',
    description:
      'Need something specific? Combine any services across the four pillars into a sprint planned for you.',
    features: [
      'Any combination of services',
      'Flexible sprint length',
      'Ongoing support options',
      'Scoped after discovery',
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: 'STEP 01',
    index: 1,
    title: 'Apply',
    description:
      'Tell us about your company and what you want to achieve. It takes about five minutes.',
  },
  {
    step: 'STEP 02',
    index: 2,
    title: 'Discovery call',
    description:
      "A focused conversation about goals, constraints and what success looks like. You'll leave with ideas either way.",
  },
  {
    step: 'STEP 03',
    index: 3,
    title: 'Sprint plan',
    description:
      'A clear scope, timeline and deliverables for your first sprint, with no vague retainers.',
  },
  {
    step: 'STEP 04',
    index: 4,
    title: 'Build & ship',
    description:
      'We design, build and launch in short cycles, with check-ins you can actually see progress in.',
  },
  {
    step: 'STEP 05',
    index: 5,
    title: 'Evolve',
    description:
      'We measure what shipped, learn from it and plan the next sprint. v1 becomes v2.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How long is a typical sprint?',
    answer:
      'Most Launch and Scale sprints run in two-week cycles with fixed deliverables at the end of every sprint. Larger custom builds stack two to four sprints back-to-back with live check-ins throughout.',
  },
  {
    question: 'Do we own the code, designs, and accounts after launch?',
    answer:
      'Yes, 100%. Every repository, Figma design system, analytics workspace, ad account, and CRM pipeline lives under your company accounts. Our Enable stage includes documentation and team training so nothing is locked behind us.',
  },
  {
    question: 'What happens during the discovery call?',
    answer:
      'It is a focused 30-minute working session—no sales fluff. We audit your current product, conversion funnel, or brand gaps and give you concrete next steps on the call whether we work together or not.',
  },
  {
    question: 'Can we combine design, engineering, and growth in one engagement?',
    answer:
      'Yes. That is why Incubr Build exists. Instead of coordinating separate agencies and freelancers, you can run a Launch Sprint for design + build, follow it with a Scale Sprint for acquisition + automation, or pick Custom to mix across all four pillars.',
  },
  {
    question: 'How is pricing structured?',
    answer:
      'We scope per sprint with clear, fixed deliverables before kickoff—no open-ended hourly retainers. After your discovery call, we send a transparent Sprint Plan outlining scope, timeline, and investment.',
  },
  {
    question: 'How quickly can we start?',
    answer:
      'We review every application within two business days and limit active engagements so each team gets senior focus. Discovery calls are usually scheduled the same week, with sprint kickoff the following Monday.',
  },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'katyuri',
    title: 'Katyuri',
    category: 'Commerce',
    year: '2026',
    tagline: 'A Legacy, Reimagined — Luxury Heritage Flagship',
    summary:
      'Seven-chapter cinematic storytelling and high-jewelry commerce experience blending Kumaon heritage aesthetics with smooth chapter navigation and direct collection discovery.',
    deliverables: [
      'Editorial Art Direction',
      'Chapter-Based Film Hero',
      'Custom Luxury Storefront',
    ],
    stack: ['React', 'Tailwind CSS', 'Motion'],
    metric: '7-Chapter Immersive Flagship',
    recommendedSprint: 'Launch Sprint',
    image: '/work/katyuri.webp',
    imageAlt: 'Katyuri luxury heritage jewelry website featuring A Legacy Reimagined hero',
  },
  {
    id: 'mora-mori',
    title: 'Mora · Mori',
    category: 'Commerce',
    year: '2026',
    tagline: 'Interactive Product Storytelling & Ritual Commerce',
    summary:
      'High-converting D2C wellness storefront for the Mugwort Hammer featuring interactive ingredient hotspots, 15-second ritual video triggers, and clear benefit callouts.',
    deliverables: [
      'Conversion UX/UI Design',
      'Interactive Hotspot Diagrams',
      'Shopify Storefront Build',
    ],
    stack: ['Shopify', 'Custom Liquid', 'Analytics'],
    metric: 'Interactive Hotspot D2C Flow',
    recommendedSprint: 'Scale Sprint',
    image: '/work/mora-mori.webp',
    imageAlt: 'Mora Mori Mugwort Hammer wellness product landing page with interactive callouts',
  },
  {
    id: 'lovneet',
    title: 'Nutrition by Lovneet',
    category: 'Editorial',
    year: '2026',
    tagline: 'Clinical Care Platform & 3-Tap Intake Funnel',
    summary:
      'Warm editorial authority platform built around 10K+ client transformations, featuring an interactive 3-tap Care Finder and instant WhatsApp Care onboarding.',
    deliverables: [
      'Brand & Editorial Architecture',
      '3-Tap Care Finder Funnel',
      'WhatsApp & CRM Lead Routing',
    ],
    stack: ['Next.js', 'CRM Automation', 'WhatsApp API'],
    metric: '10K+ Clients · 14+ Yrs Proof',
    recommendedSprint: 'Scale Sprint',
    image: '/work/lovneet.webp',
    imageAlt: 'Nutrition by Lovneet editorial clinical nutrition website with Care Finder CTA',
  },
  {
    id: 'lead-desk',
    title: 'Lead Desk',
    category: 'Product & SaaS',
    year: '2026',
    tagline: 'Editorial CSV Pipeline & Zero-Lock-In Workspace',
    summary:
      'High-contrast SaaS workspace turning raw spreadsheets into curated sales momentum with instant CSV-only ingestion, light/dark modes, and friction-free export.',
    deliverables: [
      'Product UX & Design System',
      'Client-Side CSV Engine',
      'SaaS Frontend Engineering',
    ],
    stack: ['React', 'TypeScript', 'Edge Deploy'],
    metric: 'Zero-Backend CSV Pipeline',
    recommendedSprint: 'Custom',
    image: '/work/lead-desk.webp',
    imageAlt: 'Lead Desk Editorial SaaS landing page for CSV pipeline ingestion',
  },
  {
    id: 'aayush-kumar',
    title: 'Aayush Kumar',
    category: 'Editorial',
    year: '2026',
    tagline: 'Cinematic 360° Scroll Portfolio Experience',
    summary:
      'Interactive creative-technologist portfolio pairing floating frosted navigation with a warm backlit 360° scroll sequence and crisp typographic contrast.',
    deliverables: [
      'Creative Direction',
      '360° Scroll Sequence',
      'Performance Optimization',
    ],
    stack: ['WebGL', 'React', 'GLSL'],
    metric: '60fps Scroll Choreography',
    recommendedSprint: 'Launch Sprint',
    image: '/work/aayush-kumar.webp',
    imageAlt: 'Aayush Kumar creative technologist portfolio featuring 360 scroll sequence',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      'Instead of waiting months for three disconnected agencies to align, we had a cohesive flagship direction and working build inside our very first sprint.',
    author: 'Founder, Heritage Commerce',
    role: 'Luxury & Editorial Brand',
    project: 'Katyuri · Launch Sprint',
    outcome: '7-chapter storytelling live',
  },
  {
    quote:
      'Every design decision was tied directly to how visitors convert—interactive product hotspots, crisp copy hierarchy, and clean tracking from click to checkout.',
    author: 'Product Lead, D2C Wellness',
    role: 'Consumer Health & Rituals',
    project: 'Mora · Mori · Scale Sprint',
    outcome: 'Conversion-first storefront',
  },
  {
    quote:
      'They simplified our entire client intake into a 3-tap Care Finder and handed over a system our internal team could run effortlessly from day one.',
    author: 'Clinical Practice Team',
    role: 'Health & Nutrition Platform',
    project: 'Nutrition by Lovneet · Enable',
    outcome: 'Automated Care routing',
  },
];
