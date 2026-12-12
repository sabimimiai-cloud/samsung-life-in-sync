import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { DEVICE_CATALOG, MODEL_UNSPECIFIED } from '../data/ecosystemData';
import { DeviceCategory, OwnershipStatus, UserDevice } from '../types';

const CATEGORIES: DeviceCategory[] = [
  'Smartphones',
  'Tablets',
  'Computers',
  'Wearables',
  'Home & Entertainment',
];

interface DeviceFormModalProps {
  open: boolean;
  initialDevice?: UserDevice | null;
  onClose: () => void;
  onSave: (deviceData: Omit<UserDevice, 'id' | 'addedAt'>, existingId?: string) => void;
}

export function DeviceFormModal({
  open,
  initialDevice,
  onClose,
  onSave,
}: DeviceFormModalProps) {
  const [category, setCategory] = useState<DeviceCategory>('Smartphones');
  const [family, setFamily] = useState<string>('Galaxy S series');
  const [modelName, setModelName] = useState<string>('Galaxy S24 Ultra');
  const [modelNumber, setModelNumber] = useState<string>('');
  const [softwareVersion, setSoftwareVersion] = useState<string>('');
  const [ownership, setOwnership] = useState<OwnershipStatus>('OWNED');
  const [customName, setCustomName] = useState<string>('');
  const [error, setError] = useState<string>('');

  const availableFamilies = useMemo(
    () => DEVICE_CATALOG.filter((f) => f.category === category),
    [category]
  );

  const selectedFamilyCatalog = useMemo(
    () => availableFamilies.find((f) => f.family === family) ?? availableFamilies[0],
    [availableFamilies, family]
  );

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialDevice) {
      setCategory(initialDevice.category);
      setFamily(initialDevice.family);
      setModelName(initialDevice.modelName || MODEL_UNSPECIFIED);
      setModelNumber(initialDevice.modelNumber || '');
      setSoftwareVersion(initialDevice.softwareVersion || '');
      setOwnership(initialDevice.ownership);
      setCustomName(initialDevice.customName);
    } else {
      setCategory('Smartphones');
      setFamily('Galaxy S series');
      setModelName('Galaxy S24 Ultra');
      setModelNumber('');
      setSoftwareVersion('');
      setOwnership('OWNED');
      setCustomName('');
    }
  }, [open, initialDevice]);

  if (!open) return null;

  const handleCategoryChange = (nextCategory: DeviceCategory) => {
    setCategory(nextCategory);
    const fams = DEVICE_CATALOG.filter((f) => f.category === nextCategory);
    const firstFam = fams[0];
    if (firstFam) {
      setFamily(firstFam.family);
      setModelName(firstFam.models[0]?.name || MODEL_UNSPECIFIED);
    }
  };

  const handleFamilyChange = (nextFamily: string) => {
    setFamily(nextFamily);
    const found = DEVICE_CATALOG.find((f) => f.family === nextFamily);
    setModelName(found?.models[0]?.name || MODEL_UNSPECIFIED);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedModel = modelName || MODEL_UNSPECIFIED;
    const resolvedName =
      customName.trim() ||
      (resolvedModel === MODEL_UNSPECIFIED ? `${family} (Unspecified)` : resolvedModel);

    if (!resolvedName) {
      setError('Give this device a name so you can recognise it easily.');
      return;
    }

    onSave(
      {
        category,
        family,
        modelName: resolvedModel,
        modelNumber: modelNumber.trim() || undefined,
        softwareVersion: softwareVersion.trim() || undefined,
        ownership,
        customName: resolvedName,
      },
      initialDevice?.id
    );
    onClose();
  };

  const currentModelSpec = selectedFamilyCatalog?.models.find((m) => m.name === modelName);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/70 backdrop-blur-sm p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="device-modal-title"
    >
      <div className="w-full max-w-xl bg-[#171B22] border border-white/10 rounded-t-2xl md:rounded-2xl shadow-2xl max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 id="device-modal-title" className="font-display text-lg font-semibold text-white">
            {initialDevice ? 'Edit Device' : 'Add a Device'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#AEB5C0] hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
              {error}
            </div>
          )}

          {/* Ownership Toggle */}
          <div>
            <label className="block text-xs font-medium text-[#AEB5C0] mb-2">
              Ownership Status
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#080A0D] rounded-lg border border-white/10">
              <button
                type="button"
                onClick={() => setOwnership('OWNED')}
                className={`min-h-[40px] px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  ownership === 'OWNED'
                    ? 'bg-[#3F63E8] text-white'
                    : 'text-[#AEB5C0] hover:text-white'
                }`}
              >
                Owned
              </button>
              <button
                type="button"
                onClick={() => setOwnership('PLANNING_TO_BUY')}
                className={`min-h-[40px] px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  ownership === 'PLANNING_TO_BUY'
                    ? 'bg-[#3F63E8] text-white'
                    : 'text-[#AEB5C0] hover:text-white'
                }`}
              >
                Planning to Buy
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dev-category" className="block text-xs font-medium text-[#AEB5C0] mb-1.5">
                Device Category
              </label>
              <select
                id="dev-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as DeviceCategory)}
                className="w-full min-h-[44px] bg-[#202630] border border-white/10 rounded-lg px-3 text-sm text-white focus:outline-none focus:border-[#3F63E8]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dev-family" className="block text-xs font-medium text-[#AEB5C0] mb-1.5">
                Product Family
              </label>
              <select
                id="dev-family"
                value={family}
                onChange={(e) => handleFamilyChange(e.target.value)}
                className="w-full min-h-[44px] bg-[#202630] border border-white/10 rounded-lg px-3 text-sm text-white focus:outline-none focus:border-[#3F63E8]"
              >
                {availableFamilies.map((f) => (
                  <option key={f.family} value={f.family}>
                    {f.family}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="dev-model" className="block text-xs font-medium text-[#AEB5C0] mb-1.5">
              Model Name
            </label>
            <select
              id="dev-model"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full min-h-[44px] bg-[#202630] border border-white/10 rounded-lg px-3 text-sm text-white focus:outline-none focus:border-[#3F63E8]"
            >
              {selectedFamilyCatalog?.models.map((m) => (
                <option key={m.name} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
            {modelName === MODEL_UNSPECIFIED ? (
              <p className="mt-1.5 text-xs text-amber-400">
                Without an exact model, model-specific features stay marked Unverified rather than guessing.
              </p>
            ) : currentModelSpec?.defaultSoftwareHint ? (
              <p className="mt-1.5 text-xs text-[#AEB5C0]">
                Typical software baseline: {currentModelSpec.defaultSoftwareHint}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="dev-custom-name" className="block text-xs font-medium text-[#AEB5C0] mb-1.5">
              Device Nickname
            </label>
            <input
              id="dev-custom-name"
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder={
                modelName === MODEL_UNSPECIFIED
                  ? `e.g. My ${family}`
                  : `e.g. Work ${modelName}`
              }
              className="w-full min-h-[44px] bg-[#202630] border border-white/10 rounded-lg px-3 text-sm text-white placeholder-[#AEB5C0]/50 focus:outline-none focus:border-[#3F63E8]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dev-model-number" className="block text-xs font-medium text-[#AEB5C0] mb-1.5">
                Model Number <span className="text-[#AEB5C0]/60">(optional)</span>
              </label>
              <input
                id="dev-model-number"
                type="text"
                value={modelNumber}
                onChange={(e) => setModelNumber(e.target.value)}
                placeholder="e.g. SM-S928B"
                className="w-full min-h-[44px] bg-[#202630] border border-white/10 rounded-lg px-3 text-sm text-white font-mono-tabular placeholder-[#AEB5C0]/50 focus:outline-none focus:border-[#3F63E8]"
              />
            </div>

            <div>
              <label htmlFor="dev-sw" className="block text-xs font-medium text-[#AEB5C0] mb-1.5">
                Software / OS Version <span className="text-[#AEB5C0]/60">(optional)</span>
              </label>
              <input
                id="dev-sw"
                type="text"
                value={softwareVersion}
                onChange={(e) => setSoftwareVersion(e.target.value)}
                placeholder="e.g. One UI 6.1 / Windows 11"
                className="w-full min-h-[44px] bg-[#202630] border border-white/10 rounded-lg px-3 text-sm text-white placeholder-[#AEB5C0]/50 focus:outline-none focus:border-[#3F63E8]"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#AEB5C0] hover:text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 text-sm font-semibold text-white bg-[#3F63E8] hover:bg-[#3456D4] rounded-lg transition-colors whitespace-nowrap"
            >
              {initialDevice ? 'Save Changes' : 'Add This Device'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
