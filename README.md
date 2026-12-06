<div align="center">

# incubr `.build`

**Built by Aayush Kumar — Software Engineer, Full-Stack Developer & Creative Technologist**

*"Building digital experiences that turn ideas into reality — crafting brands and products that run themselves."*

[![React](https://img.shields.io/badge/React-19-11100e?style=flat-square&logo=react&logoColor=fc4d18)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-11100e?style=flat-square&logo=typescript&logoColor=fc4d18)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.4-11100e?style=flat-square&logo=vite&logoColor=fc4d18)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-11100e?style=flat-square&logo=tailwindcss&logoColor=fc4d18)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js-0.170-11100e?style=flat-square&logo=threedotjs&logoColor=fc4d18)](https://threejs.org/)

[Website (`incubr.build`)](https://incubr.build/) · [GitHub (`@Aayush-Ash`)](https://github.com/Aayush-Ash) · [Repo (`productincubr/incubr`)](https://github.com/productincubr/incubr) · [Email (`kashyapaayush3331@gmail.com`)](mailto:kashyapaayush3331@gmail.com)

</div>

---

## About Me

Hi, I'm **Aayush Kumar** (`@Aayush-Ash`) — a **Software Engineer, Full-Stack Developer, and Creative Technologist** building high-craft web applications, conversion-focused D2C storefronts, interactive 3D WebGL experiences, and automated growth systems.

Most products fail in the handoff between design, engineering, marketing, and operations. I created **incubr `.build`** around one studio workflow that bridges the entire journey in focused sprints:

1. **Design** — Research-driven UX/UI, interactive prototypes, design systems, and distinctive brand identities.
2. **Build** — Production-grade React, Next.js, TypeScript, Shopify Liquid, and headless builds engineered for speed.
3. **Grow** — Conversion rate architecture, performance acquisition loops, and clear attribution.
4. **Enable** — Privacy-first analytics, CRM pipelines, automation, and clean team handover so products keep compounding after launch.

### Core Toolkit

| Discipline | Tools & Technologies |
| --- | --- |
| **Frontend & Creative Dev** | React 19, Next.js, TypeScript, Tailwind CSS v4, Three.js, Custom GLSL Shaders |
| **Design & Prototyping** | Figma, Design Systems, Spatial & Kinetic Motion Choreography |
| **Commerce & CMS** | Shopify (Custom Liquid), WordPress, Editorial Web Platforms |
| **Growth, Data & Infra** | Vercel Edge & Web Analytics, HubSpot CRM, SEO / Structured Schema |

---

## About This Repository (`incubr .build`)

This is the flagship web application for **incubr `.build`**, engineered around a custom real-time WebGL particle simulation layered seamlessly between alternating editorial color bands and content surfaces.

### Standout Engineering Details

- **66,000-Dot Kinetic 3D Engine (`StudioEngineStage.tsx`):**
  - Streams pre-baked float/geometry attributes from `public/studio-engine.bin` with a 96-dot radial progress preloader.
  - Renders via a transparent (`alpha: true`) WebGL canvas using premultiplied `THREE.NormalBlending` shaders (`z-[15]`) layered **above** alternating full-bleed section backdrops (`Obsidian`, `Warm Stone`, `Warm Beige`, `Ember #fc4d18`, `Warm Ivory`) and strictly **behind** all `z-20` text and card boxes.
  - Supports interactive **360° drag orbit**, velocity damping, **click-to-pulse calibration waves**, and scroll-driven **quintic morphing** into a 4-lane architectural flow field that runs smoothly all the way to the footer.
- **6-Step Interactive Onboarding Wizard (`ApplyModal.tsx`):**
  - Step-based dark modal triggered from the Navbar, sprint cards, FAQ, or sticky `"Let's Talk"` CTA (floating pill on desktop, full-width bottom action bar on mobile).
  - Auto-saves progress to `localStorage`, supports step skipping on optional stages, validates inputs, and tracks funnel events via analytics.
- **Production & SEO Readiness:**
  - Dedicated `/privacy`, `/terms`, and custom 404 routes with dynamic `<title>`, `meta[name="description"]`, canonical `<link>`, Open Graph / X social share cards, `robots.txt`, and `sitemap.xml`.
  - Consent-gated Vercel Web Analytics (`CookieConsent.tsx`), skip-to-content navigation, keyboard `Escape` handling across dialogs, and immutable asset cache rules in `vercel.json`.

---

## Project Structure

```text
├── public/
│   ├── images/              # Stage 3D visuals (design, build, grow, enable .webp)
│   ├── studio-engine.bin    # Binary point-cloud attributes for the 66,000-dot WebGL engine
│   ├── og-image.png         # Open Graph & Twitter card preview asset
│   ├── favicon.svg          # Vector favicon + apple-touch-icon.png
│   ├── robots.txt           # Crawler directives
│   └── sitemap.xml          # Route sitemap for / , /privacy, /terms
├── src/
│   ├── components/
│   │   ├── StudioEngineStage.tsx  # Custom WebGL GLSL engine + frosted glass Hero
│   │   ├── ApplyModal.tsx         # 6-step onboarding flow with draft persistence
│   │   ├── StickyLetsTalk.tsx     # Responsive floating pill / mobile bottom bar CTA
│   │   ├── WhatWeDo.tsx           # Interactive 4-stage journey spotlight
│   │   ├── Testimonials.tsx       # Client recommendations & outcomes
│   │   ├── HowWeWork.tsx          # Operating principles
│   │   ├── Sprints.tsx            # Launch, Scale & Custom sprint entry points
│   │   ├── Process.tsx            # End-to-end delivery timeline
│   │   ├── Faq.tsx                # Accessible accordion FAQ
│   │   ├── CtaFooter.tsx          # Ember CTA banner & 4-column studio footer
│   │   ├── CookieConsent.tsx      # Essential vs Analytics consent manager
│   │   ├── LegalPages.tsx         # Privacy Policy & Terms of Service pages
│   │   └── NotFound.tsx           # Custom 404 fallback page
│   ├── data/studioData.ts         # Structured content & navigation data
│   ├── utils/analytics.ts         # Consent-aware Vercel Analytics helpers
│   └── App.tsx                    # Client routing, dynamic SEO meta & layout
├── index.html
└── vercel.json                    # Vercel SPA rewrites, security & cache headers
```

---

## Git & Developer Details

| Field | Details |
| --- | --- |
| **Developer** | Aayush Kumar |
| **GitHub Username** | [`@Aayush-Ash`](https://github.com/Aayush-Ash) |
| **Git Author Email** | [`kashyapaayush3331@gmail.com`](mailto:kashyapaayush3331@gmail.com) |
| **Studio Contact** | [`hello@incubr.com`](mailto:hello@incubr.com) |
| **Personal Repository (`origin`)** | [`github.com/Aayush-Ash/incubr`](https://github.com/Aayush-Ash/incubr) (`main`) |
| **Organization Repository (`productincubr`)** | [`github.com/productincubr/incubr`](https://github.com/productincubr/incubr) (`portfolio-redesign`) |

---

## Local Development & Deployment

```bash
# Clone the repository
git clone https://github.com/Aayush-Ash/incubr.git
cd incubr

# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Type-check & build production bundle
npm run build

# Preview compiled dist/ locally
npm run preview
```

Configured out-of-the-box for **Vercel** via [`vercel.json`](vercel.json) with SPA fallback rewrites, security headers (`X-Content-Type-Options`, `Referrer-Policy`), and immutable caching for `/assets/*` and `/images/*`.

---

<div align="center">
  <sub>Designed & engineered by <strong>Aayush Kumar</strong> (<a href="https://github.com/Aayush-Ash">@Aayush-Ash</a>) · <a href="mailto:kashyapaayush3331@gmail.com">kashyapaayush3331@gmail.com</a> · <a href="mailto:hello@incubr.com">hello@incubr.com</a></sub>
</div>
