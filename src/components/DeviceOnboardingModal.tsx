import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
  Plus,
  SkipForward,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { DEVICE_CATALOG, MODEL_UNSPECIFIED } from '../data/ecosystemData';
import { useEcosystem } from '../context/EcosystemContext';
import { DeviceCategory, OwnershipStatus } from '../types';

const ONBOARDING_STEPS: {
  category: DeviceCategory;
  title: string;
  helper: string;
}[] = [
  {
    category: 'Smartphones',
    title: 'Samsung Galaxy Smartphones',
    helper: 'Pick the Galaxy S, Z, or A phone you use every day—or one you are considering.',
  },
  {
    category: 'Tablets',
    title: 'Galaxy Tablets',
    helper: 'Include a Galaxy Tab S or Tab A to see Second Screen, Quick Share, and Multi Control support.',
  },
  {
    category: 'Computers',
    title: 'Galaxy Laptops & Windows PCs',
    helper: 'Add your Galaxy Book or Windows PC to unlock cross-screen desk and file workflows.',
  },
  {
    category: 'Wearables',
    title: 'Galaxy Watches, Buds & Rings',
    helper: 'Include Galaxy Buds for smooth audio switching, or a Watch or Ring for wellness tracking.',
  },
  {
    category: 'Home & Entertainment',
    title: 'Samsung TVs, Monitors & SmartThings',
    helper: 'Add your Smart TV, Smart Monitor, Soundbar, or Bespoke appliances to plan living-room and home routines.',
  },
];

