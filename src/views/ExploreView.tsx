import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CompatibilityResultCard,
  CompatibilityStatusLabel,
} from '../components/CompatibilityBadge';
import { useEcosystem } from '../context/EcosystemContext';
import { CAPABILITIES_DATASET } from '../data/ecosystemData';
import {
  CapabilityRecord,
  DeviceCategory,
  VerificationTier,
} from '../types';
import { evaluateCapabilityForDevices } from '../utils/compatibilityEngine';
import {
  EXAMPLE_NATURAL_QUERIES,
  searchCapabilitiesNatural,
} from '../utils/searchEngine';

const CATEGORY_FILTERS: ('All' | DeviceCategory)[] = [
  'All',
  'Smartphones',
  'Tablets',
  'Computers',
  'Wearables',
  'Home & Entertainment',
];

const TIER_FILTERS: { id: 'All' | VerificationTier; label: string }[] = [
  { id: 'All', label: 'All statuses' },
  { id: 'VERIFIED', label: 'Verified' },
  { id: 'CONDITIONAL', label: 'Conditional' },
  { id: 'UNVERIFIED', label: 'Unverified' },
  { id: 'UNSUPPORTED', label: 'Unsupported' },
];

export function ExploreView() {
  const {
    devices,
    selectedFeatureId,
    setSelectedFeatureId,
    setRoute,
  } = useEcosystem();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | DeviceCategory>('All');
  const [tierFilter, setTierFilter] = useState<'All' | VerificationTier>('All');
  const [checkerOpen, setCheckerOpen] = useState(false);
  const [checkerDeviceIds, setCheckerDeviceIds] = useState<string[]>([]);
  const [expandedTechIds, setExpandedTechIds] = useState<Record<string, boolean>>({});

  const activeCheckerDevices = useMemo(() => {
    if (checkerDeviceIds.length > 0) {
      return devices.filter((d) => checkerDeviceIds.includes(d.id));
    }
    return devices;
  }, [devices, checkerDeviceIds]);

  const evaluations = useMemo(() => {
    const queryMatched = query.trim()
      ? searchCapabilitiesNatural(query, CAPABILITIES_DATASET)
      : CAPABILITIES_DATASET;

    const categoryFiltered =
      catFilter === 'All'
        ? queryMatched
        : queryMatched.filter((cap) => cap.relevantCategories.includes(catFilter));

    const evaluated = categoryFiltered.map((cap) =>
      evaluateCapabilityForDevices(cap, activeCheckerDevices)
    );

    if (tierFilter === 'All') return evaluated;
    return evaluated.filter((ev) => ev.verificationTier === tierFilter);
  }, [query, catFilter, tierFilter, activeCheckerDevices]);

  const activeFeature: CapabilityRecord | null = useMemo(() => {
    if (!selectedFeatureId) return null;
    return CAPABILITIES_DATASET.find((c) => c.id === selectedFeatureId) || null;
  }, [selectedFeatureId]);

  const activeFeatureEval = useMemo(() => {
    if (!activeFeature) return null;
    return evaluateCapabilityForDevices(activeFeature, activeCheckerDevices);
  }, [activeFeature, activeCheckerDevices]);

  const toggleCheckerDevice = (id: string) => {
    setCheckerDeviceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleTechDetails = (id: string) => {
    setExpandedTechIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetFilters = () => {
    setQuery('');
    setCatFilter('All');
    setTierFilter('All');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            Explore Feature Library
          </h1>
          <p className="text-sm text-[#AEB5C0] mt-1">
            Discover what your devices can do together. Explore useful features, check compatibility, and learn how to get started.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCheckerOpen((v) => !v)}
          className="min-h-[42px] px-4 py-2 bg-[#171B22] hover:bg-[#202630] border border-white/10 rounded-lg text-xs font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#3F63E8]" />
          <span>Check My Devices ({activeCheckerDevices.length})</span>
        </button>
      </div>

      {/* Interactive Compatibility Checker Selector */}
      {checkerOpen && (
        <div className="bg-[#171B22] border border-[#3F63E8]/30 rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-white">
              Choose which saved devices to test together
            </p>
            <button
              type="button"
              onClick={() => setRoute('devices')}
              className="text-xs text-[#3F63E8] hover:underline"
            >
              Update My Devices →
            </button>
          </div>
          {devices.length === 0 ? (
            <p className="text-xs text-[#AEB5C0] leading-relaxed">
              You have not added any devices yet. Add your gear in My Devices to see which features work for you—until then, results stay Unverified.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {devices.map((dev) => {
                const selected =
                  checkerDeviceIds.length === 0 || checkerDeviceIds.includes(dev.id);
                return (
                  <button
                    key={dev.id}
                    type="button"
                    onClick={() => toggleCheckerDevice(dev.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selected
                        ? 'bg-[#3F63E8] text-white'
                        : 'bg-[#202630] text-[#AEB5C0] border border-white/8'
                    }`}
                  >
                    {dev.customName} · {dev.modelName}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Search, Category Filter & Verification Status Filter */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  catFilter === cat
                    ? 'bg-white text-[#080A0D]'
                    : 'bg-[#171B22] text-[#AEB5C0] border border-white/8 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="w-4 h-4 text-[#AEB5C0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a question or search a feature..."
              aria-label="Search Feature Library"
              className="w-full min-h-[42px] pl-9 pr-3 bg-[#171B22] border border-white/10 rounded-lg text-xs text-white placeholder-[#AEB5C0]/60 focus:outline-none focus:border-[#3F63E8]"
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-xs text-[#AEB5C0] mr-1 shrink-0">Status:</span>
            {TIER_FILTERS.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setTierFilter(st.id)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  tierFilter === st.id
                    ? 'bg-[#3F63E8] text-white'
                    : 'bg-[#171B22] text-[#AEB5C0] border border-white/8 hover:text-white'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[#AEB5C0] mr-1">Try asking:</span>
            {EXAMPLE_NATURAL_QUERIES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setQuery(example)}
                className="min-h-[32px] px-2.5 py-1 rounded-md bg-[#171B22] hover:bg-[#202630] border border-white/8 text-xs text-[#AEB5C0] hover:text-white transition-colors"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {/* Concise compatibility tier key */}
        <p className="text-xs text-[#AEB5C0] leading-relaxed">
          <span className="text-emerald-400 font-semibold">Verified</span> = ready with your models & OS ·{' '}
          <span className="text-sky-400 font-semibold">Conditional</span> = needs matching software, Samsung Account, or region ·{' '}
          <span className="text-amber-400 font-semibold">Unverified</span> = needs an exact model or partner device ·{' '}
          <span className="text-rose-400 font-semibold">Unsupported</span> = not supported on that device mix.
        </p>
      </div>

      {/* Feature Cards Grid (Concise by default, expandable technical requirements) */}
      {evaluations.length === 0 ? (
        <div className="bg-[#171B22] border border-white/8 rounded-xl p-8 sm:p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-white">No features match those filters</p>
          <p className="text-xs text-[#AEB5C0] max-w-md mx-auto leading-relaxed">
            Try clearing your filters or ask an everyday question such as &ldquo;How do I share files quickly?&rdquo;.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[40px] px-4 py-2 bg-[#202630] hover:bg-[#2A3240] border border-white/10 rounded-lg text-xs font-medium text-white inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear search & filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {evaluations.map((ev) => {
            const techExpanded = !!expandedTechIds[ev.capability.id];
            return (
              <article
                key={ev.capability.id}
                className="bg-[#171B22] border border-white/8 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Feature Name & Compatibility Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-semibold text-white">
                        {ev.capability.name}
                      </h2>
                      <p className="text-xs text-[#AEB5C0] mt-0.5">
                        {ev.capability.relevantCategories.join(' · ')}
                      </p>
                    </div>
                    <CompatibilityStatusLabel
                      status={ev.status}
                      verificationTier={ev.verificationTier}
                    />
                  </div>

                  {/* Concise Simple Explanation */}
                  <p className="text-sm text-[#AEB5C0] leading-relaxed">
                    {ev.capability.tagline}
                  </p>

                  {/* What the feature helps the user accomplish */}
                  <p className="text-xs text-white/95 leading-relaxed">
                    <strong className="font-semibold text-white">What it helps you do: </strong>
                    {ev.capability.helpsAchieve}
                  </p>

                  {/* Expandable Technical Requirements */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => toggleTechDetails(ev.capability.id)}
                      aria-expanded={techExpanded}
                      className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-medium text-[#3F63E8] hover:text-white transition-colors"
                    >
                      <span>Requirements & supported models</span>
                      {techExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {techExpanded && (
                      <div className="mt-2 p-3.5 rounded-lg bg-[#202630] border border-white/8 space-y-2 text-xs text-[#AEB5C0] leading-relaxed">
                        <p>
                          <strong className="text-white">Supported models: </strong>
                          {ev.capability.supportedModelsSummary}
                        </p>
                        <p>
                          <strong className="text-white">Software: </strong>
                          {ev.capability.requiredSoftware}
                        </p>
                        <p>
                          <strong className="text-white">Connectivity: </strong>
                          {ev.capability.requiredConnectivity}
                        </p>
                        <p>
                          <strong className="text-white">Regional & account notes: </strong>
                          {ev.capability.regionalRestrictions}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/8 flex items-center justify-between gap-3">
                  <span className="text-xs font-mono-tabular text-[#AEB5C0]">
                    Reviewed {ev.capability.lastReviewed}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedFeatureId(ev.capability.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#3F63E8] hover:text-white min-h-[38px] whitespace-nowrap"
                  >
                    <span>See how to set it up</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Feature Detail Modal */}
      {activeFeature && activeFeatureEval && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="feature-detail-title"
        >
          <div className="w-full max-w-2xl bg-[#171B22] border border-white/10 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <p className="text-xs text-[#AEB5C0]">
                  {activeFeature.relevantCategories.join(' · ')}
                </p>
                <h2
                  id="feature-detail-title"
                  className="font-display text-xl font-semibold text-white truncate"
                >
                  {activeFeature.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeatureId(null)}
                aria-label="Close feature details"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#AEB5C0] hover:text-white shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
              <div className="space-y-2 text-sm text-[#AEB5C0] leading-relaxed">
                <p>{activeFeature.description}</p>
                <p className="text-xs text-white">
                  <strong>Helps you accomplish: </strong>
                  {activeFeature.helpsAchieve}
                </p>
              </div>

              <CompatibilityResultCard evaluation={activeFeatureEval} defaultExpanded />

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#AEB5C0]">
                  Technical Requirements & Limitations
                </h3>
                <div className="bg-[#202630] rounded-xl p-4 space-y-2 text-xs text-[#AEB5C0] leading-relaxed">
                  <p>
                    <strong className="text-white">Supported Device Categories: </strong>
                    {activeFeature.relevantCategories.join(', ')}
                  </p>
                  <p>
                    <strong className="text-white">Supported Models: </strong>
                    {activeFeature.supportedModelsSummary}
                  </p>
                  <p>
                    <strong className="text-white">Software Requirements: </strong>
                    {activeFeature.requiredSoftware}
                  </p>
                  <p>
                    <strong className="text-white">Connectivity & Account: </strong>
                    {activeFeature.requiredConnectivity}
                  </p>
                  <p>
                    <strong className="text-white">Regional Notes: </strong>
                    {activeFeature.regionalRestrictions}
                  </p>
                  <div className="pt-1">
                    <strong className="text-white block mb-1">Known Limitations:</strong>
                    <ul className="space-y-1">
                      {activeFeature.limitations.map((lim, idx) => (
                        <li key={idx}>• {lim}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#AEB5C0]">
                  Setup Instructions
                </h3>
                <ol className="space-y-2 bg-[#202630] rounded-xl p-4 text-xs text-white leading-relaxed">
                  {activeFeature.setupGuidance.map((step, i) => (
                    <li key={i}>
                      <span className="font-mono-tabular text-[#3F63E8] font-semibold mr-2">
                        {i + 1}.
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="text-xs text-[#AEB5C0] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/8">
                <span>Source: {activeFeature.sourceReference}</span>
                <span className="font-mono-tabular">Last reviewed: {activeFeature.lastReviewed}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
