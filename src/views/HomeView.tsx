import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Headphones,
  Home,
  Laptop,
  Layers,
  Plus,
  Smartphone,
  Sparkles,
  Tablet,
  Tv,
  Watch,
} from 'lucide-react';
import { CompatibilityStatusLabel } from '../components/CompatibilityBadge';
import { DeviceCategoryVisual, JourneyVisual } from '../components/DeviceArtwork';
import { DeviceOnboardingModal } from '../components/DeviceOnboardingModal';
import { useEcosystem } from '../context/EcosystemContext';
import { JOURNEYS } from '../data/journeysData';
import {
  evaluateCapabilityForDevices,
  getPersonalRecommendations,
  isUnspecifiedModel,
} from '../utils/compatibilityEngine';
import { CAPABILITIES_DATASET } from '../data/ecosystemData';

const HOME_SYNC_IMAGE = '/src/assets/images/home_ecosystem_sync_1797083056647.jpg';

export function HomeView() {
  const {
    profile,
    devices,
    blueprints,
    activeBlueprintId,
    setRoute,
    startBuilderForJourney,
    setActiveBlueprintId,
    setSelectedFeatureId,
    loadSampleEcosystem,
  } = useEcosystem();

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const hour = new Date().getHours();
  const timeGreeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const activeBlueprint =
    blueprints.find((b) => b.id === activeBlueprintId) || blueprints[0] || null;

  const activeJourney = activeBlueprint
    ? JOURNEYS.find((j) => j.id === activeBlueprint.journeyId)
    : null;

  const completedStepsCount = activeBlueprint
    ? Object.values(activeBlueprint.completedSetupSteps).filter(Boolean).length
    : 0;

  const recommendations = useMemo(() => getPersonalRecommendations(devices), [devices]);

  // At-a-glance ecosystem connection map evaluated honestly against current devices
  const relationshipLinks = useMemo(() => {
    const capMap = new Map(CAPABILITIES_DATASET.map((c) => [c.id, c]));
    const evalCap = (id: string) => {
      const cap = capMap.get(id);
      if (!cap) {
        return {
          status: 'UNVERIFIED' as const,
          verificationTier: 'UNVERIFIED' as const,
        };
      }
      const ev = evaluateCapabilityForDevices(cap, devices);
      return { status: ev.status, verificationTier: ev.verificationTier };
    };

    return [
      {
        id: 'phone-pc',
        title: 'Phone ↔ Laptop & Tablet',
        feature: 'Quick Share & Multi Control',
        capId: 'quick-share',
        ...evalCap('quick-share'),
        fromIcon: Smartphone,
        toIcon: Laptop,
        note: 'Send full-quality files fast, or glide your cursor between screens.',
      },
      {
        id: 'pc-tab',
        title: 'Laptop ↔ Galaxy Tab',
        feature: 'Second Screen',
        capId: 'second-screen',
        ...evalCap('second-screen'),
        fromIcon: Laptop,
        toIcon: Tablet,
        note: 'Turn a compatible Galaxy Tab S into a wireless second monitor.',
      },
      {
        id: 'buds-screens',
        title: 'Galaxy Buds ↔ Phone, Tablet & TV',
        feature: 'Auto Switch',
        capId: 'buds-auto-switch',
        ...evalCap('buds-auto-switch'),
        fromIcon: Headphones,
        toIcon: Tv,
        note: 'Move earbud sound smoothly when a call rings on another Galaxy device.',
      },
      {
        id: 'watch-home',
        title: 'Wearables & SmartThings Home',
        feature: 'Health & Home Routines',
        capId: 'smartthings-routines',
        ...evalCap('smartthings-routines'),
        fromIcon: Watch,
        toIcon: Home,
        note: 'Connect Watch or Ring wellness tracking and calm home routines.',
      },
    ];
  }, [devices]);

  const greetingName = profile.displayName.trim() || 'there';
  const hasSampleDevices = devices.some((d) => d.isIllustrativeSample);

  return (
    <div className="space-y-10">
      {/* Hero Banner with Ecosystem Photography */}
      <section className="bg-[#171B22] border border-white/8 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 md:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#AEB5C0]">
              {timeGreeting}, {greetingName}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight text-balance">
              Make your technology work better together.
            </h1>
            <p className="text-sm sm:text-base text-[#AEB5C0] leading-relaxed max-w-xl">
              Discover what your Samsung devices can do together. Check honest compatibility and build a setup plan around the way you live and work.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {devices.length === 0 ? (
              <>
                <button
                  type="button"
                  onClick={() => setOnboardingOpen(true)}
                  className="min-h-[44px] px-5 py-2.5 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add My Devices</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRoute('explore')}
                  className="min-h-[44px] px-5 py-2.5 bg-[#202630] hover:bg-[#28303D] border border-white/10 text-white text-sm font-medium rounded-xl transition-colors whitespace-nowrap"
                >
                  Explore Features
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => startBuilderForJourney('work-focus')}
                  className="min-h-[44px] px-5 py-2.5 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Build My Life Setup</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setRoute('explore')}
                  className="min-h-[44px] px-5 py-2.5 bg-[#202630] hover:bg-[#28303D] border border-white/10 text-white text-sm font-medium rounded-xl transition-colors whitespace-nowrap"
                >
                  Explore Features
                </button>
              </>
            )}
          </div>
        </div>

        {/* Visual Showcase */}
        <div className="lg:col-span-5 relative aspect-[16/9] lg:aspect-auto lg:min-h-full bg-[#0E1117] border-t lg:border-t-0 lg:border-l border-white/8">
          {!heroImgFailed ? (
            <img
              src={HOME_SYNC_IMAGE}
              alt="Galaxy laptop, tablet acting as a second screen, smartphone, watch, and earbuds working together on a desk"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-center">
              <div className="flex items-center gap-4 text-[#3F63E8]">
                <Laptop className="w-8 h-8" />
                <Tablet className="w-7 h-7" />
                <Smartphone className="w-6 h-6" />
                <Watch className="w-5 h-5" />
                <Headphones className="w-5 h-5" />
              </div>
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080A0D]/75 via-transparent to-transparent pointer-events-none"
          />
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#AEB5C0]">
            <span>Phone · Tablet · Galaxy Book · Buds · Watch</span>
          </div>
        </div>
      </section>

      {/* At-a-glance Device Relationships */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              How Your Devices Work Together
            </h2>
            <p className="text-xs text-[#AEB5C0] mt-0.5">
              See which connections are ready based on the devices in your profile
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="text-xs font-medium text-[#3F63E8] hover:text-white transition-colors whitespace-nowrap"
          >
            Update My Devices →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {relationshipLinks.map((link) => {
            const FromIcon = link.fromIcon;
            const ToIcon = link.toIcon;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  setSelectedFeatureId(link.capId);
                  setRoute('explore');
                }}
                className="text-left bg-[#171B22] hover:bg-[#1C212A] border border-white/8 rounded-xl p-4 space-y-2.5 transition-colors flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-[#3F63E8]">
                      <FromIcon className="w-4 h-4" />
                      <span className="text-xs text-[#AEB5C0]" aria-hidden="true">↔</span>
                      <ToIcon className="w-4 h-4" />
                    </div>
                    <CompatibilityStatusLabel
                      status={link.status}
                      verificationTier={link.verificationTier}
                    />
                  </div>
                  <p className="font-display text-sm font-semibold text-white">{link.feature}</p>
                  <p className="text-xs text-[#AEB5C0] font-medium">{link.title}</p>
                  <p className="text-xs text-[#AEB5C0]/90 leading-relaxed">{link.note}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* A. Your Device Ecosystem */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-xl font-semibold text-white">Your Device Setup</h2>
              {hasSampleDevices && (
                <span className="text-xs font-medium text-[#3F63E8]">
                  · Example setup active
                </span>
              )}
            </div>
            <p className="text-xs text-[#AEB5C0] mt-0.5">
              Devices you own or plan to buy, saved right here in your browser
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="text-xs font-medium text-[#AEB5C0] hover:text-white transition-colors whitespace-nowrap hidden sm:inline"
            >
              Guided Onboarding
            </button>
            <button
              type="button"
              onClick={() => setRoute('devices')}
              className="text-xs font-medium text-[#3F63E8] hover:text-white transition-colors whitespace-nowrap"
            >
              Manage My Devices →
            </button>
          </div>
        </div>

        {devices.length === 0 ? (
          <div className="bg-[#171B22] border border-white/8 rounded-2xl p-8 md:p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#202630] border border-white/10 mx-auto flex items-center justify-center text-[#3F63E8]">
              <Layers className="w-5 h-5" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="font-display text-lg font-semibold text-white">
                Let’s start with what you own
              </h3>
              <p className="text-sm text-[#AEB5C0]">
                Pick your phones, tablets, laptops, wearables, or home gear—and skip any category you do not use.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setOnboardingOpen(true)}
                className="min-h-[44px] px-5 py-2.5 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Start Guided Onboarding</span>
              </button>
              <button
                type="button"
                onClick={loadSampleEcosystem}
                className="min-h-[44px] px-4 py-2.5 bg-[#202630] hover:bg-[#2A313E] border border-white/10 text-xs font-medium text-[#AEB5C0] hover:text-white rounded-xl transition-colors"
              >
                Try Example Setup
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {devices.slice(0, 4).map((device) => (
              <button
                key={device.id}
                type="button"
                onClick={() => setRoute('devices')}
                className="text-left bg-[#171B22] hover:bg-[#1C212A] border border-white/8 rounded-xl overflow-hidden transition-colors flex flex-col"
              >
                <DeviceCategoryVisual
                  category={device.category}
                  family={device.family}
                  className="h-28 w-full border-b border-white/6"
                />
                <div className="p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#AEB5C0]">
                    <span className="truncate">{device.category}</span>
                    <span className="shrink-0">
                      {device.ownership === 'OWNED' ? 'Owned' : 'Planning to Buy'}
                    </span>
                  </div>
                  <p className="font-display text-sm font-semibold text-white truncate">
                    {device.customName}
                  </p>
                  <p
                    className={`text-xs truncate ${
                      isUnspecifiedModel(device) ? 'text-amber-400' : 'text-[#AEB5C0]'
                    }`}
                  >
                    {device.modelName}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* B. Recommended for Your Setup (Personalised) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              What Works Best With Your Gear
            </h2>
            <p className="text-xs text-[#AEB5C0] mt-0.5">
              {devices.length === 0
                ? 'Add your devices to unlock personal recommendations—incompatible features stay hidden automatically'
                : 'Features tailored to the devices you selected, with unsupported options filtered out'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoute('explore')}
            className="text-xs font-medium text-[#3F63E8] hover:text-white transition-colors whitespace-nowrap"
          >
            Browse All Features →
          </button>
        </div>

        {devices.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CAPABILITIES_DATASET.slice(0, 3).map((cap) => (
              <button
                key={cap.id}
                type="button"
                onClick={() => {
                  setSelectedFeatureId(cap.id);
                  setRoute('explore');
                }}
                className="text-left bg-[#171B22] hover:bg-[#1C212A] border border-white/8 rounded-xl p-5 space-y-2.5 transition-colors flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#AEB5C0]">
                    <span>{cap.relevantCategories.slice(0, 2).join(' · ')}</span>
                    <Compass className="w-3.5 h-3.5 text-[#3F63E8]" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-white">{cap.name}</h3>
                  <p className="text-xs text-[#AEB5C0] leading-relaxed">{cap.tagline}</p>
                </div>
                <span className="text-xs font-medium text-[#3F63E8] pt-2 inline-flex items-center gap-1">
                  <span>See requirements</span>
                  <Sparkles className="w-3 h-3" />
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.supported.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendations.supported.slice(0, 6).map((rec) => (
                  <button
                    key={rec.evaluation.capability.id}
                    type="button"
                    onClick={() => {
                      setSelectedFeatureId(rec.evaluation.capability.id);
                      setRoute('explore');
                    }}
                    className={`text-left bg-[#171B22] hover:bg-[#1C212A] border rounded-xl p-5 space-y-2.5 transition-colors flex flex-col justify-between ${
                      rec.evaluation.verificationTier === 'VERIFIED'
                        ? 'border-emerald-500/25'
                        : 'border-sky-500/25'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <CompatibilityStatusLabel
                          status={rec.evaluation.status}
                          verificationTier={rec.evaluation.verificationTier}
                        />
                        <span className="text-xs text-[#AEB5C0] truncate">
                          {rec.evaluation.involvedDevices.length} matching device(s)
                        </span>
                      </div>
                      <h3 className="font-display text-base font-semibold text-white">
                        {rec.evaluation.capability.name}
                      </h3>
                      <p className="text-xs text-[#AEB5C0] leading-relaxed">
                        {rec.relevanceReason}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#3F63E8] pt-2 inline-flex items-center gap-1">
                      <span>See how to set it up</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="bg-[#171B22] border border-white/8 rounded-xl p-5 text-xs text-[#AEB5C0]">
                No confirmed multi-device matches yet. Add a second device or choose exact models in My Devices to check what works together.
              </div>
            )}

            {recommendations.unverified.length > 0 && (
              <div className="bg-[#171B22] border border-amber-500/20 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Needs a bit more detail to confirm ({recommendations.unverified.length})</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {recommendations.unverified.slice(0, 4).map((rec) => (
                    <button
                      key={rec.evaluation.capability.id}
                      type="button"
                      onClick={() => {
                        setSelectedFeatureId(rec.evaluation.capability.id);
                        setRoute('explore');
                      }}
                      className="text-left p-3 rounded-lg bg-[#202630]/80 hover:bg-[#202630] border border-white/6 space-y-1 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">
                          {rec.evaluation.capability.name}
                        </span>
                        <CompatibilityStatusLabel
                          status="UNVERIFIED"
                          verificationTier="UNVERIFIED"
                        />
                      </div>
                      <p className="text-xs text-[#AEB5C0] leading-relaxed">
                        {rec.relevanceReason}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* C. Continue Your Blueprint */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-white">Your Saved Setup Plan</h2>
          {blueprints.length > 0 && (
            <button
              type="button"
              onClick={() => setRoute('blueprints')}
              className="text-xs font-medium text-[#3F63E8] hover:text-white transition-colors"
            >
              All Blueprints ({blueprints.length}) →
            </button>
          )}
        </div>

        {!activeBlueprint ? (
          <div className="bg-[#171B22] border border-white/8 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-display text-base font-semibold text-white">
                Ready to build your first Life Setup Blueprint?
              </p>
              <p className="text-sm text-[#AEB5C0]">
                Pick a daily goal below to check compatibility and save your personalised step-by-step plan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startBuilderForJourney('work-focus')}
              className="min-h-[42px] px-4 py-2 bg-[#202630] hover:bg-[#29313F] border border-white/10 text-xs font-semibold text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Create a Blueprint
            </button>
          </div>
        ) : (
          <div className="bg-[#171B22] border border-white/10 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#AEB5C0]">
                <span className="text-[#3F63E8] font-medium">{activeJourney?.title || 'Life Setup'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {activeBlueprint.deviceIds.length} device(s)
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {completedStepsCount} setup step{completedStepsCount === 1 ? '' : 's'} checked
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-white">
                {activeBlueprint.name}
              </h3>
              <p className="text-xs text-[#AEB5C0]">
                Includes:{' '}
                {activeBlueprint.deviceIds
                  .map((id) => devices.find((d) => d.id === id)?.customName)
                  .filter(Boolean)
                  .join(', ') || 'Open to update devices'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveBlueprintId(activeBlueprint.id);
                setRoute('blueprints');
              }}
              className="min-h-[44px] px-5 py-2.5 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              Open Blueprint
            </button>
          </div>
        )}
      </section>

      {/* D. Explore Your Life Setup (6 Journeys) */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">Plan Around How You Live</h2>
          <p className="text-xs text-[#AEB5C0] mt-0.5">
            Choose an everyday priority to turn your devices into a clear, practical setup
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {JOURNEYS.map((journey) => (
            <div
              key={journey.id}
              className="bg-[#171B22] border border-white/8 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <JourneyVisual
                  journeyId={journey.id}
                  imageUrl={journey.imageUrl}
                  title={journey.title}
                  className="aspect-[16/10] w-full border-b border-white/6"
                />
                <div className="p-5 space-y-2">
                  <p className="text-xs font-medium text-[#3F63E8]">{journey.subtitle}</p>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {journey.title}
                  </h3>
                  <p className="text-sm text-[#AEB5C0] leading-relaxed">
                    {journey.goal}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-1">
                <button
                  type="button"
                  onClick={() => startBuilderForJourney(journey.id)}
                  className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-[#202630] hover:bg-[#3F63E8] text-white text-xs font-semibold transition-colors flex items-center justify-between"
                >
                  <span>Build {journey.title} Plan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <DeviceOnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
      />
    </div>
  );
}
