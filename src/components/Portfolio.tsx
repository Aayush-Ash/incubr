import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ArrowRight, X, Check } from 'lucide-react';
import {
  PORTFOLIO_PROJECTS,
  type PortfolioProject,
  type ProjectCategory,
  type SprintTrack,
} from '../data/studioData';
import { Reveal } from './Reveal';
import { trackEvent } from '../utils/analytics';

interface PortfolioProps {
  onSelectSprint: (sprint: SprintTrack) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Commerce',
  'Product & SaaS',
  'Editorial',
];

export function Portfolio({ onSelectSprint }: PortfolioProps) {
  const [filter, setFilter] = useState<ProjectCategory>('All');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(
    null
  );

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeProject]);

  const visibleProjects =
    filter === 'All'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === filter);

  const openProject = (project: PortfolioProject) => {
    setActiveProject(project);
    trackEvent('portfolio_open', { project: project.title });
  };

  return (
    <section
      id="work"
      className="relative z-10 bg-[#efe9dc]/96 backdrop-blur-md text-[#11100e] py-20 sm:py-28 scroll-mt-16 border-y border-[#11100e]/10"
    >
      <div className="mx-auto max-w-[1220px] px-6 sm:px-10">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div>
              <p className="eyebrow text-[#6a645a] mb-5">PROOF OF WORK</p>
              <h2 className="font-display font-bold tracking-[-0.03em] leading-[1.03] text-[36px] sm:text-[48px] lg:text-[54px] text-[#11100e]">
                Selected work,
                <br />
                shipped in sprints.
              </h2>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-5">
              <p className="max-w-[400px] text-[14.5px] sm:text-[15px] leading-[1.6] text-[#4e4a42] lg:text-right">
                Real storefronts, editorial platforms, and SaaS tools designed,
                engineered, and wired for conversion. Click any project to
                inspect the build.
              </p>

              {/* Category Filter Pills */}
              <div
                className="flex flex-wrap gap-2"
                role="tablist"
                aria-label="Filter portfolio projects"
              >
                {CATEGORIES.map((cat) => {
                  const selected = filter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setFilter(cat)}
                      className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#11100e] text-[#f6f5f0] shadow-sm'
                          : 'border border-[#11100e]/15 bg-[#faf7f0] text-[#4e4a42] hover:border-[#11100e]/35 hover:text-[#11100e]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Project Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-6 gap-6">
          {visibleProjects.map((project, idx) => {
            // Top 2 cards span 3 cols each (2-up) when showing All; remaining 3 span 2 cols each (3-up)
            const spanClass =
              visibleProjects.length === 5
                ? idx < 2
                  ? 'md:col-span-3'
                  : 'md:col-span-2'
                : 'md:col-span-3';

            return (
              <Reveal key={project.id} delay={idx * 65} className={spanClass}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#11100e]/12 bg-[#faf7f0] shadow-[0_18px_40px_-24px_rgba(17,16,14,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#fc4d18]/60 hover:bg-white hover:shadow-[0_24px_54px_-20px_rgba(17,16,14,0.35)]">
                  <button
                    type="button"
                    onClick={() => openProject(project)}
                    className="relative block w-full overflow-hidden bg-[#141311] text-left cursor-pointer"
                    aria-label={`View ${project.title} case study`}
                  >
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      width={1024}
                      height={552}
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <span className="absolute top-3.5 left-3.5 rounded-full bg-[#11100e]/85 backdrop-blur-sm px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#f6f5f0]">
                      {project.category}
                    </span>
                    <span className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#fc4d18] text-white opacity-0 shadow-md transition-all duration-200 group-hover:opacity-100">
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="font-mono text-[10.5px] text-[#6a645a] mb-1">
                        {project.metric}
                      </p>
                      <h3 className="font-display text-[22px] font-bold tracking-[-0.02em] text-[#11100e]">
                        {project.title}
                      </h3>

                      <p className="mt-1.5 text-[13px] font-semibold text-[#db4114]">
                        {project.tagline}
                      </p>

                      <p className="mt-2.5 text-[13.5px] leading-[1.55] text-[#4e4a42]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#11100e]/10 pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-[#efe9dc] px-2 py-0.5 font-mono text-[10px] text-[#3d3a34]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => openProject(project)}
                        className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#11100e] transition-colors hover:text-[#fc4d18] cursor-pointer"
                      >
                        <span>Inspect</span>
                        <ArrowRight aria-hidden="true" className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* Case Study Lightbox Modal */}
      {activeProject &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-backdrop-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            onClick={() => setActiveProject(null)}
          >
          <div
            className="relative w-full max-w-[780px] max-h-[90vh] overflow-y-auto rounded-2xl border border-[#11100e]/15 bg-[#efe9dc] text-[#11100e] shadow-2xl animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              aria-label="Close project preview"
              className="absolute right-4 top-4 z-10 rounded-full bg-[#11100e]/85 p-2 text-white transition-transform hover:rotate-90 hover:bg-[#fc4d18] cursor-pointer"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>

            <div className="overflow-hidden bg-[#141311]">
              <img
                src={activeProject.image}
                alt={activeProject.imageAlt}
                width={1024}
                height={552}
                className="w-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#db4114]">
                  {activeProject.category} &bull; {activeProject.year}
                </span>
                <span className="rounded-full bg-[#11100e] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#f6f5f0]">
                  {activeProject.metric}
                </span>
              </div>

              <h3
                id="case-study-title"
                className="mt-3 font-display text-[30px] font-bold tracking-[-0.02em]"
              >
                {activeProject.title}
              </h3>

              <p className="mt-1 text-[14px] font-semibold text-[#db4114]">
                {activeProject.tagline}
              </p>

              <p className="mt-4 text-[14.5px] leading-[1.65] text-[#3d3a34]">
                {activeProject.summary}
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[#11100e]/10 pt-5">
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#6a645a] mb-2.5">
                    Deliverables
                  </p>
                  <ul className="space-y-2">
                    {activeProject.deliverables.map((d) => (
                      <li
                        key={d}
                        className="flex items-center gap-2 text-[13px] font-medium text-[#11100e]"
                      >
                        <Check
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-[#fc4d18]"
                        />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#6a645a] mb-2.5">
                      Stack &amp; Approach
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProject.stack.map((s) => (
                        <span
                          key={s}
                          className="rounded-md border border-[#11100e]/12 bg-[#faf7f0] px-2.5 py-1 font-mono text-[11px] text-[#11100e]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const sprint = activeProject.recommendedSprint;
                      setActiveProject(null);
                      onSelectSprint(sprint);
                    }}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#fc4d18] px-5 py-3 text-[13px] font-semibold text-white transition-all hover:bg-[#e54110] cursor-pointer"
                  >
                    <span>Start a {activeProject.recommendedSprint}</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
