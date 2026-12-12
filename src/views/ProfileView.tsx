import React, { useRef, useState } from 'react';
import { Check, Download, RotateCcw, ShieldCheck } from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';

const AVATAR_ACCENTS = ['#3F63E8', '#1428A0', '#2E7D6B', '#6A4C93', '#495057'];

export function ProfileView() {
  const {
    profile,
    updateProfile,
    devices,
    blueprints,
    resetAllLocalData,
    revisitCover,
    setRoute,
  } = useEcosystem();

  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const savedTimerRef = useRef<number | null>(null);

  const triggerSavedNotice = () => {
    setSavedNotice(true);
    if (savedTimerRef.current) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleProfilePatch = (patch: Parameters<typeof updateProfile>[0]) => {
    updateProfile(patch);
    triggerSavedNotice();
  };

  const handleExportProfile = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      disclaimer:
        'SAMSUNG — LIFE, IN SYNC. Independent concept local profile export. Not affiliated with Samsung.',
      profile,
      devices,
      blueprints,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'life-in-sync-setup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            Your Profile & Preferences
          </h1>
          <p className="text-sm text-[#AEB5C0] mt-1">
            Personalise your display preferences, reminders, and local browser storage.
          </p>
        </div>

        {savedNotice && (
          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400"
          >
            <Check className="w-4 h-4" /> Changes saved in this browser
          </span>
        )}
      </div>

      {/* Personal Profile Card */}
      <section className="bg-[#171B22] border border-white/8 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center font-display text-xl font-semibold text-white shrink-0"
            style={{ backgroundColor: profile.avatarAccent }}
          >
            {profile.avatarInitials}
          </div>
          <div className="space-y-2 flex-1">
            <label htmlFor="profile-name" className="block text-xs font-medium text-[#AEB5C0]">
              Your Name
            </label>
            <div className="flex items-center gap-3">
              <input
                id="profile-name"
                type="text"
                value={profile.displayName}
                onChange={(e) => handleProfilePatch({ displayName: e.target.value })}
                placeholder="Guest Explorer"
                className="flex-1 max-w-sm min-h-[42px] bg-[#202630] border border-white/10 rounded-lg px-3.5 text-sm text-white placeholder-[#AEB5C0]/50 focus:outline-none focus:border-[#3F63E8]"
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs text-[#AEB5C0] mr-1">Avatar colour:</span>
              {AVATAR_ACCENTS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => handleProfilePatch({ avatarAccent: hex })}
                  aria-label={`Select avatar colour ${hex}`}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    profile.avatarAccent === hex
                      ? 'border-white scale-110'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/8">
          <div>
            <label htmlFor="pref-lang" className="block text-xs font-medium text-[#AEB5C0] mb-1.5">
              Preferred Language
            </label>
            <select
              id="pref-lang"
              value={profile.language}
              onChange={(e) => handleProfilePatch({ language: e.target.value })}
              className="w-full min-h-[42px] bg-[#202630] border border-white/10 rounded-lg px-3 text-sm text-white focus:outline-none focus:border-[#3F63E8]"
            >
              <option value="English (UK)">English (UK)</option>
              <option value="English (US)">English (US)</option>
              <option value="Korean">Korean</option>
              <option value="German">German</option>
              <option value="French">French</option>
            </select>
          </div>

          <div>
            <label htmlFor="pref-region" className="block text-xs font-medium text-[#AEB5C0] mb-1.5">
              Region
            </label>
            <select
              id="pref-region"
              value={profile.region}
              onChange={(e) => handleProfilePatch({ region: e.target.value })}
              className="w-full min-h-[42px] bg-[#202630] border border-white/10 rounded-lg px-3 text-sm text-white focus:outline-none focus:border-[#3F63E8]"
            >
              <option value="Europe / Global">Europe / Global</option>
              <option value="North America">North America</option>
              <option value="Asia-Pacific">Asia-Pacific</option>
              <option value="Latin America">Latin America</option>
            </select>
          </div>

          <div>
            <label htmlFor="pref-units" className="block text-xs font-medium text-[#AEB5C0] mb-1.5">
              Preferred Units
            </label>
            <select
              id="pref-units"
              value={profile.units}
              onChange={(e) =>
                handleProfilePatch({ units: e.target.value as 'Metric' | 'Imperial' })
              }
              className="w-full min-h-[42px] bg-[#202630] border border-white/10 rounded-lg px-3 text-sm text-white focus:outline-none focus:border-[#3F63E8]"
            >
              <option value="Metric">Metric (cm, kg, 24h)</option>
              <option value="Imperial">Imperial (in, lb, 12h)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Notification & Privacy Preferences */}
      <section className="bg-[#171B22] border border-white/8 rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">
          Reminders & Privacy
        </h2>

        <label className="flex items-start justify-between gap-4 py-2 cursor-pointer">
          <div>
            <p className="text-sm font-medium text-white">Helpful setup reminders</p>
            <p className="text-xs text-[#AEB5C0]">
              Show friendly in-app prompts when you add devices or are ready for a new blueprint.
            </p>
          </div>
          <input
            type="checkbox"
            checked={profile.notificationsEnabled}
            onChange={(e) => handleProfilePatch({ notificationsEnabled: e.target.checked })}
            className="mt-1 w-5 h-5 accent-[#3F63E8]"
          />
        </label>

        <label className="flex items-start justify-between gap-4 py-2 border-t border-white/8 cursor-pointer">
          <div>
            <p className="text-sm font-medium text-white">Missing model alerts</p>
            <p className="text-xs text-[#AEB5C0]">
              Remind you when a saved device does not have an exact model chosen yet.
            </p>
          </div>
          <input
            type="checkbox"
            checked={profile.compatibilityAlertsEnabled}
            onChange={(e) =>
              handleProfilePatch({ compatibilityAlertsEnabled: e.target.checked })
            }
            className="mt-1 w-5 h-5 accent-[#3F63E8]"
          />
        </label>

        <div className="flex items-start justify-between gap-4 py-2 border-t border-white/8">
          <div className="space-y-1">
            <p className="text-sm font-medium text-white">Saved only in this browser</p>
            <p className="text-xs text-[#AEB5C0] leading-relaxed">
              Your devices, saved Life Setup Blueprints, and preferences stay exclusively in this browser&apos;s{' '}
              <span className="font-mono-tabular text-white/90">localStorage</span>. Nothing is uploaded to the cloud, we never scan your hardware automatically, and there is no Samsung Account connection.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 shrink-0 pt-0.5">
            <ShieldCheck className="w-4 h-4" /> Stays on Device
          </span>
        </div>
      </section>

      {/* Saved Device Profile & Data Controls */}
      <section className="bg-[#171B22] border border-white/8 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Your Saved Setup Data</h2>
            <p className="text-xs text-[#AEB5C0] mt-0.5 font-mono-tabular">
              {devices.length} {devices.length === 1 ? 'device' : 'devices'} · {blueprints.length}{' '}
              saved {blueprints.length === 1 ? 'blueprint' : 'blueprints'} stored in this browser
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setRoute('devices')}
              className="min-h-[40px] px-4 py-2 bg-[#202630] border border-white/10 rounded-lg text-xs font-medium text-white hover:bg-[#2A3240]"
            >
              Manage My Devices
            </button>
            <button
              type="button"
              onClick={handleExportProfile}
              className="min-h-[40px] px-4 py-2 bg-[#202630] border border-white/10 rounded-lg text-xs font-medium text-white hover:bg-[#2A3240] inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export All Data (JSON)</span>
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={revisitCover}
            className="text-xs font-medium text-[#3F63E8] hover:underline"
          >
            View Opening Screen Again
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-rose-500/30 text-xs font-medium text-rose-400 hover:bg-rose-500/10 inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Browser Data</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-rose-300">
                Remove all saved devices and blueprints from this browser?
              </span>
              <button
                type="button"
                onClick={() => {
                  resetAllLocalData();
                  setConfirmReset(false);
                }}
                className="min-h-[36px] px-3 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[36px] px-3 bg-[#202630] text-xs text-[#AEB5C0] hover:text-white rounded-lg"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      {/* About This Concept & Independent Disclaimer */}
      <section className="bg-[#171B22] border border-white/8 rounded-2xl p-6 space-y-3">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#3F63E8]">
          ABOUT THIS CONCEPT
        </p>
        <h2 className="font-display text-lg font-semibold text-white">
          SAMSUNG — LIFE, IN SYNC.
        </h2>
        <p className="text-sm text-[#AEB5C0] leading-relaxed">
          An independent planning concept designed to help you see how Samsung devices fit together around everyday routines—with clear setup steps and honest compatibility notes.
        </p>
        <div className="p-4 rounded-xl bg-[#080A0D] border border-white/10 text-xs tracking-wider text-[#AEB5C0]">
          INDEPENDENT CONCEPT EXPERIENCE · NOT AFFILIATED WITH SAMSUNG. This application does not connect to Samsung accounts, SmartThings hardware, Samsung Health records, or live device telemetry.
        </div>
      </section>
    </div>
  );
}

