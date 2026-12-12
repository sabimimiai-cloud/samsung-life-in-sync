import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Columns2,
  Edit2,
  Info,
  Laptop,
  Layers,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CompatibilityStatusLabel } from '../components/CompatibilityBadge';
import { DeviceCategoryVisual } from '../components/DeviceArtwork';
import { DeviceFormModal } from '../components/DeviceFormModal';
import { DeviceOnboardingModal } from '../components/DeviceOnboardingModal';
import { useEcosystem } from '../context/EcosystemContext';
import { CAPABILITIES_DATASET, DEVICE_CATALOG, MODEL_UNSPECIFIED } from '../data/ecosystemData';
import { CompatibilityStatus, DeviceCategory, OwnershipStatus, UserDevice } from '../types';
import {
  discoverDeviceCombinations,
  getPersonalRecommendations,
  isUnspecifiedModel,
  lookupModelSpec,
} from '../utils/compatibilityEngine';

const CATEGORY_TABS: ('All' | DeviceCategory)[] = [
  'All',
  'Smartphones',
  'Tablets',
  'Computers',
  'Wearables',
  'Home & Entertainment',
];

const OWNERSHIP_FILTERS: { id: 'All' | OwnershipStatus; label: string }[] = [
  { id: 'All', label: 'All Ownership' },
  { id: 'OWNED', label: 'Owned' },
  { id: 'PLANNING_TO_BUY', label: 'Planning to Buy' },
];

