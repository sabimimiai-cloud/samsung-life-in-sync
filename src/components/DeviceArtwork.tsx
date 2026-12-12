import React, { useState } from 'react';
import { DeviceCategory, JourneyId } from '../types';

export function CoverEcosystemShowcase() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#080A0D]">
      {/* Subtle architectural radial studio lighting */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 60% at 62% 48%, rgba(63, 99, 232, 0.16) 0%, rgba(20, 40, 160, 0.08) 42%, rgba(8, 10, 13, 0) 76%)',
        }}
      />
      <svg
        viewBox="0 0 920 620"
        className="w-full h-full max-w-[920px] select-none"
        role="img"
        aria-label="Stylised studio arrangement of a Galaxy Book laptop, tablet, smartphone, smartwatch, and wireless earbuds"
      >
        <defs>
          <linearGradient id="cov-chassis" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2A313D" />
            <stop offset="45%" stopColor="#161A22" />
            <stop offset="100%" stopColor="#0C0F14" />
          </linearGradient>
          <linearGradient id="cov-screen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#192858" />
            <stop offset="55%" stopColor="#0E1526" />
            <stop offset="100%" stopColor="#090C12" />
          </linearGradient>
          <linearGradient id="cov-rim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3F63E8" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#8CA4FF" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#1428A0" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="cov-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#171B22" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#080A0D" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="cov-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3F63E8" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#080A0D" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Studio slate plinth */}
        <ellipse cx="470" cy="495" rx="390" ry="62" fill="url(#cov-floor)" />
        <ellipse cx="470" cy="485" rx="280" ry="30" fill="url(#cov-glow)" />

        {/* Subtle ecosystem connection arcs */}
        <path
          d="M210 380 C 310 250, 520 220, 680 340"
          fill="none"
          stroke="#3F63E8"
          strokeOpacity="0.22"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />
        <path
          d="M290 440 C 420 400, 540 410, 710 430"
          fill="none"
          stroke="#AEB5C0"
          strokeOpacity="0.16"
          strokeWidth="1"
        />

        {/* 1. Ultra-thin Laptop (Rear Anchor) */}
        <g transform="translate(270, 96)">
          <rect
            x="16"
            y="0"
            width="370"
            height="240"
            rx="14"
            fill="url(#cov-chassis)"
            stroke="#323B4A"
            strokeWidth="1.5"
          />
          <rect x="24" y="8" width="354" height="222" rx="9" fill="url(#cov-screen)" />
          {/* Minimalist ambient horizon inside screen */}
          <path
            d="M24 172 Q 150 112 378 162 L 378 230 L 24 230 Z"
            fill="#1428A0"
            fillOpacity="0.32"
          />
          <line x1="24" y1="168" x2="378" y2="168" stroke="url(#cov-rim)" strokeWidth="1" />
          {/* Base deck */}
          <path
            d="M0 242 L402 242 L428 268 C428 273 422 276 414 276 L-12 276 C-20 276 -26 273 -26 268 Z"
            fill="#191E27"
            stroke="#2E3644"
            strokeWidth="1.2"
          />
          <rect x="155" y="256" width="92" height="12" rx="3" fill="#10131A" />
        </g>

        {/* 2. Sleek Slate Tablet + Stylus (Left Foreground) */}
        <g transform="translate(115, 224) rotate(-6)">
          <rect
            x="0"
            y="0"
            width="235"
            height="172"
            rx="14"
            fill="url(#cov-chassis)"
            stroke="url(#cov-rim)"
            strokeWidth="1.5"
          />
          <rect x="8" y="8" width="219" height="156" rx="9" fill="url(#cov-screen)" />
          <circle cx="118" cy="86" r="46" fill="none" stroke="#3F63E8" strokeOpacity="0.3" strokeWidth="1" />
          <circle cx="118" cy="86" r="24" fill="#3F63E8" fillOpacity="0.16" />
          {/* Stylus */}
          <rect
            x="22"
            y="186"
            width="165"
            height="7"
            rx="3.5"
            fill="#28303D"
            stroke="#465164"
            strokeWidth="0.8"
          />
        </g>

        {/* 3. Titanium Flagship Smartphone (Center-Right Foreground) */}
        <g transform="translate(555, 232) rotate(5)">
          <rect
            x="0"
            y="0"
            width="112"
            height="226"
            rx="18"
            fill="url(#cov-chassis)"
            stroke="url(#cov-rim)"
            strokeWidth="1.8"
          />
          <rect x="6" y="6" width="100" height="214" rx="13" fill="url(#cov-screen)" />
          {/* Subtle screen reflection */}
          <path d="M18 32 L92 185" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="18" />
          {/* Camera lens motif subtly on side shadow */}
          <circle cx="56" cy="18" r="2.2" fill="#2B3442" />
          <rect x="34" y="208" width="44" height="3" rx="1.5" fill="#AEB5C0" fillOpacity="0.35" />
        </g>

        {/* 4. Circular Titanium Smartwatch (Right Foreground) */}
        <g transform="translate(698, 344)">
          {/* Strap */}
          <rect x="24" y="-26" width="44" height="36" rx="8" fill="#1C222D" stroke="#2D3646" strokeWidth="1" />
          <rect x="24" y="82" width="44" height="36" rx="8" fill="#1C222D" stroke="#2D3646" strokeWidth="1" />
          {/* Bezel */}
          <circle cx="46" cy="46" r="46" fill="url(#cov-chassis)" stroke="url(#cov-rim)" strokeWidth="1.8" />
          <circle cx="46" cy="46" r="36" fill="#0B0E14" stroke="#252C38" strokeWidth="1" />
          {/* Minimalist watch dial */}
          <circle cx="46" cy="46" r="24" fill="none" stroke="#3F63E8" strokeWidth="2.5" strokeDasharray="115 38" strokeLinecap="round" />
          <line x1="46" y1="46" x2="46" y2="28" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="46" y1="46" x2="60" y2="52" stroke="#AEB5C0" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* 5. Matte Wireless Earbuds Case (Center Foreground) */}
        <g transform="translate(415, 405)">
          <rect
            x="0"
            y="14"
            width="92"
            height="64"
            rx="22"
            fill="url(#cov-chassis)"
            stroke="#364052"
            strokeWidth="1.4"
          />
          <line x1="2" y1="36" x2="90" y2="36" stroke="#2B3342" strokeWidth="1.2" />
          <rect x="34" y="42" width="24" height="3" rx="1.5" fill="#3F63E8" fillOpacity="0.7" />
          {/* Single resting earbud beside case */}
          <circle cx="114" cy="58" r="11" fill="#202630" stroke="#3A4558" strokeWidth="1.2" />
          <rect x="110" y="58" width="6" height="18" rx="3" fill="#171B22" stroke="#3A4558" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}