interface DeviceOnboardingModalProps {
  open: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export function DeviceOnboardingModal({
  open,
  onClose,
  onComplete,
}: DeviceOnboardingModalProps) {
  const {
    devices,
    addDevice,
    removeDevice,
    loadSampleEcosystem,
    onboardingDraft,
    setOnboardingDraft,
  } = useEcosystem();

  const [justAddedCount, setJustAddedCount] = useState(0);

  const stepIdx = onboardingDraft.stepIdx;
  const currentStep = ONBOARDING_STEPS[stepIdx] || ONBOARDING_STEPS[0];
  const currentDraft = onboardingDraft.byCategory[currentStep.category];

  const familiesInStep = useMemo(
    () => DEVICE_CATALOG.filter((f) => f.category === currentStep.category),
    [currentStep.category]
  );

  const activeFamilyCatalog = useMemo(
    () => familiesInStep.find((f) => f.family === currentDraft.family) ?? familiesInStep[0],
    [familiesInStep, currentDraft.family]
  );

  const devicesInCategory = useMemo(
    () => devices.filter((d) => d.category === currentStep.category),
    [devices, currentStep.category]
  );

  if (!open) return null;

  const setStepIdx = (nextIndex: number) => {
    setOnboardingDraft((prev) => ({
      ...prev,
      stepIdx: Math.max(0, Math.min(ONBOARDING_STEPS.length - 1, nextIndex)),
    }));
  };

  const updateCurrentDraft = (
    patch: Partial<{
      family: string;
      modelName: string;
      ownership: OwnershipStatus;
      customName: string;
    }>
  ) => {
    setOnboardingDraft((prev) => ({
      ...prev,
      byCategory: {
        ...prev.byCategory,
        [currentStep.category]: {
          ...prev.byCategory[currentStep.category],
          ...patch,
        },
      },
    }));
  };

  const handleFamilyChange = (familyName: string) => {
    const fam = familiesInStep.find((f) => f.family === familyName);
    updateCurrentDraft({
      family: familyName,
      modelName: fam?.models[0]?.name || MODEL_UNSPECIFIED,
    });
  };

  const handleAddInCategory = () => {
    if (!activeFamilyCatalog) return;
    const resolvedModel = currentDraft.modelName || MODEL_UNSPECIFIED;
    const resolvedName =
      currentDraft.customName.trim() ||
      (resolvedModel === MODEL_UNSPECIFIED
        ? `My ${activeFamilyCatalog.family}`
        : resolvedModel);

    addDevice({
      category: currentStep.category,
      family: activeFamilyCatalog.family,
      modelName: resolvedModel,
      ownership: currentDraft.ownership,
      customName: resolvedName,
    });
    updateCurrentDraft({ customName: '' });
    setJustAddedCount((c) => c + 1);
  };

  const handleNextOrFinish = () => {
    if (stepIdx < ONBOARDING_STEPS.length - 1) {
      setStepIdx(stepIdx + 1);
    } else {
      onComplete?.();
      onClose();
    }
  };

  const handlePrevious = () => {
    if (stepIdx > 0) {
      setStepIdx(stepIdx - 1);
    }
  };

  const handleLoadIllustrativeDemo = () => {
    loadSampleEcosystem();
    onComplete?.();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/75 backdrop-blur-sm p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
    >
      <div className="w-full max-w-2xl bg-[#171B22] border border-white/10 rounded-t-2xl md:rounded-2xl shadow-2xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-semibold text-[#3F63E8]">
              Guided Device Onboarding · Step {stepIdx + 1} of {ONBOARDING_STEPS.length}
            </p>
            <h2
              id="onboarding-modal-title"
              className="font-display text-lg font-semibold text-white mt-0.5"
            >
              {currentStep.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guided onboarding"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#AEB5C0] hover:text-white hover:bg-white/5 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Progress Tabs (Preserves progress on jump) */}
        <div className="px-5 sm:px-6 py-3 border-b border-white/8 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {ONBOARDING_STEPS.map((st, idx) => {
            const count = devices.filter((d) => d.category === st.category).length;
            const active = idx === stepIdx;
            return (
              <button
                key={st.category}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#3F63E8] text-white'
                    : 'bg-[#202630] text-[#AEB5C0] hover:text-white'
                }`}
              >
                <span>{st.category}</span>
                {count > 0 && (
                  <span className="font-mono-tabular text-xs opacity-85">({count})</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          <p className="text-sm text-[#AEB5C0] leading-relaxed">{currentStep.helper}</p>

          {/* Manual entry & control summary */}
          <div className="p-3.5 rounded-xl bg-[#0E1117] border border-white/8 flex items-start gap-2.5 text-xs text-[#AEB5C0] leading-relaxed">
            <Info className="w-4 h-4 text-[#3F63E8] shrink-0 mt-0.5" />
            <span>
              Add what you own—or plan to buy—and skip any category you do not use. Your selections stay saved when you move between steps. Nothing is scanned automatically.
            </span>
          </div>

          {/* Form Controls */}
          <div className="bg-[#202630]/70 border border-white/8 rounded-xl p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="onb-family"
                  className="block text-xs font-medium text-[#AEB5C0] mb-1.5"
                >
                  Product Family
                </label>
                <select
                  id="onb-family"
                  value={activeFamilyCatalog?.family || ''}
                  onChange={(e) => handleFamilyChange(e.target.value)}
                  className="w-full min-h-[44px] bg-[#171B22] border border-white/10 rounded-lg px-3 text-sm text-white focus:outline-none focus:border-[#3F63E8]"
                >
                  {familiesInStep.map((f) => (
                    <option key={f.family} value={f.family}>
                      {f.family}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="onb-model"
                  className="block text-xs font-medium text-[#AEB5C0] mb-1.5"
                >
                  Exact Model (or Unspecified)
                </label>
                <select
                  id="onb-model"
                  value={currentDraft.modelName}
                  onChange={(e) => updateCurrentDraft({ modelName: e.target.value })}
                  className="w-full min-h-[44px] bg-[#171B22] border border-white/10 rounded-lg px-3 text-sm text-white focus:outline-none focus:border-[#3F63E8]"
                >
                  {activeFamilyCatalog?.models.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="onb-custom"
                  className="block text-xs font-medium text-[#AEB5C0] mb-1.5"
                >
                  Nickname <span className="text-[#AEB5C0]/60">(optional)</span>
                </label>
                <input
                  id="onb-custom"
                  type="text"
                  value={currentDraft.customName}
                  onChange={(e) => updateCurrentDraft({ customName: e.target.value })}
                  placeholder={
                    currentDraft.modelName === MODEL_UNSPECIFIED
                      ? `e.g. My ${activeFamilyCatalog?.family}`
                      : `e.g. Daily ${currentDraft.modelName}`
                  }
                  className="w-full min-h-[44px] bg-[#171B22] border border-white/10 rounded-lg px-3 text-sm text-white placeholder-[#AEB5C0]/50 focus:outline-none focus:border-[#3F63E8]"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#AEB5C0] mb-1.5">
                  Ownership Status
                </span>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#171B22] border border-white/10 rounded-lg">
                  <button
                    type="button"
                    onClick={() => updateCurrentDraft({ ownership: 'OWNED' })}
                    className={`min-h-[36px] text-xs font-medium rounded-md transition-colors ${
                      currentDraft.ownership === 'OWNED'
                        ? 'bg-[#3F63E8] text-white'
                        : 'text-[#AEB5C0] hover:text-white'
                    }`}
                  >
                    Owned
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCurrentDraft({ ownership: 'PLANNING_TO_BUY' })}
                    className={`min-h-[36px] text-xs font-medium rounded-md transition-colors ${
                      currentDraft.ownership === 'PLANNING_TO_BUY'
                        ? 'bg-[#3F63E8] text-white'
                        : 'text-[#AEB5C0] hover:text-white'
                    }`}
                  >
                    Planning to Buy
                  </button>
                </div>
              </div>
            </div>

            {currentDraft.modelName === MODEL_UNSPECIFIED && (
              <p className="text-xs text-amber-400 leading-relaxed">
                Without an exact model, model-specific features stay marked Unverified rather than guessing.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-[#AEB5C0] font-mono-tabular">
                {justAddedCount > 0 ? `${justAddedCount} added just now` : 'Add a device or skip this category'}
              </span>
              <button
                type="button"
                onClick={handleAddInCategory}
                className="min-h-[42px] px-4 py-2 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add {currentStep.category.replace('Home & Entertainment', 'Device')}</span>
              </button>
            </div>
          </div>

          {/* Currently saved in this category */}
          {devicesInCategory.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-white">
                In {currentStep.category} ({devicesInCategory.length})
              </p>
              <div className="divide-y divide-white/8 border border-white/8 rounded-xl bg-[#0E1117]/60">
                {devicesInCategory.map((dev) => (
                  <div
                    key={dev.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-white truncate">{dev.customName}</p>
                      <p className="text-[#AEB5C0] truncate mt-0.5">
                        {dev.family} · {dev.modelName} ·{' '}
                        {dev.ownership === 'OWNED' ? 'Owned' : 'Planning to Buy'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDevice(dev.id)}
                      aria-label={`Remove ${dev.customName}`}
                      className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-[#AEB5C0] hover:text-rose-400 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Illustrative Sample Kit helper */}
          {devices.length === 0 && (
            <div className="pt-1 flex flex-wrap items-center justify-between gap-3 text-xs text-[#AEB5C0]">
              <span>Just exploring? Try an example 5-device setup to see how everything connects.</span>
              <button
                type="button"
                onClick={handleLoadIllustrativeDemo}
                className="min-h-[38px] px-3 py-1.5 bg-[#202630] hover:bg-[#2A3240] border border-white/10 rounded-lg text-xs font-medium text-white inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#3F63E8]" />
                <span>Try Example Setup</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={handlePrevious}
                className="min-h-[42px] px-3.5 py-2 rounded-lg border border-white/10 text-xs font-medium text-white hover:bg-white/5 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleNextOrFinish}
              className="min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-medium text-[#AEB5C0] hover:text-white hover:bg-white/5 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>
                {stepIdx < ONBOARDING_STEPS.length - 1
                  ? 'Skip category'
                  : 'Finish'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => {
                onComplete?.();
                onClose();
              }}
              className="min-h-[42px] px-3.5 py-2 bg-[#202630] hover:bg-[#2A3240] border border-white/10 rounded-lg text-xs font-medium text-white whitespace-nowrap"
            >
              Save & Close ({devices.length})
            </button>
            {stepIdx < ONBOARDING_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNextOrFinish}
                className="min-h-[42px] px-4 py-2 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextOrFinish}
                className="min-h-[42px] px-4 py-2 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Finish Setup</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
