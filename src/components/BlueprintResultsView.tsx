import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  Layers,
  Save,
} from 'lucide-react';
import { JOURNEYS } from '../data/journeysData';
import { JourneyId, UserDevice } from '../types';
import {
  evaluateBlueprint,
  getPersonalRecommendations,
  isUnspecifiedModel,
} from '../utils/compatibilityEngine';
import { CompatibilityResultCard, CompatibilityStatusLabel } from './CompatibilityBadge';
import { DeviceCategoryVisual } from './DeviceArtwork';

interface BlueprintResultsViewProps {
  blueprintName: string;
  onBlueprintNameChange?: (name: string) => void;
  journeyId: JourneyId;
  selectedDevices: UserDevice[];
  answers: Record<string, string | string[]>;
  selectedOutcomes: string[];
  customOutcomeNote: string;
  completedSetupSteps: Record<string, boolean>;
  onToggleSetupStep: (stepKey: string) => void;
  onSave?: () => void;
  isSaved?: boolean;
  onBack?: () => void;
  onEditSetup?: () => void;
  onGoToDevices?: () => void;
  createdAt?: string;
  updatedAt?: string;
}

function formatBlueprintDate(iso?: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function slugifyFilename(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return slug || 'life-setup-blueprint';
}

export function BlueprintResultsView({
  blueprintName,
  onBlueprintNameChange,
  journeyId,
  selectedDevices,
  answers,
  selectedOutcomes,
  customOutcomeNote,
  completedSetupSteps,
  onToggleSetupStep,
  onSave,
  isSaved,
  onBack,
  onEditSetup,
  onGoToDevices,
  createdAt,
  updatedAt,
}: BlueprintResultsViewProps) {
  const journey = JOURNEYS.find((j) => j.id === journeyId) || JOURNEYS[0];
  const [selectedCapabilityTab, setSelectedCapabilityTab] = useState<string | null>(null);
  const [saveConfirmed, setSaveConfirmed] = useState(false);

  const { evaluations, workflows, missingGaps } = useMemo(
    () => evaluateBlueprint(journeyId, selectedDevices, answers, selectedOutcomes),
    [journeyId, selectedDevices, answers, selectedOutcomes]
  );

  const personalRecs = useMemo(
    () => getPersonalRecommendations(selectedDevices, journeyId),
    [selectedDevices, journeyId]
  );

  const formattedCreated = formatBlueprintDate(createdAt);
  const formattedUpdated = formatBlueprintDate(updatedAt);

  const verifiedCount = evaluations.filter((e) => e.verificationTier === 'VERIFIED').length;
  const conditionalCount = evaluations.filter((e) => e.verificationTier === 'CONDITIONAL').length;
  const unverifiedCount = evaluations.filter((e) => e.status === 'UNVERIFIED').length;
  const unsupportedCount = evaluations.filter((e) => e.status === 'UNSUPPORTED').length;

  const activeGuidanceEval =
    evaluations.find((e) => e.capability.id === selectedCapabilityTab) || evaluations[0];

  const handleSave = () => {
    if (!onSave) return;
    onSave();
    setSaveConfirmed(true);
    window.setTimeout(() => setSaveConfirmed(false), 2500);
  };

  const handleExportBlueprint = () => {
    const title = blueprintName.trim() || journey.defaultBlueprintTitle;
    const payload = {
      exportedAt: new Date().toISOString(),
      disclaimer:
        'SAMSUNG — LIFE, IN SYNC. Independent concept Life Setup Blueprint export. Not affiliated with Samsung.',
      blueprintName: title,
      journey: journey.title,
      selectedDevices: selectedDevices.map((d) => ({
        customName: d.customName,
        category: d.category,
        family: d.family,
        modelName: d.modelName,
        ownership: d.ownership,
        softwareVersion: d.softwareVersion || undefined,
      })),
      selectedOutcomes,
      customOutcomeNote: customOutcomeNote || undefined,
      answers,
      completedSetupSteps,
      compatibilitySummary: evaluations.map((ev) => ({
        capability: ev.capability.name,
        status: ev.status,
        verificationTier: ev.verificationTier,
        headline: ev.headline,
        explanation: ev.explanation,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slugifyFilename(title)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm text-[#AEB5C0] hover:text-white min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        )}

        <div className="flex flex-wrap items-center gap-2.5 ml-auto">
          <button
            type="button"
            onClick={handleExportBlueprint}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-white/15 text-xs font-medium text-white hover:bg-white/5 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Plan</span>
          </button>
          {onEditSetup && (
            <button
              type="button"
              onClick={onEditSetup}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-white/15 text-xs font-medium text-white hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Devices & Needs</span>
            </button>
          )}
          {onSave && (
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 rounded-lg bg-[#3F63E8] hover:bg-[#3456D4] text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              {saveConfirmed ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>
                {saveConfirmed
                  ? 'Saved to This Browser'
                  : isSaved
                    ? 'Update Saved Plan'
                    : 'Save This Plan'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* A. Blueprint Header */}
      <section className="bg-[#171B22] border border-white/10 rounded-2xl p-6 md:p-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#AEB5C0]">
          <span className="text-[#3F63E8] font-medium">Life Setup Blueprint</span>
          <span aria-hidden="true">·</span>
          <span>{journey.title}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">
            {selectedDevices.length} {selectedDevices.length === 1 ? 'device' : 'devices'}
          </span>
          {formattedCreated && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">Created {formattedCreated}</span>
            </>
          )}
          {formattedUpdated && formattedUpdated !== formattedCreated && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">Updated {formattedUpdated}</span>
            </>
          )}
        </div>

        {onBlueprintNameChange ? (
          <input
            type="text"
            value={blueprintName}
            onChange={(e) => onBlueprintNameChange(e.target.value)}
            aria-label="Blueprint title"
            className="w-full font-display text-2xl sm:text-3xl font-semibold text-white bg-transparent border-b border-white/10 focus:border-[#3F63E8] pb-1.5 focus:outline-none"
          />
        ) : (
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white text-balance">
            {blueprintName || journey.defaultBlueprintTitle}
          </h1>
        )}

        <p className="text-sm sm:text-base text-[#AEB5C0] leading-relaxed max-w-2xl">
          Here is how your devices fit together—with practical steps and honest notes wherever a model or setting needs checking.
        </p>

        {journey.boundaryNotice && (
          <div className="p-3.5 rounded-xl bg-[#202630] border border-white/8 text-xs text-[#AEB5C0] leading-relaxed">
            {journey.boundaryNotice}
          </div>
        )}

        {(selectedOutcomes.length > 0 || customOutcomeNote) && (
          <div className="pt-2 space-y-1.5">
            <p className="text-xs font-medium text-white">What You Want to Accomplish</p>
            <ul className="space-y-1 text-xs text-[#AEB5C0]">
              {selectedOutcomes.map((o) => (
                <li key={o} className="flex items-start gap-2">
                  <span className="text-[#3F63E8]" aria-hidden="true">•</span>
                  <span>{o}</span>
                </li>
              ))}
              {customOutcomeNote && (
                <li className="flex items-start gap-2">
                  <span className="text-[#3F63E8]" aria-hidden="true">•</span>
                  <span>{customOutcomeNote}</span>
                </li>
              )}
            </ul>
          </div>
        )}
      </section>

      {/* B. Devices in This Plan */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-white">Devices in This Plan</h2>
          {onGoToDevices && (
            <button
              type="button"
              onClick={onGoToDevices}
              className="text-xs font-medium text-[#3F63E8] hover:text-white transition-colors"
            >
              Manage My Devices →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {selectedDevices.map((dev) => (
            <div
              key={dev.id}
              className="bg-[#171B22] border border-white/8 rounded-xl overflow-hidden flex flex-col"
            >
              <DeviceCategoryVisual
                category={dev.category}
                family={dev.family}
                className="h-32 w-full border-b border-white/6"
              />
              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#AEB5C0]">
                  <span>{dev.category}</span>
                  <span>{dev.ownership === 'OWNED' ? 'Owned' : 'Planning to Buy'}</span>
                </div>
                <p className="font-display text-base font-semibold text-white truncate">
                  {dev.customName}
                </p>
                <p
                  className={`text-xs ${
                    isUnspecifiedModel(dev) ? 'text-amber-400 font-medium' : 'text-[#AEB5C0]'
                  }`}
                >
                  {dev.family} · {dev.modelName}
                </p>
                {dev.softwareVersion && (
                  <p className="text-xs font-mono-tabular text-[#AEB5C0]/80">
                    {dev.softwareVersion}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* C. Recommended for Your Setup (Excludes Unsupported) */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">
            Best Matches for Your {journey.title} Plan
          </h2>
          <p className="text-xs text-[#AEB5C0] mt-1">
            Features matched to your devices and routine—unsupported combinations are left out so you only see realistic options.
          </p>
        </div>

        {personalRecs.supported.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {personalRecs.supported.map((rec) => (
              <div
                key={rec.evaluation.capability.id}
                className={`bg-[#171B22] border rounded-xl p-5 space-y-2 ${
                  rec.evaluation.verificationTier === 'CONDITIONAL'
                    ? 'border-sky-500/25'
                    : 'border-emerald-500/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-white">
                    {rec.evaluation.capability.name}
                  </h3>
                  <CompatibilityStatusLabel
                    status={rec.evaluation.status}
                    verificationTier={rec.evaluation.verificationTier}
                  />
                </div>
                <p className="text-xs text-[#AEB5C0] leading-relaxed">
                  <strong className="text-white font-medium">Why this fits: </strong>
                  {rec.relevanceReason}
                </p>
                <p className="text-xs text-[#AEB5C0]/85">
                  <strong className="text-white/90 font-medium">What you’ll need: </strong>
                  {rec.evaluation.capability.requiredSoftware}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#171B22] border border-amber-500/25 rounded-xl p-5 space-y-1.5">
            <p className="text-sm font-semibold text-amber-300">
              No confirmed matches yet
            </p>
            <p className="text-xs text-[#AEB5C0] leading-relaxed">
              {personalRecs.unverified.length > 0
                ? 'Some features are still unverified because a device model isn’t specified yet or another device is needed. Check the full compatibility breakdown below.'
                : 'None of the evaluated features for this goal are confirmed for your currently selected devices.'}
            </p>
          </div>
        )}
      </section>

      {/* D. Full Compatibility Results */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              Compatibility Check
            </h2>
            <p className="text-xs text-[#AEB5C0] mt-1">
              Honest compatibility status across every {journey.title} feature on your selected gear.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-mono-tabular">
            <span className="text-emerald-400">{verifiedCount} Verified</span>
            {conditionalCount > 0 && (
              <span className="text-sky-400">{conditionalCount} Conditional</span>
            )}
            <span className="text-amber-400">{unverifiedCount} Unverified</span>
            <span className="text-rose-400">{unsupportedCount} Unsupported</span>
          </div>
        </div>

        <p className="text-xs text-[#AEB5C0]/85">
          Verified = confirmed on your models · Conditional = works when software & account settings match · Unverified = model or partner device needed · Unsupported = not supported on selected model.
        </p>

        <div className="space-y-3">
          {evaluations.map((ev) => (
            <CompatibilityResultCard key={ev.capability.id} evaluation={ev} />
          ))}
        </div>
      </section>

      {/* E. Everyday Workflows */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-white">Everyday Workflows</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {workflows.map((wf) => (
            <div
              key={wf.id}
              className="bg-[#171B22] border border-white/8 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-white">{wf.title}</h3>
                <Layers className="w-4 h-4 text-[#3F63E8] shrink-0" />
              </div>
              <p className="text-sm text-[#AEB5C0] leading-relaxed">{wf.summary}</p>
              <div className="pt-2 border-t border-white/8 text-xs text-[#AEB5C0]">
                <span className="text-white font-medium">Devices involved: </span>
                {wf.devicesUsed.join(', ')}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* F. Setup Instructions (Interactive Checklist) */}
      {activeGuidanceEval && (
        <section className="bg-[#F5F7FA] text-[#080A0D] rounded-2xl p-6 md:p-8 space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-[#1428A0] uppercase">
              Getting Started
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#080A0D]">
              Step-by-Step Setup Checklist
            </h2>
            <p className="text-sm text-[#606975]">
              Pick a feature below to see what you need and tick off steps as you set things up.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {evaluations.map((ev) => {
              const active = activeGuidanceEval.capability.id === ev.capability.id;
              return (
                <button
                  key={ev.capability.id}
                  type="button"
                  onClick={() => setSelectedCapabilityTab(ev.capability.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#1428A0] text-white'
                      : 'bg-white text-[#606975] border border-slate-200 hover:text-[#080A0D]'
                  }`}
                >
                  {ev.capability.name}
                </button>
              );
            })}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h3 className="font-display text-base font-semibold text-[#080A0D]">
                {activeGuidanceEval.capability.name}
              </h3>
              <span className="text-xs text-[#606975] font-mono-tabular">
                {activeGuidanceEval.capability.requiredSoftware}
              </span>
            </div>

            <ol className="space-y-3">
              {activeGuidanceEval.capability.setupGuidance.map((step, index) => {
                const stepKey = `${activeGuidanceEval.capability.id}:${index}`;
                const done = !!completedSetupSteps[stepKey];
                return (
                  <li key={stepKey}>
                    <button
                      type="button"
                      onClick={() => onToggleSetupStep(stepKey)}
                      className="w-full text-left flex items-start gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                          done
                            ? 'bg-[#1428A0] border-[#1428A0] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {done && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span
                        className={`text-sm leading-relaxed ${
                          done ? 'line-through text-[#606975]' : 'text-[#080A0D]'
                        }`}
                      >
                        <strong className="font-semibold mr-1.5 font-mono-tabular">
                          {index + 1}.
                        </strong>
                        {step}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {activeGuidanceEval.capability.limitations.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-1">
                <p className="text-xs font-semibold text-[#080A0D]">Good to know before you start</p>
                {activeGuidanceEval.capability.limitations.map((lim, i) => (
                  <p key={i} className="text-xs text-[#606975] leading-relaxed">
                    • {lim}
                  </p>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* G. Helpful Next Steps & Missing Details */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-white">
          Helpful Next Steps & Missing Details
        </h2>
        {missingGaps.length === 0 ? (
          <div className="bg-[#171B22] border border-emerald-500/20 rounded-xl p-5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-white">Everything looks ready for this setup</p>
              <p className="text-xs text-[#AEB5C0] mt-1">
                Your selected devices cover your goals for this plan with specific models chosen.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {missingGaps.map((gap) => (
              <div
                key={gap.id}
                className="bg-[#171B22] border border-white/10 rounded-xl p-5 flex items-start gap-3.5"
              >
                <AlertTriangle
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    gap.kind === 'missing-info' ? 'text-amber-400' : 'text-[#3F63E8]'
                  }`}
                />
                <div className="space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-white">{gap.title}</p>
                    <span className="text-xs text-[#AEB5C0]">
                      · {gap.kind === 'missing-info' ? 'Details needed' : 'Optional addition'}
                    </span>
                  </div>
                  <p className="text-xs text-[#AEB5C0] leading-relaxed">{gap.detail}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