export function MyDevicesView() {
  const {
    devices,
    addDevice,
    updateDevice,
    removeDevice,
    loadSampleEcosystem,
    setSelectedFeatureId,
    setRoute,
  } = useEcosystem();

  const [mode, setMode] = useState<'manage' | 'compare'>('manage');
  const [categoryFilter, setCategoryFilter] = useState<'All' | DeviceCategory>('All');
  const [ownershipFilter, setOwnershipFilter] = useState<'All' | OwnershipStatus>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<UserDevice | null>(null);
  const [detailDevice, setDetailDevice] = useState<UserDevice | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredDevices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return devices.filter((d) => {
      if (categoryFilter !== 'All' && d.category !== categoryFilter) return false;
      if (ownershipFilter !== 'All' && d.ownership !== ownershipFilter) return false;
      if (!q) return true;
      return (
        d.customName.toLowerCase().includes(q) ||
        d.family.toLowerCase().includes(q) ||
        d.modelName.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      );
    });
  }, [devices, categoryFilter, ownershipFilter, searchTerm]);

  const matchingCatalogFamilies = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return DEVICE_CATALOG.filter((f) => {
      if (categoryFilter !== 'All' && f.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        f.family.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q) ||
        f.models.some((m) => m.name.toLowerCase().includes(q))
      );
    });
  }, [categoryFilter, searchTerm]);

  const recommendations = useMemo(() => getPersonalRecommendations(devices), [devices]);
  const deviceCombinations = useMemo(() => discoverDeviceCombinations(devices), [devices]);
  const hasSampleDevices = devices.some((d) => d.isIllustrativeSample);

  const handleSaveDevice = (
    data: Omit<UserDevice, 'id' | 'addedAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      updateDevice(existingId, data);
    } else {
      addDevice(data);
    }
  };

  const toggleCompareId = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const comparedDevices = useMemo(() => {
    const selected = devices.filter((d) => compareIds.includes(d.id));
    if (selected.length > 0) return selected;
    return devices.slice(0, Math.min(3, devices.length));
  }, [devices, compareIds]);

  const getSingleDeviceFeatureStatus = (
    device: UserDevice,
    capabilityId: string
  ): CompatibilityStatus => {
    const cap = CAPABILITIES_DATASET.find((c) => c.id === capabilityId);
    if (!cap || !cap.relevantCategories.includes(device.category)) {
      return 'UNSUPPORTED';
    }
    if (isUnspecifiedModel(device)) {
      return 'UNVERIFIED';
    }
    const spec = lookupModelSpec(device.family, device.modelName);
    if (!spec || spec.tier === 'unspecified') return 'UNVERIFIED';

    const flagMap: Record<string, boolean | undefined> = {
      'quick-share': spec.supportsQuickShare,
      'multi-control': spec.supportsMultiControl,
      'second-screen': spec.supportsSecondScreen,
      'storage-share': spec.supportsStorageShare,
      'camera-share': spec.supportsCameraShare,
      'buds-auto-switch': spec.supportsAutoSwitch,
      'smart-view': spec.supportsSmartView,
      'smartthings-routines': spec.supportsSmartThings,
      'samsung-health': spec.supportsSamsungHealth,
      'smartthings-find': spec.supportsFindNetwork,
    };

    const flag = flagMap[capabilityId];
    if (flag === true) return 'SUPPORTED';
    if (flag === false) return 'UNSUPPORTED';
    return 'UNVERIFIED';
  };

  const resetFilters = () => {
    setCategoryFilter('All');
    setOwnershipFilter('All');
    setSearchTerm('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            My Devices
          </h1>
          <p className="text-sm text-[#AEB5C0] mt-1">
            Tell us what you use—or plan to buy—to see which everyday features work together.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center p-1 bg-[#171B22] border border-white/10 rounded-lg">
            <button
              type="button"
              onClick={() => setMode('manage')}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'manage'
                  ? 'bg-[#3F63E8] text-white'
                  : 'text-[#AEB5C0] hover:text-white'
              }`}
            >
              My List ({devices.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('compare')}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                mode === 'compare'
                  ? 'bg-[#3F63E8] text-white'
                  : 'text-[#AEB5C0] hover:text-white'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Compare</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="min-h-[44px] px-4 py-2 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Guided Onboarding</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingDevice(null);
              setModalOpen(true);
            }}
            className="min-h-[44px] px-4 py-2 bg-[#171B22] hover:bg-[#202630] border border-white/10 text-white text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-[#3F63E8]" />
            <span>Add Device</span>
          </button>
        </div>
      </div>

      {hasSampleDevices && (
        <div className="bg-[#171B22] border border-[#3F63E8]/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5 text-[#AEB5C0]">
            <Info className="w-4 h-4 text-[#3F63E8] shrink-0 mt-0.5" />
            <span>
              <strong className="text-white">Example Setup Active: </strong>
              These 5 sample devices let you try the planner right away. Replace or edit them with your own gear anytime.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="text-xs font-semibold text-[#3F63E8] hover:text-white whitespace-nowrap"
          >
            Add My Real Devices →
          </button>
        </div>
      )}

      {mode === 'manage' ? (
        <>
          {/* Filter & Search Bar */}
          <div className="space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {CATEGORY_TABS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      categoryFilter === cat
                        ? 'bg-white text-[#080A0D]'
                        : 'bg-[#171B22] text-[#AEB5C0] border border-white/8 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="w-4 h-4 text-[#AEB5C0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search your devices or families..."
                  aria-label="Filter devices"
                  className="w-full min-h-[42px] pl-9 pr-3 bg-[#171B22] border border-white/10 rounded-lg text-xs text-white placeholder-[#AEB5C0]/60 focus:outline-none focus:border-[#3F63E8]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {OWNERSHIP_FILTERS.map((own) => (
                  <button
                    key={own.id}
                    type="button"
                    onClick={() => setOwnershipFilter(own.id)}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      ownershipFilter === own.id
                        ? 'bg-[#3F63E8] text-white'
                        : 'bg-[#171B22] text-[#AEB5C0] border border-white/8 hover:text-white'
                    }`}
                  >
                    {own.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[#AEB5C0]">
                Saved only in this browser · entered by you (no automatic device scan)
              </span>
            </div>
          </div>

          {/* First-time Onboarding Empty State */}
          {devices.length === 0 ? (
            <div className="bg-[#171B22] border border-white/10 rounded-2xl p-6 sm:p-10 space-y-6">
              <div className="max-w-xl mx-auto text-center space-y-2.5">
                <div className="w-12 h-12 rounded-xl bg-[#202630] border border-white/10 mx-auto flex items-center justify-center text-[#3F63E8]">
                  <Laptop className="w-5 h-5" />
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
                  Let’s start with what you own
                </h2>
                <p className="text-sm text-[#AEB5C0] leading-relaxed">
                  Use Guided Onboarding to map out your setup step by step. Everything is entered by you and stored locally in this browser.
                </p>
              </div>

              <div className="max-w-lg mx-auto bg-[#0E1117] border border-white/8 rounded-xl p-4 sm:p-5 space-y-2.5 text-xs text-[#AEB5C0]">
                <p className="font-semibold text-white">In Guided Onboarding you can:</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#3F63E8] shrink-0 mt-0.5" />
                    <span>Add your devices manually with exact models—or leave models unspecified</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#3F63E8] shrink-0 mt-0.5" />
                    <span>Move through phones, tablets, laptops, wearables, and TVs by category</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#3F63E8] shrink-0 mt-0.5" />
                    <span>Mark each item as Owned or Planning to Buy</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#3F63E8] shrink-0 mt-0.5" />
                    <span>Skip categories you do not use and step back without losing progress</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#3F63E8] shrink-0 mt-0.5" />
                    <span>Load a 5-device example setup to explore right away</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setOnboardingOpen(true)}
                  className="min-h-[46px] px-6 py-3 bg-[#3F63E8] hover:bg-[#3456D4] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 transition-colors"
                >
                  <Layers className="w-4 h-4" />
                  <span>Start Guided Onboarding</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingDevice(null);
                    setModalOpen(true);
                  }}
                  className="min-h-[44px] px-4 py-2.5 bg-[#202630] hover:bg-[#2A313E] border border-white/10 text-xs font-medium text-white rounded-xl inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add One Device</span>
                </button>
                <button
                  type="button"
                  onClick={loadSampleEcosystem}
                  className="min-h-[44px] px-4 py-2.5 bg-[#202630] hover:bg-[#2A313E] border border-white/10 text-xs font-medium text-[#AEB5C0] hover:text-white rounded-xl"
                >
                  Try Example Setup
                </button>
              </div>
            </div>
          ) : filteredDevices.length === 0 ? (
            <div className="bg-[#171B22] border border-white/8 rounded-xl p-8 text-center space-y-3">
              <p className="text-sm font-medium text-white">No devices match those filters</p>
              <p className="text-xs text-[#AEB5C0]">
                Clear your search or category filter to see all saved devices again.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[40px] px-4 py-2 bg-[#202630] hover:bg-[#2A3240] border border-white/10 rounded-lg text-xs font-medium text-white inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDevices.map((device) => {
                const unspecified = isUnspecifiedModel(device);
                return (
                  <div
                    key={device.id}
                    className="bg-[#171B22] border border-white/8 rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <DeviceCategoryVisual
                        category={device.category}
                        family={device.family}
                        className="h-36 w-full border-b border-white/6"
                      />
                      <div className="p-5 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#AEB5C0]">
                          <span className="truncate">
                            {device.isIllustrativeSample ? `Illustrative · ${device.category}` : device.category}
                          </span>
                          <span
                            className={`shrink-0 ${
                              device.ownership === 'OWNED' ? 'text-emerald-400' : 'text-[#3F63E8]'
                            }`}
                          >
                            {device.ownership === 'OWNED' ? 'Owned' : 'Planning to Buy'}
                          </span>
                        </div>

                        <h3 className="font-display text-lg font-semibold text-white truncate">
                          {device.customName}
                        </h3>

                        <p className="text-xs text-[#AEB5C0]">
                          {device.family}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className={unspecified ? 'text-amber-400 font-medium' : 'text-white'}>
                            {device.modelName}
                          </span>
                        </p>

                        {(device.modelNumber || device.softwareVersion) && (
                          <p className="text-xs font-mono-tabular text-[#AEB5C0]/85 truncate">
                            {[device.modelNumber, device.softwareVersion].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-5 pb-4 pt-3 border-t border-white/6 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailDevice(device)}
                        className="text-xs font-medium text-[#3F63E8] hover:text-white min-h-[38px]"
                      >
                        Capabilities & Details
                      </button>

                      {confirmDeleteId === device.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              removeDevice(device.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[36px] px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg"
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[36px] px-2.5 py-1 bg-[#202630] text-[#AEB5C0] hover:text-white text-xs rounded-lg"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDevice(device);
                              setModalOpen(true);
                            }}
                            aria-label={`Edit ${device.customName}`}
                            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-[#AEB5C0] hover:text-white hover:bg-white/5"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(device.id)}
                            aria-label={`Remove ${device.customName}`}
                            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-[#AEB5C0] hover:text-rose-400 hover:bg-white/5"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Live Recommended Features & Useful Device Combinations */}
          {devices.length > 0 && (
            <section className="pt-4 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    What Your Devices Can Do Together
                  </h2>
                  <p className="text-xs text-[#AEB5C0] mt-0.5">
                    Updates right away as you add, edit, or remove gear—incompatible features stay filtered out
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRoute('explore')}
                  className="text-xs font-medium text-[#3F63E8] hover:text-white transition-colors"
                >
                  Explore All Features →
                </button>
              </div>

              {deviceCombinations.length === 0 && recommendations.unverified.length === 0 ? (
                <div className="bg-[#171B22] border border-white/8 rounded-xl p-5 text-xs text-[#AEB5C0] leading-relaxed">
                  Add a second device—like a Galaxy tablet, Galaxy Book, Watch, or Buds—to see what they can do together.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {deviceCombinations.map((combo) => (
                    <button
                      key={combo.id}
                      type="button"
                      onClick={() => {
                        setSelectedFeatureId(combo.capabilityId);
                        setRoute('explore');
                      }}
                      className={`text-left bg-[#171B22] hover:bg-[#1C212A] border rounded-xl p-4 space-y-2 transition-colors ${
                        combo.verificationTier === 'VERIFIED'
                          ? 'border-emerald-500/25'
                          : combo.verificationTier === 'CONDITIONAL'
                            ? 'border-sky-500/25'
                            : 'border-amber-500/25'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white min-w-0">
                          {combo.verificationTier === 'VERIFIED' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : combo.verificationTier === 'CONDITIONAL' ? (
                            <Info className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          )}
                          <span className="truncate">{combo.title}</span>
                        </span>
                        <CompatibilityStatusLabel
                          status={combo.status}
                          verificationTier={combo.verificationTier}
                        />
                      </div>
                      <p className="text-xs text-[#AEB5C0] leading-relaxed">
                        {combo.outcomeSummary}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3F63E8]">
                        <span>See how to set it up</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </button>
                  ))}

                  {recommendations.supported.length === 0 &&
                    recommendations.unverified.slice(0, 2).map((rec) => (
                      <button
                        key={rec.evaluation.capability.id}
                        type="button"
                        onClick={() => {
                          setSelectedFeatureId(rec.evaluation.capability.id);
                          setRoute('explore');
                        }}
                        className="text-left bg-[#171B22] hover:bg-[#1C212A] border border-amber-500/25 rounded-xl p-4 space-y-2 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>{rec.evaluation.capability.name}</span>
                          </span>
                          <CompatibilityStatusLabel status="UNVERIFIED" verificationTier="UNVERIFIED" />
                        </div>
                        <p className="text-xs text-[#AEB5C0] leading-relaxed">
                          {rec.relevanceReason}
                        </p>
                      </button>
                    ))}
                </div>
              )}
            </section>
          )}

          {/* Available Product Families Directory */}
          <section className="pt-4 space-y-3">
            <h2 className="font-display text-lg font-semibold text-white">
              Supported Product Families
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {matchingCatalogFamilies.map((fam) => (
                <div
                  key={fam.family}
                  className="bg-[#171B22] border border-white/8 rounded-xl p-4 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#AEB5C0]">
                      <span>{fam.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {fam.models.filter((m) => m.name !== MODEL_UNSPECIFIED).length} model(s) listed
                      </span>
                    </div>
                    <p className="font-display text-sm font-semibold text-white">{fam.family}</p>
                    <p className="text-xs text-[#AEB5C0] leading-relaxed">{fam.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : (
        /* Device Comparison Mode */
        <section className="space-y-5">
          {devices.length < 2 ? (
            <div className="bg-[#171B22] border border-white/8 rounded-xl p-8 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-white">
                Add at least 2 devices to compare them side by side
              </p>
              <p className="text-sm text-[#AEB5C0] max-w-md mx-auto">
                Compare exactly which cross-device features each model supports—no guesswork or made-up specs.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setOnboardingOpen(true)}
                  className="min-h-[42px] px-4 py-2 bg-[#3F63E8] text-white text-xs font-semibold rounded-lg"
                >
                  Start Guided Onboarding
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingDevice(null);
                    setModalOpen(true);
                  }}
                  className="min-h-[42px] px-4 py-2 bg-[#202630] border border-white/10 text-white text-xs font-medium rounded-lg"
                >
                  Add One Device
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-[#171B22] border border-white/8 rounded-xl p-4 space-y-2.5">
                <p className="text-xs font-medium text-white">
                  Pick 2 to 4 devices to compare side by side:
                </p>
                <div className="flex flex-wrap gap-2">
                  {devices.map((d) => {
                    const active = comparedDevices.some((cd) => cd.id === d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleCompareId(d.id)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#3F63E8] text-white'
                            : 'bg-[#202630] text-[#AEB5C0] hover:text-white border border-white/8'
                        }`}
                      >
                        {d.customName} ({d.modelName === MODEL_UNSPECIFIED ? d.family : d.modelName})
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-xs text-[#AEB5C0] md:hidden">
                Swipe horizontally across the table below to compare all device columns.
              </p>

              <div className="bg-[#171B22] border border-white/8 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="p-4 text-xs font-semibold text-[#AEB5C0] w-52">
                        Capability / Attribute
                      </th>
                      {comparedDevices.map((dev) => (
                        <th key={dev.id} className="p-4 text-xs font-semibold text-white">
                          <div className="space-y-0.5">
                            <p className="font-display text-sm text-white">{dev.customName}</p>
                            <p className="font-normal text-[#AEB5C0]">
                              {dev.category} · {dev.family}
                            </p>
                            <p
                              className={`font-normal ${
                                isUnspecifiedModel(dev) ? 'text-amber-400' : 'text-[#3F63E8]'
                              }`}
                            >
                              {dev.modelName}
                            </p>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8 text-xs">
                    <tr>
                      <td className="p-4 font-medium text-[#AEB5C0]">Software / Model Info</td>
                      {comparedDevices.map((dev) => (
                        <td key={dev.id} className="p-4 text-[#AEB5C0] font-mono-tabular">
                          {isUnspecifiedModel(dev)
                            ? 'Missing exact model'
                            : dev.softwareVersion || 'Software version not entered'}
                        </td>
                      ))}
                    </tr>
                    {CAPABILITIES_DATASET.map((cap) => (
                      <tr key={cap.id} className="hover:bg-white/[0.02]">
                        <td className="p-4">
                          <p className="font-medium text-white">{cap.name}</p>
                          <p className="text-xs text-[#AEB5C0] mt-0.5">
                            Requires {cap.relevantCategories.join(' / ')}
                          </p>
                        </td>
                        {comparedDevices.map((dev) => {
                          const st = getSingleDeviceFeatureStatus(dev, cap.id);
                          return (
                            <td key={dev.id} className="p-4">
                              <CompatibilityStatusLabel status={st} />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}

      {/* Device Details Drawer/Modal */}
      {detailDevice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[#171B22] border border-white/10 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0">
              <div>
                <p className="text-xs text-[#AEB5C0]">{detailDevice.category}</p>
                <h2 className="font-display text-lg font-semibold text-white">
                  {detailDevice.customName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailDevice(null)}
                aria-label="Close device details"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#AEB5C0] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 text-xs bg-[#202630] p-4 rounded-xl">
                <div>
                  <span className="text-[#AEB5C0] block">Product Family</span>
                  <span className="text-white font-medium">{detailDevice.family}</span>
                </div>
                <div>
                  <span className="text-[#AEB5C0] block">Model Name</span>
                  <span
                    className={
                      isUnspecifiedModel(detailDevice)
                        ? 'text-amber-400 font-medium'
                        : 'text-white font-medium'
                    }
                  >
                    {detailDevice.modelName}
                  </span>
                </div>
                <div>
                  <span className="text-[#AEB5C0] block">Ownership</span>
                  <span className="text-white font-medium">
                    {detailDevice.ownership === 'OWNED' ? 'Owned' : 'Planning to Buy'}
                  </span>
                </div>
                <div>
                  <span className="text-[#AEB5C0] block">Software / Model No.</span>
                  <span className="text-white font-mono-tabular">
                    {detailDevice.softwareVersion || detailDevice.modelNumber || 'Not specified'}
                  </span>
                </div>
              </div>

              {isUnspecifiedModel(detailDevice) && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-xs text-amber-300">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    No exact model has been picked yet. Edit this device and choose a specific model to confirm full compatibility.
                  </span>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-semibold text-white">Feature Support on This Device</p>
                <div className="divide-y divide-white/8 border border-white/8 rounded-xl">
                  {CAPABILITIES_DATASET.filter((c) =>
                    c.relevantCategories.includes(detailDevice.category)
                  ).map((cap) => (
                    <div
                      key={cap.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="text-white font-medium">{cap.name}</span>
                      <CompatibilityStatusLabel
                        status={getSingleDeviceFeatureStatus(detailDevice, cap.id)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <DeviceFormModal
        open={modalOpen}
        initialDevice={editingDevice}
        onClose={() => {
          setModalOpen(false);
          setEditingDevice(null);
        }}
        onSave={handleSaveDevice}
      />

      <DeviceOnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
      />
    </div>
  );
}