export function DeviceCategoryVisual({
  category,
  family,
  className = '',
}: {
  category: DeviceCategory;
  family?: string;
  className?: string;
}) {
  const isFold = family?.toLowerCase().includes('z series');
  const isWatch = family?.toLowerCase().includes('watch');
  const isBuds = family?.toLowerCase().includes('buds');
  const isRing = family?.toLowerCase().includes('ring');
  const isAppliance = family?.toLowerCase().includes('appliance');
  const isMonitor = family?.toLowerCase().includes('monitor');

  return (
    <div
      className={`relative overflow-hidden bg-[#11151C] flex items-center justify-center ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(63, 99, 232, 0.14) 0%, rgba(17, 21, 28, 0) 72%)',
        }}
      />
      {category === 'Smartphones' && (
        <svg viewBox="0 0 240 160" className="w-full h-full p-4" aria-hidden="true">
          {isFold ? (
            <g transform="translate(52, 18)">
              <rect x="0" y="4" width="64" height="116" rx="8" fill="#1B212C" stroke="#3B485E" strokeWidth="1.4" />
              <rect x="64" y="4" width="64" height="116" rx="8" fill="#1E2533" stroke="#3F63E8" strokeOpacity="0.55" strokeWidth="1.4" />
              <rect x="6" y="10" width="116" height="104" rx="5" fill="#0B0E15" />
              <line x1="64" y1="6" x2="64" y2="118" stroke="#2D3748" strokeWidth="2" />
            </g>
          ) : (
            <g transform="translate(86, 14)">
              <rect x="0" y="0" width="68" height="132" rx="12" fill="#1A202B" stroke="#3F63E8" strokeOpacity="0.55" strokeWidth="1.5" />
              <rect x="5" y="5" width="58" height="122" rx="8" fill="#0B0F18" />
              <path d="M12 22 L54 110" stroke="#FFFFFF" strokeOpacity="0.05" strokeWidth="12" />
              <circle cx="34" cy="12" r="1.8" fill="#2C3545" />
            </g>
          )}
        </svg>
      )}

      {category === 'Tablets' && (
        <svg viewBox="0 0 240 160" className="w-full h-full p-4" aria-hidden="true">
          <g transform="translate(36, 22)">
            <rect x="0" y="0" width="168" height="112" rx="10" fill="#1A202B" stroke="#3B485E" strokeWidth="1.5" />
            <rect x="7" y="7" width="154" height="98" rx="6" fill="#0B0F18" />
            <rect x="18" y="20" width="62" height="72" rx="4" fill="#1428A0" fillOpacity="0.28" stroke="#3F63E8" strokeOpacity="0.4" strokeWidth="1" />
            <rect x="88" y="20" width="62" height="72" rx="4" fill="#171C26" stroke="#2D3546" strokeWidth="1" />
            {/* Stylus */}
            <rect x="24" y="120" width="120" height="5" rx="2.5" fill="#2A3342" stroke="#4D5B73" strokeWidth="0.8" />
          </g>
        </svg>
      )}

      {category === 'Computers' && (
        <svg viewBox="0 0 240 160" className="w-full h-full p-4" aria-hidden="true">
          <g transform="translate(32, 22)">
            <rect x="16" y="0" width="144" height="92" rx="7" fill="#1A202B" stroke="#3B485E" strokeWidth="1.4" />
            <rect x="22" y="6" width="132" height="80" rx="4" fill="#0B0F18" />
            <path d="M22 66 Q 88 38 154 62 L154 86 L22 86 Z" fill="#1428A0" fillOpacity="0.32" />
            <path d="M0 95 L176 95 L188 108 L-12 108 Z" fill="#202632" stroke="#384254" strokeWidth="1.2" />
            <rect x="68" y="99" width="40" height="5" rx="1.5" fill="#11151C" />
          </g>
        </svg>
      )}

      {category === 'Wearables' && (
        <svg viewBox="0 0 240 160" className="w-full h-full p-4" aria-hidden="true">
          {isRing ? (
            <g transform="translate(82, 42)">
              <ellipse cx="38" cy="40" rx="28" ry="28" fill="none" stroke="#3B485E" strokeWidth="11" />
              <ellipse cx="38" cy="40" rx="28" ry="28" fill="none" stroke="#3F63E8" strokeOpacity="0.45" strokeWidth="2" />
            </g>
          ) : isBuds ? (
            <g transform="translate(62, 40)">
              <rect x="0" y="10" width="74" height="54" rx="18" fill="#1C222D" stroke="#3B485E" strokeWidth="1.4" />
              <line x1="2" y1="30" x2="72" y2="30" stroke="#2D3647" strokeWidth="1" />
              <circle cx="96" cy="44" r="10" fill="#202630" stroke="#3F63E8" strokeOpacity="0.6" strokeWidth="1.2" />
              <rect x="93" y="46" width="6" height="16" rx="3" fill="#171B22" stroke="#3B485E" strokeWidth="1" />
            </g>
          ) : isWatch || !isBuds ? (
            <g transform="translate(86, 20)">
              <rect x="18" y="0" width="32" height="24" rx="5" fill="#1C222D" stroke="#2E3646" strokeWidth="1" />
              <rect x="18" y="96" width="32" height="24" rx="5" fill="#1C222D" stroke="#2E3646" strokeWidth="1" />
              <circle cx="34" cy="60" r="36" fill="#191F29" stroke="#3F63E8" strokeOpacity="0.6" strokeWidth="1.5" />
              <circle cx="34" cy="60" r="28" fill="#0B0F18" />
              <circle cx="34" cy="60" r="18" fill="none" stroke="#3F63E8" strokeWidth="2" strokeDasharray="82 32" strokeLinecap="round" />
            </g>
          ) : null}
        </svg>
      )}

      {category === 'Home & Entertainment' && (
        <svg viewBox="0 0 240 160" className="w-full h-full p-4" aria-hidden="true">
          {isAppliance ? (
            <g transform="translate(76, 16)">
              <rect x="0" y="0" width="88" height="124" rx="8" fill="#1B212C" stroke="#3B485E" strokeWidth="1.4" />
              <line x1="0" y1="56" x2="88" y2="56" stroke="#2C3546" strokeWidth="1.2" />
              <circle cx="44" cy="88" r="22" fill="#0E131B" stroke="#3F63E8" strokeOpacity="0.5" strokeWidth="1.5" />
            </g>
          ) : isMonitor ? (
            <g transform="translate(42, 24)">
              <rect x="0" y="0" width="156" height="88" rx="6" fill="#1A202B" stroke="#3F63E8" strokeOpacity="0.55" strokeWidth="1.4" />
              <rect x="5" y="5" width="146" height="78" rx="3" fill="#0B0F18" />
              <rect x="74" y="88" width="8" height="20" fill="#273040" />
              <rect x="48" y="108" width="60" height="5" rx="2" fill="#2E384A" />
            </g>
          ) : (
            <g transform="translate(26, 22)">
              <rect x="0" y="0" width="188" height="96" rx="5" fill="#1A202B" stroke="#3B485E" strokeWidth="1.5" />
              <rect x="4" y="4" width="180" height="88" rx="3" fill="#0B0F18" />
              <path d="M4 66 Q 94 34 184 58 L 184 92 L 4 92 Z" fill="#1428A0" fillOpacity="0.3" />
              {/* Soundbar below */}
              <rect x="34" y="106" width="120" height="10" rx="3" fill="#222936" stroke="#3B485E" strokeWidth="1" />
            </g>
          )}
        </svg>
      )}
    </div>
  );
}

export function JourneyVisual({
  journeyId,
  imageUrl,
  title,
  className = '',
}: {
  journeyId: JourneyId;
  imageUrl?: string;
  title: string;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#11151C] ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080A0D]/75 via-[#080A0D]/15 to-transparent" />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#11151C] flex items-center justify-center ${className}`}>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 65% 35%, rgba(63, 99, 232, 0.16) 0%, rgba(17, 21, 28, 0) 70%)',
        }}
      />
      {journeyId === 'work-focus' && (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <rect x="36" y="34" width="136" height="92" rx="7" fill="#191F2A" stroke="#3A465C" strokeWidth="1.4" />
          <rect x="42" y="40" width="124" height="80" rx="4" fill="#0B0F18" />
          <path d="M22 128 L186 128 L196 140 L12 140 Z" fill="#222936" stroke="#364155" strokeWidth="1" />
          <rect x="196" y="54" width="88" height="66" rx="8" fill="#191F2A" stroke="#3F63E8" strokeOpacity="0.6" strokeWidth="1.4" />
          <rect x="202" y="60" width="76" height="54" rx="4" fill="#0D1322" />
          <path d="M166 86 L196 86" stroke="#3F63E8" strokeWidth="1.5" strokeDasharray="3 3" />
          <rect x="218" y="132" width="44" height="24" rx="5" fill="#1B222E" stroke="#364155" strokeWidth="1" />
        </svg>
      )}
      {journeyId === 'home-family' && (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <rect x="52" y="34" width="216" height="122" rx="10" fill="#161B24" stroke="#2F384A" strokeWidth="1.2" />
          <circle cx="160" cy="95" r="38" fill="none" stroke="#3F63E8" strokeOpacity="0.4" strokeWidth="1.4" />
          <rect x="134" y="72" width="52" height="46" rx="6" fill="#1C2432" stroke="#4D66A8" strokeWidth="1.2" />
          <circle cx="88" cy="64" r="10" fill="#202735" stroke="#3F63E8" strokeOpacity="0.5" strokeWidth="1.2" />
          <circle cx="232" cy="64" r="10" fill="#202735" stroke="#3F63E8" strokeOpacity="0.5" strokeWidth="1.2" />
          <circle cx="88" cy="126" r="10" fill="#202735" stroke="#3F63E8" strokeOpacity="0.5" strokeWidth="1.2" />
          <circle cx="232" cy="126" r="10" fill="#202735" stroke="#3F63E8" strokeOpacity="0.5" strokeWidth="1.2" />
          <line x1="98" y1="68" x2="134" y2="85" stroke="#3F63E8" strokeOpacity="0.35" strokeDasharray="3 3" />
          <line x1="222" y1="68" x2="186" y2="85" stroke="#3F63E8" strokeOpacity="0.35" strokeDasharray="3 3" />
        </svg>
      )}
      {journeyId === 'entertainment' && (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <rect x="46" y="28" width="228" height="114" rx="6" fill="#181E29" stroke="#3B485E" strokeWidth="1.5" />
          <rect x="52" y="34" width="216" height="102" rx="3" fill="#0B0F18" />
          <path d="M52 108 Q 160 66 268 96 L268 136 L52 136 Z" fill="#1428A0" fillOpacity="0.35" />
          <rect x="92" y="152" width="136" height="12" rx="4" fill="#202632" stroke="#3F63E8" strokeOpacity="0.45" strokeWidth="1" />
        </svg>
      )}
      {journeyId === 'travel-everyday' && (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <rect x="58" y="42" width="66" height="116" rx="11" fill="#1A202B" stroke="#3F63E8" strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x="64" y="48" width="54" height="104" rx="7" fill="#0B0F18" />
          <circle cx="176" cy="100" r="32" fill="#1A202B" stroke="#3B485E" strokeWidth="1.5" />
          <circle cx="176" cy="100" r="22" fill="#0B0F18" />
          <circle cx="176" cy="100" r="13" fill="none" stroke="#3F63E8" strokeWidth="2" strokeDasharray="58 22" />
          <rect x="228" y="74" width="52" height="44" rx="14" fill="#1C222D" stroke="#3B485E" strokeWidth="1.4" />
        </svg>
      )}
      {(journeyId === 'create-share' || journeyId === 'health-wellness') && (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <rect x="60" y="38" width="200" height="124" rx="12" fill="#181E29" stroke="#3F63E8" strokeOpacity="0.4" strokeWidth="1.4" />
          <circle cx="160" cy="100" r="36" fill="none" stroke="#3F63E8" strokeOpacity="0.5" strokeWidth="1.5" />
        </svg>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080A0D]/75 via-transparent to-transparent" />
    </div>
  );
}
