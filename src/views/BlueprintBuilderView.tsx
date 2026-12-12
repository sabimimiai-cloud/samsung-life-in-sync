import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Edit3,
  Plus,
} from 'lucide-react';
import { BlueprintResultsView } from '../components/BlueprintResultsView';
import { DeviceCategoryVisual, JourneyVisual } from '../components/DeviceArtwork';
import { DeviceFormModal } from '../components/DeviceFormModal';
import { useEcosystem } from '../context/EcosystemContext';
import { JOURNEYS } from '../data/journeysData';
import { JourneyId, UserDevice } from '../types';
import { evaluateBlueprint, isUnspecifiedModel } from '../utils/compatibilityEngine';

const STEPS = [
  '1. Choose Goal',
  '2. Your Devices',
  '3. Your Routine',
  '4. Desired Results',
  '5. Review Plan',
  '6. Blueprint',
];

export function BlueprintBuilderView() {
  const {
    devices,
    addDevice,
    builderDraft,
    setBuilderDraft,
    saveBlueprint,
    blueprints,
    setRoute,
    setActiveBlueprintId,
    loadSampleEcosystem,
  } = useEcosystem();

  const [step, setStep] = useState<number>(1);
  const [validationError, setValidationError] = useState<string>('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [localCompletedSteps, setLocalCompletedSteps] = useState<Record<string, boolean>>(() => {
    if (builderDraft.editingBlueprintId) {
      const existing = blueprints.find((b) => b.id === builderDraft.editingBlueprintId);
      return existing?.completedSetupSteps || {};
    }
    return {};
  });

  useEffect(() => {
    if (builderDraft.editingBlueprintId) {
      const existing = blueprints.find((b) => b.id === builderDraft.editingBlueprintId);
      setLocalCompletedSteps(existing?.completedSetupSteps || {});
    } else {
      setLocalCompletedSteps({});
    }
  }, [builderDraft.editingBlueprintId, blueprints]);

  const selectedJourney =
    JOURNEYS.find((j) => j.id === builderDraft.journeyId) || JOURNEYS[0];

  const selectedDevices = useMemo(
    () => devices.filter((d) => builderDraft.deviceIds.includes(d.id)),
    [devices, builderDraft.deviceIds]
  );

  const reviewPreview = useMemo(
    () =>
      evaluateBlueprint(
        builderDraft.journeyId,
        selectedDevices,
        builderDraft.answers,
        builderDraft.selectedOutcomes
      ),
    [builderDraft.journeyId, selectedDevices, builderDraft.answers, builderDraft.selectedOutcomes]
  );

  const handleSelectJourney = (journeyId: JourneyId) => {
    const j = JOURNEYS.find((item) => item.id === journeyId);
    setBuilderDraft((prev) => ({
      ...prev,
      journeyId,
      answers: prev.journeyId === journeyId ? prev.answers : {},
      selectedOutcomes: prev.journeyId === journeyId ? prev.selectedOutcomes : [],
      blueprintName:
        prev.blueprintName && prev.journeyId === journeyId
          ? prev.blueprintName
          : j?.defaultBlueprintTitle || 'Life Setup Blueprint',
    }));
    setValidationError('');
  };

  const toggleDevice = (id: string) => {
    setValidationError('');
    setBuilderDraft((prev) => ({
      ...prev,
      deviceIds: prev.deviceIds.includes(id)
        ? prev.deviceIds.filter((x) => x !== id)
        : [...prev.deviceIds, id],
    }));
  };

  const handleAddNewDeviceInBuilder = (data: Omit<UserDevice, 'id' | 'addedAt'>) => {
    const created = addDevice(data);
    setBuilderDraft((prev) => ({
      ...prev,
      deviceIds: [...prev.deviceIds, created.id],
    }));
    setValidationError('');
  };

  const handleSingleAnswer = (questionId: string, value: string) => {
    setValidationError('');
    setBuilderDraft((prev) => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: value },
    }));
  };

  const handleMultiAnswer = (questionId: string, value: string) => {
    setValidationError('');
    setBuilderDraft((prev) => {
      const current = Array.isArray(prev.answers[questionId])
        ? (prev.answers[questionId] as string[])
        : [];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return {
        ...prev,
        answers: { ...prev.answers, [questionId]: next },
      };
    });
  };

  const toggleOutcome = (outcome: string) => {
    setValidationError('');
    setBuilderDraft((prev) => ({
      ...prev,
      selectedOutcomes: prev.selectedOutcomes.includes(outcome)
        ? prev.selectedOutcomes.filter((o) => o !== outcome)
        : [...prev.selectedOutcomes, outcome],
    }));
  };

  const goNext = () => {
    setValidationError('');
    if (step === 2 && selectedDevices.length === 0) {
      setValidationError('Pick or add at least one device so we can check what works together.');
      return;
    }
    if (step === 3) {
      const answeredCount = selectedJourney.questions.filter((q) => {
        const val = builderDraft.answers[q.id];
        return Array.isArray(val) ? val.length > 0 : Boolean(val);
      }).length;
      if (answeredCount === 0) {
        setValidationError('Answer at least one question so we can tailor this setup to your day.');
        return;
      }
    }
    if (
      step === 4 &&
      builderDraft.selectedOutcomes.length === 0 &&
      !builderDraft.customOutcomeNote.trim()
    ) {
      setValidationError('Choose at least one goal or add a short note describing what you want to do.');
      return;
    }
    if (step === 5 && !builderDraft.blueprintName.trim()) {
      setBuilderDraft((prev) => ({
        ...prev,
        blueprintName: selectedJourney.defaultBlueprintTitle,
      }));
    }
    setStep((s) => Math.min(6, s + 1));
  };

  const goBack = () => {
    setValidationError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSaveBlueprint = () => {
    const saved = saveBlueprint(
      {
        name: builderDraft.blueprintName.trim() || selectedJourney.defaultBlueprintTitle,
        journeyId: builderDraft.journeyId,
        deviceIds: builderDraft.deviceIds,
        answers: builderDraft.answers,
        selectedOutcomes: builderDraft.selectedOutcomes,
        customOutcomeNote: builderDraft.customOutcomeNote.trim(),
        completedSetupSteps: localCompletedSteps,
      },
      builderDraft.editingBlueprintId
    );
    setBuilderDraft((prev) => ({ ...prev, editingBlueprintId: saved.id }));
    setActiveBlueprintId(saved.id);
  };

  const verifiedPreviewCount = reviewPreview.evaluations.filter(
    (e) => e.verificationTier === 'VERIFIED'
  ).length;
  const conditionalPreviewCount = reviewPreview.evaluations.filter(
    (e) => e.verificationTier === 'CONDITIONAL'
  ).length;

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <div className="bg-[#171B22] border border-white/8 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#3F63E8]">
            LIFE SETUP BUILDER · {selectedJourney.title.toUpperCase()}
          </p>
          <span className="text-xs font-mono-tabular text-[#AEB5C0]">
            Step {step} of 6
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {STEPS.map((label, idx) => {
            const stepNum = idx + 1;
            const active = step === stepNum;
            const completed = step > stepNum;
            return (
              <button
                key={label}
                type="button"
                disabled={stepNum > step && step < 6}
                onClick={() => {
                  if (stepNum <= step || step === 6) {
                    setValidationError('');
                    setStep(stepNum);
                  }
                }}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors truncate ${
                  active
                    ? 'bg-[#3F63E8] text-white'
                    : completed
                      ? 'bg-[#202630] text-white hover:bg-[#2A3240]'
                      : 'bg-[#0E1117] text-[#AEB5C0]/60 cursor-default'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {validationError && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* STEP 1 — CHOOSE YOUR GOAL */}
      {step === 1 && (
        <section className="space-y-5">
          <div>
            <h1 className="font-display text-2xl font-semibold text-white">
              What Do You Want to Improve First?
            </h1>
            <p className="text-sm text-[#AEB5C0] mt-1">
              Choose the everyday routine you want your Samsung devices to make smoother.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {JOURNEYS.map((j) => {
              const selected = builderDraft.journeyId === j.id;
              return (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => handleSelectJourney(j.id)}
                  className={`text-left rounded-xl overflow-hidden border transition-all flex flex-col ${
                    selected
                      ? 'bg-[#1C2230] border-[#3F63E8]'
                      : 'bg-[#171B22] border-white/8 hover:border-white/20'
                  }`}
                >
                  <JourneyVisual
                    journeyId={j.id}
                    imageUrl={j.imageUrl}
                    title={j.title}
                    className="h-32 w-full border-b border-white/6"
                  />
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#3F63E8]">{j.subtitle}</span>
                      {selected && <Check className="w-4 h-4 text-[#3F63E8]" />}
                    </div>
                    <h2 className="font-display text-base font-semibold text-white">{j.title}</h2>
                    <p className="text-xs text-[#AEB5C0] leading-relaxed">{j.goal}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* STEP 2 — SELECT YOUR DEVICES */}
      {step === 2 && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-semibold text-white">
                Choose Your Devices
              </h1>
              <p className="text-sm text-[#AEB5C0] mt-1">
                Pick the devices to include in {selectedJourney.title}, or add another device right now.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="min-h-[42px] px-4 py-2 bg-[#202630] hover:bg-[#2A3240] border border-white/12 rounded-lg text-xs font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 text-[#3F63E8]" />
              <span>Add a Device</span>
            </button>
          </div>

          {devices.length === 0 ? (
            <div className="bg-[#171B22] border border-white/8 rounded-2xl p-8 text-center space-y-4">
              <p className="font-display text-lg font-semibold text-white">
                Let’s start with what you own
              </p>
              <p className="text-sm text-[#AEB5C0] max-w-md mx-auto">
                Add a device you own or plan to buy—or try an example setup—to see which features work together.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(true)}
                  className="min-h-[44px] px-5 py-2.5 bg-[#3F63E8] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add a Device</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    loadSampleEcosystem();
                  }}
                  className="min-h-[44px] px-4 py-2.5 bg-[#202630] border border-white/10 text-xs font-medium text-[#AEB5C0] hover:text-white rounded-xl"
                >
                  Try Example Setup
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {devices.map((dev) => {
                const selected = builderDraft.deviceIds.includes(dev.id);
                return (
                  <button
                    key={dev.id}
                    type="button"
                    onClick={() => toggleDevice(dev.id)}
                    className={`text-left rounded-xl overflow-hidden border transition-all flex flex-col ${
                      selected
                        ? 'bg-[#1C2230] border-[#3F63E8]'
                        : 'bg-[#171B22] border-white/8 hover:border-white/20'
                    }`}
                  >
                    <DeviceCategoryVisual
                      category={dev.category}
                      family={dev.family}
                      className="h-28 w-full border-b border-white/6"
                    />
                    <div className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-[#AEB5C0]">
                          {dev.category} · {dev.ownership === 'OWNED' ? 'Owned' : 'Planning to Buy'}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                            selected
                              ? 'bg-[#3F63E8] border-[#3F63E8] text-white'
                              : 'border-white/20 bg-transparent'
                          }`}
                        >
                          {selected && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                      <p className="font-display text-base font-semibold text-white truncate">
                        {dev.customName}
                      </p>
                      <p
                        className={`text-xs truncate ${
                          isUnspecifiedModel(dev) ? 'text-amber-400' : 'text-[#AEB5C0]'
                        }`}
                      >
                        {dev.family} · {dev.modelName}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* STEP 3 — DESCRIBE YOUR NEEDS */}
      {step === 3 && (
        <section className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-semibold text-white">
              Tell Us About Your {selectedJourney.title} Routine
            </h1>
            <p className="text-sm text-[#AEB5C0] mt-1">
              A few quick answers help us focus on features that genuinely fit how you use your devices.
            </p>
          </div>

          {selectedJourney.boundaryNotice && (
            <div className="p-4 rounded-xl bg-[#171B22] border border-white/10 text-xs text-[#AEB5C0] leading-relaxed">
              {selectedJourney.boundaryNotice}
            </div>
          )}

          <div className="space-y-5">
            {selectedJourney.questions.map((q, idx) => {
              const currentVal = builderDraft.answers[q.id];
              return (
                <div
                  key={q.id}
                  className="bg-[#171B22] border border-white/8 rounded-xl p-5 space-y-3"
                >
                  <p className="font-display text-base font-medium text-white">
                    <span className="font-mono-tabular text-[#3F63E8] mr-2">0{idx + 1}.</span>
                    {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt) => {
                      const isSelected =
                        q.type === 'multi'
                          ? Array.isArray(currentVal) && currentVal.includes(opt.value)
                          : currentVal === opt.value;

                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            q.type === 'multi'
                              ? handleMultiAnswer(q.id, opt.value)
                              : handleSingleAnswer(q.id, opt.value)
                          }
                          className={`min-h-[44px] px-4 py-2.5 rounded-lg text-left text-xs font-medium border transition-colors flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-[#3F63E8]/15 border-[#3F63E8] text-white'
                              : 'bg-[#202630] border-white/8 text-[#AEB5C0] hover:text-white'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {isSelected && <Check className="w-4 h-4 text-[#3F63E8] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* STEP 4 — DEFINE YOUR DESIRED OUTCOME */}
      {step === 4 && (
        <section className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-semibold text-white">
              Choose What Matters Most
            </h1>
            <p className="text-sm text-[#AEB5C0] mt-1">
              Pick the everyday results you want this Life Setup Blueprint to focus on.
            </p>
          </div>

          <div className="bg-[#171B22] border border-white/8 rounded-xl p-5 space-y-3">
            {selectedJourney.outcomeOptions.map((outcome) => {
              const checked = builderDraft.selectedOutcomes.includes(outcome);
              return (
                <button
                  key={outcome}
                  type="button"
                  onClick={() => toggleOutcome(outcome)}
                  className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-left text-sm flex items-center justify-between gap-3 transition-colors ${
                    checked
                      ? 'bg-[#3F63E8]/15 border-[#3F63E8] text-white'
                      : 'bg-[#202630] border-white/8 text-[#AEB5C0] hover:text-white'
                  }`}
                >
                  <span>{outcome}</span>
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                      checked
                        ? 'bg-[#3F63E8] border-[#3F63E8] text-white'
                        : 'border-white/20'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}

            <div className="pt-3">
              <label
                htmlFor="custom-outcome-note"
                className="block text-xs font-medium text-[#AEB5C0] mb-1.5"
              >
                Anything else you want this setup to help with?{' '}
                <span className="text-[#AEB5C0]/60">(optional)</span>
              </label>
              <textarea
                id="custom-outcome-note"
                rows={3}
                value={builderDraft.customOutcomeNote}
                onChange={(e) =>
                  setBuilderDraft((prev) => ({ ...prev, customOutcomeNote: e.target.value }))
                }
                placeholder="Tell us about a specific room, habit, or goal you want to include..."
                className="w-full bg-[#202630] border border-white/10 rounded-xl p-3 text-sm text-white placeholder-[#AEB5C0]/50 focus:outline-none focus:border-[#3F63E8]"
              />
            </div>
          </div>
        </section>
      )}

      {/* STEP 5 — REVIEW YOUR SETUP */}
      {step === 5 && (
        <section className="space-y-5">
          <div>
            <h1 className="font-display text-2xl font-semibold text-white">
              Review Before Building
            </h1>
            <p className="text-sm text-[#AEB5C0] mt-1">
              Double-check your chosen focus, devices, and compatibility preview before creating your blueprint.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#171B22] border border-white/8 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-white">Chosen Focus</h2>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-[#3F63E8] hover:underline inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
              <p className="text-sm text-white font-medium">{selectedJourney.title}</p>
              <p className="text-xs text-[#AEB5C0]">{selectedJourney.goal}</p>
            </div>

            <div className="bg-[#171B22] border border-white/8 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-white">
                  Selected Devices ({selectedDevices.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs text-[#3F63E8] hover:underline inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
              <ul className="space-y-1.5 text-xs text-[#AEB5C0]">
                {selectedDevices.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2">
                    <span className="text-white">{d.customName}</span>
                    <span className={isUnspecifiedModel(d) ? 'text-amber-400' : ''}>
                      {d.modelName}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#171B22] border border-white/8 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-white">Your Goals</h2>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="text-xs text-[#3F63E8] hover:underline inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
              <ul className="space-y-1 text-xs text-[#AEB5C0]">
                {builderDraft.selectedOutcomes.map((o) => (
                  <li key={o}>• {o}</li>
                ))}
                {builderDraft.customOutcomeNote && <li>• {builderDraft.customOutcomeNote}</li>}
              </ul>
            </div>

            <div className="bg-[#171B22] border border-white/8 rounded-xl p-5 space-y-3">
              <h2 className="font-display text-base font-semibold text-white">
                Compatibility Preview
              </h2>
              <div className="space-y-1.5 text-xs">
                <p className="text-[#AEB5C0]">
                  Features checked:{' '}
                  <span className="text-white font-mono-tabular">
                    {reviewPreview.evaluations.length}
                  </span>
                </p>
                <p className="text-emerald-400 font-mono-tabular">
                  {verifiedPreviewCount} Verified
                </p>
                {conditionalPreviewCount > 0 && (
                  <p className="text-sky-400 font-mono-tabular">
                    {conditionalPreviewCount} Conditional
                  </p>
                )}
                <p className="text-amber-400 font-mono-tabular">
                  {reviewPreview.evaluations.filter((e) => e.status === 'UNVERIFIED').length} Unverified
                </p>
                <p className="text-rose-400 font-mono-tabular">
                  {reviewPreview.evaluations.filter((e) => e.status === 'UNSUPPORTED').length} Unsupported
                </p>
                {reviewPreview.missingGaps.length > 0 && (
                  <p className="text-amber-300 pt-1">
                    {reviewPreview.missingGaps.length} helpful next{' '}
                    {reviewPreview.missingGaps.length === 1 ? 'step' : 'steps'} spotted.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* STEP 6 — GENERATED BLUEPRINT RESULTS */}
      {step === 6 && (() => {
        const savedMeta = builderDraft.editingBlueprintId
          ? blueprints.find((b) => b.id === builderDraft.editingBlueprintId)
          : undefined;
        return (
          <BlueprintResultsView
            blueprintName={builderDraft.blueprintName || selectedJourney.defaultBlueprintTitle}
            onBlueprintNameChange={(name) =>
              setBuilderDraft((prev) => ({ ...prev, blueprintName: name }))
            }
            journeyId={builderDraft.journeyId}
            selectedDevices={selectedDevices}
            answers={builderDraft.answers}
            selectedOutcomes={builderDraft.selectedOutcomes}
            customOutcomeNote={builderDraft.customOutcomeNote}
            completedSetupSteps={localCompletedSteps}
            onToggleSetupStep={(key) =>
              setLocalCompletedSteps((prev) => ({ ...prev, [key]: !prev[key] }))
            }
            onSave={handleSaveBlueprint}
            isSaved={Boolean(builderDraft.editingBlueprintId)}
            createdAt={savedMeta?.createdAt}
            updatedAt={savedMeta?.updatedAt}
            onBack={goBack}
            onEditSetup={() => setStep(2)}
            onGoToDevices={() => setRoute('devices')}
          />
        );
      })()}

      {/* Wizard Footer Controls (Steps 1-5) */}
      {step < 6 && (
        <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={step === 1 ? () => setRoute('home') : goBack}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-white/10 text-sm font-medium text-[#AEB5C0] hover:text-white inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{step === 1 ? 'Cancel' : 'Back'}</span>
          </button>

          <button
            type="button"
            onClick={goNext}
            className="min-h-[44px] px-6 py-2.5 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <span>{step === 5 ? 'Build My Blueprint' : 'Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <DeviceFormModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleAddNewDeviceInBuilder}
      />
    </div>
  );
}

