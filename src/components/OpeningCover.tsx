import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CoverEcosystemShowcase } from './DeviceArtwork';

interface OpeningCoverProps {
  onEnter: () => void;
}

export function OpeningCover({ onEnter }: OpeningCoverProps) {
  const [exiting, setExiting] = useState(false);

  const handleEnter = () => {
    setExiting(true);
    window.setTimeout(() => {
      onEnter();
    }, 260);
  };

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#080A0D] text-white flex flex-col justify-between overflow-y-auto transition-all duration-300 ${
        exiting ? 'opacity-0 scale-[1.015]' : 'opacity-100 scale-100'
      }`}
    >
      {/* Top quiet brand header */}
      <header className="w-full max-w-[1280px] mx-auto px-6 md:px-10 pt-6 md:pt-8 flex items-center justify-between gap-6">
        <span className="font-display text-sm font-semibold tracking-[0.22em] text-white whitespace-nowrap shrink-0">
          SAMSUNG
        </span>
        <span className="text-xs tracking-[0.14em] text-[#AEB5C0] whitespace-nowrap hidden sm:inline">
          ECOSYSTEM PLANNER CONCEPT
        </span>
      </header>

      {/* Main split showcase */}
      <main className="w-full max-w-[1280px] mx-auto px-6 md:px-10 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center flex-1">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium tracking-[0.18em] text-[#3F63E8]">
              SAMSUNG — LIFE, IN SYNC.
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight text-white text-balance">
              Make your technology work better together.
            </h1>
          </div>

          <p className="text-base sm:text-lg text-[#AEB5C0] leading-relaxed max-w-lg">
            Discover what your devices can do together. Build a setup around the way you live, work and create.
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleEnter}
              className="group inline-flex items-center gap-3 min-h-[48px] px-7 py-3.5 bg-[#3F63E8] hover:bg-[#3456D4] text-white font-semibold text-sm rounded-xl transition-all duration-200 active:scale-[0.98] whitespace-nowrap"
            >
              <span>See What Works Together</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 aspect-[16/11] w-full rounded-2xl border border-white/8 bg-[#0C0F14] overflow-hidden">
          <CoverEcosystemShowcase />
        </div>
      </main>

      {/* Subtle footer disclaimer */}
      <footer className="w-full max-w-[1280px] mx-auto px-6 md:px-10 pb-6 md:pb-8 pt-3 border-t border-white/6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#AEB5C0]/80">
        <span>Independent concept experience · Not affiliated with Samsung.</span>
        <span>Stays in your browser · No account required</span>
      </footer>
    </div>
  );
}
