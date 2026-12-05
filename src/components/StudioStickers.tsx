import { useState } from 'react';

interface StickerProps {
  className?: string;
}

/**
 * Tactile die-cut SVG stickers matching the incubr .build editorial palette.
 * Hover to peel/lift, click to pop!
 */
export function DayOneSticker({ className = '' }: StickerProps) {
  const [popped, setPopped] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setPopped((p) => !p)}
      aria-label="Day one value studio sticker"
      className={`group inline-block select-none transition-all duration-300 ease-out cursor-pointer ${
        popped ? 'rotate-2 scale-110' : '-rotate-6 hover:rotate-0 hover:scale-105 hover:-translate-y-1'
      } ${className}`}
    >
      <div className="rounded-full border-2 border-[#f6f5f0] bg-[#fc4d18] px-4 py-1.5 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.75)]">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-white">
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          DAY ONE VALUE
        </span>
      </div>
    </button>
  );
}

export function RunsItselfSeal({ className = '' }: StickerProps) {
  const [spun, setSpun] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setSpun((s) => !s)}
      aria-label="Runs itself circular studio seal"
      className={`group inline-block select-none transition-transform duration-500 ease-out cursor-pointer ${
        spun ? 'rotate-[195deg] scale-105' : 'rotate-12 hover:rotate-0 hover:scale-105'
      } ${className}`}
    >
      <svg
        viewBox="0 0 110 110"
        className="h-20 w-20 sm:h-24 sm:w-24 drop-shadow-[0_12px_22px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      >
        <circle cx="55" cy="55" r="51" fill="#F6F5F0" />
        <circle cx="55" cy="55" r="46" fill="#141311" />
        <circle
          cx="55"
          cy="55"
          r="42"
          fill="none"
          stroke="#FC4D18"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <text
          x="55"
          y="46"
          textAnchor="middle"
          fill="#FC4D18"
          fontFamily="JetBrains Mono, monospace"
          fontSize="9"
          fontWeight="700"
          letterSpacing="1.6"
        >
          RUNS
        </text>
        <text
          x="55"
          y="60"
          textAnchor="middle"
          fill="#F6F5F0"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="13"
          fontWeight="800"
          letterSpacing="-0.4"
        >
          ITSELF
        </text>
        <text
          x="55"
          y="74"
          textAnchor="middle"
          fill="#8A867E"
          fontFamily="JetBrains Mono, monospace"
          fontSize="7.5"
          letterSpacing="1.4"
        >
          v1 → vN
        </text>
      </svg>
    </button>
  );
}

export function SprintBadgeSticker({ className = '' }: StickerProps) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-lg border-2 border-[#f6f5f0] bg-[#141311] px-3.5 py-1.5 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.75)] rotate-3 transition-transform duration-300 hover:rotate-0 hover:-translate-y-0.5 select-none ${className}`}
    >
      <span className="h-2 w-2 rounded-full bg-[#fc4d18]" />
      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f6f5f0]">
        2-WK SPRINTS
      </span>
      <span className="rounded bg-[#fc4d18] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
        100% OWNED
      </span>
    </div>
  );
}

const STICKER_PACK = [
  {
    id: 'ship-v1',
    label: 'SHIP v1',
    sub: 'NO BLOAT',
    bg: 'bg-[#f6f5f0]',
    text: 'text-[#11100e]',
    accent: 'bg-[#fc4d18] text-white',
    tilt: '-rotate-3',
  },
  {
    id: 'day-one',
    label: 'DAY ONE',
    sub: 'REAL VALUE',
    bg: 'bg-[#fc4d18]',
    text: 'text-white',
    accent: 'bg-[#11100e] text-[#f6f5f0]',
    tilt: 'rotate-2',
  },
  {
    id: 'four-pillars',
    label: '04 STAGES',
    sub: 'ZERO HANDOFF',
    bg: 'bg-[#141311]',
    text: 'text-[#f6f5f0]',
    accent: 'bg-[#fc4d18] text-white',
    tilt: '-rotate-2',
  },
  {
    id: 'evolve',
    label: 'v1 → vN',
    sub: 'COMPOUNDING',
    bg: 'bg-[#f6f5f0]',
    text: 'text-[#11100e]',
    accent: 'bg-[#11100e] text-[#fc4d18]',
    tilt: 'rotate-3',
  },
] as const;

export function StudioStickerPack() {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {STICKER_PACK.map((st) => {
        const active = activeId === st.id;
        return (
          <button
            key={st.id}
            type="button"
            onClick={() => setActiveId(active ? null : st.id)}
            aria-pressed={active}
            className={`group inline-flex items-center gap-2 rounded-full border-2 border-[#f6f5f0] px-3.5 py-1.5 shadow-[0_10px_22px_-8px_rgba(0,0,0,0.7)] transition-all duration-250 cursor-pointer ${st.bg} ${st.text} ${
              active
                ? 'rotate-0 scale-110 ring-2 ring-[#fc4d18]/60'
                : `${st.tilt} hover:rotate-0 hover:scale-105 hover:-translate-y-0.5`
            }`}
          >
            <span className="font-display text-[11px] font-extrabold tracking-tight">
              {st.label}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.08em] ${st.accent}`}
            >
              {st.sub}
            </span>
          </button>
        );
      })}
    </div>
  );
}
