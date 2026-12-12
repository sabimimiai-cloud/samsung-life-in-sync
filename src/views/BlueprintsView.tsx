import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Edit3,
  FileCheck2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { BlueprintResultsView } from '../components/BlueprintResultsView';
import { useEcosystem } from '../context/EcosystemContext';
import { JOURNEYS } from '../data/journeysData';
import { SavedBlueprint } from '../types';
import { evaluateBlueprint } from '../utils/compatibilityEngine';

function slugifyFilename(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return slug || 'life-setup-blueprint';
}

export function BlueprintsView() {
  const {
    blueprints,
    devices,
    activeBlueprintId,
    setActiveBlueprintId,
    duplicateBlueprint,
    renameBlueprint,
    deleteBlueprint,
    updateBlueprint,
    startBuilderForJourney,
    openBlueprintInBuilder,
    setRoute,
  } = useEcosystem();

  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [deviceEditorBlueprintId, setDeviceEditorBlueprintId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Saved in browser';
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const handleExportBlueprint = (bp: SavedBlueprint) => {
    const journey = JOURNEYS.find((j) => j.id === bp.journeyId);
    const bpDevices = devices.filter((d) => bp.deviceIds.includes(d.id));
    const { evaluations } = evaluateBlueprint(
      bp.journeyId,
      bpDevices,
      bp.answers,
      bp.selectedOutcomes
    );
    const payload = {
      exportedAt: new Date().toISOString(),
      disclaimer:
        'SAMSUNG — LIFE, IN SYNC. Independent concept Life Setup Blueprint export. Not affiliated with Samsung.',
      blueprintName: bp.name,
      journey: journey?.title || 'Life Setup',
      createdAt: bp.createdAt,
      updatedAt: bp.updatedAt,
      selectedDevices: bpDevices.map((d) => ({
        customName: d.customName,
        category: d.category,
        family: d.family,
        modelName: d.modelName,
        ownership: d.ownership,
        softwareVersion: d.softwareVersion || undefined,
      })),
      selectedOutcomes: bp.selectedOutcomes,
      customOutcomeNote: bp.customOutcomeNote || undefined,
      answers: bp.answers,
      completedSetupSteps: bp.completedSetupSteps,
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
    a.download = `${slugifyFilename(bp.name)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openedBlueprint = useMemo(
    () => blueprints.find((b) => b.id === activeBlueprintId) || null,
    [blueprints, activeBlueprintId]
  );

  if (openedBlueprint) {
    const bpDevices = devices.filter((d) => openedBlueprint.deviceIds.includes(d.id));
    return (
      <div className="space-y-6">
        <BlueprintResultsView
          blueprintName={openedBlueprint.name}
          onBlueprintNameChange={(newName) => renameBlueprint(openedBlueprint.id, newName)}
          journeyId={openedBlueprint.journeyId}
          selectedDevices={bpDevices}
          answers={openedBlueprint.answers}
          selectedOutcomes={openedBlueprint.selectedOutcomes}
          customOutcomeNote={openedBlueprint.customOutcomeNote}
          completedSetupSteps={openedBlueprint.completedSetupSteps}
          onToggleSetupStep={(stepKey) =>
            updateBlueprint(openedBlueprint.id, {
              completedSetupSteps: {
                ...openedBlueprint.completedSetupSteps,
                [stepKey]: !openedBlueprint.completedSetupSteps[stepKey],
              },
            })
          }
          isSaved
          createdAt={openedBlueprint.createdAt}
          updatedAt={openedBlueprint.updatedAt}
          onBack={() => setActiveBlueprintId(null)}
          onEditSetup={() => openBlueprintInBuilder(openedBlueprint)}
          onGoToDevices={() => setRoute('devices')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            My Saved Blueprints
          </h1>
          <p className="text-sm text-[#AEB5C0] mt-1">
            Open, update devices, duplicate, export, or fine-tune your saved setup plans anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={() => startBuilderForJourney('work-focus')}
          className="min-h-[44px] px-4 py-2 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Life Setup Blueprint</span>
        </button>
      </div>

      {blueprints.length === 0 ? (
        <div className="bg-[#171B22] border border-white/8 rounded-2xl p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#202630] border border-white/10 mx-auto flex items-center justify-center text-[#3F63E8]">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-display text-lg font-semibold text-white">
              No saved blueprints yet
            </h2>
            <p className="text-sm text-[#AEB5C0]">
              When you build and save a Life Setup Blueprint, it stays right here in this browser so you can swap devices, export a copy, or check off setup steps anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={() => startBuilderForJourney('work-focus')}
            className="min-h-[44px] px-5 py-2.5 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Your First Blueprint</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {blueprints.map((bp) => {
            const journey = JOURNEYS.find((j) => j.id === bp.journeyId);
            const bpDevices = devices.filter((d) => bp.deviceIds.includes(d.id));
            const checkedCount = Object.values(bp.completedSetupSteps).filter(Boolean).length;
            const isEditingDevices = deviceEditorBlueprintId === bp.id;

            return (
              <div
                key={bp.id}
                className="bg-[#171B22] border border-white/8 rounded-xl p-5 md:p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#AEB5C0]">
                      <span className="text-[#3F63E8] font-medium">
                        {journey?.title || 'Life Setup'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {bpDevices.length} {bpDevices.length === 1 ? 'device' : 'devices'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {checkedCount} setup {checkedCount === 1 ? 'step' : 'steps'} done
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">Created {formatDate(bp.createdAt)}</span>
                    </div>

                    {renamingId === bp.id ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={renameText}
                          onChange={(e) => setRenameText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              renameBlueprint(bp.id, renameText);
                              setRenamingId(null);
                            } else if (e.key === 'Escape') {
                              setRenamingId(null);
                            }
                          }}
                          aria-label="Blueprint name"
                          className="flex-1 min-w-[200px] max-w-md min-h-[38px] bg-[#202630] border border-[#3F63E8] rounded-lg px-3 text-sm text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            renameBlueprint(bp.id, renameText);
                            setRenamingId(null);
                          }}
                          className="min-h-[38px] px-3 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-xs font-semibold rounded-lg"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingId(null)}
                          className="min-h-[38px] px-3 bg-[#202630] border border-white/10 text-xs text-[#AEB5C0] hover:text-white rounded-lg"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <h2 className="font-display text-xl font-semibold text-white truncate">
                        {bp.name}
                      </h2>
                    )}

                    <p className="text-xs text-[#AEB5C0]">
                      {bpDevices.length > 0
                        ? bpDevices.map((d) => d.customName).join(', ')
                        : 'No devices selected for this plan yet — choose Update Devices to add yours'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveBlueprintId(bp.id)}
                      className="min-h-[40px] px-4 py-2 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                    >
                      Open Plan
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeviceEditorBlueprintId(isEditingDevices ? null : bp.id)
                      }
                      className="min-h-[40px] px-3.5 py-2 bg-[#202630] hover:bg-[#2A3240] border border-white/10 text-xs font-medium text-white rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Update Devices</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openBlueprintInBuilder(bp)}
                      aria-label={`Edit ${bp.name} in builder`}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-[#202630] border border-white/8 text-[#AEB5C0] hover:text-white"
                      title="Edit in Builder"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportBlueprint(bp)}
                      aria-label={`Export ${bp.name} as JSON`}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-[#202630] border border-white/8 text-[#AEB5C0] hover:text-white"
                      title="Export JSON"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingId(bp.id);
                        setRenameText(bp.name);
                      }}
                      className="min-h-[40px] px-3 py-2 rounded-lg bg-[#202630] border border-white/8 text-xs text-[#AEB5C0] hover:text-white"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateBlueprint(bp.id)}
                      aria-label={`Duplicate ${bp.name}`}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-[#202630] border border-white/8 text-[#AEB5C0] hover:text-white"
                      title="Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    {confirmDeleteId === bp.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            deleteBlueprint(bp.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white whitespace-nowrap"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#202630] border border-white/10 text-xs text-[#AEB5C0] hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(bp.id)}
                        aria-label={`Delete ${bp.name}`}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-[#202630] border border-white/8 text-[#AEB5C0] hover:text-rose-400"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Quick Device Selection & Regenerate Recommendations */}
                {isEditingDevices && (
                  <div className="pt-4 border-t border-white/10 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-medium text-white">
                        Choose which of your devices belong in this plan—recommendations update automatically when you open it:
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setDeviceEditorBlueprintId(null);
                          setActiveBlueprintId(bp.id);
                        }}
                        className="text-xs font-semibold text-[#3F63E8] hover:underline"
                      >
                        Save & Open Updated Plan →
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {devices.map((dev) => {
                        const included = bp.deviceIds.includes(dev.id);
                        return (
                          <button
                            key={dev.id}
                            type="button"
                            onClick={() => {
                              const nextIds = included
                                ? bp.deviceIds.filter((id) => id !== dev.id)
                                : [...bp.deviceIds, dev.id];
                              updateBlueprint(bp.id, { deviceIds: nextIds });
                            }}
                            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                              included
                                ? 'bg-[#3F63E8] text-white'
                                : 'bg-[#202630] text-[#AEB5C0] border border-white/8'
                            }`}
                          >
                            {included && <Check className="w-3.5 h-3.5" />}
                            <span>
                              {dev.customName} ({dev.modelName})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

