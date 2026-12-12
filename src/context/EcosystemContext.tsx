import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEVICE_CATALOG, MODEL_UNSPECIFIED } from '../data/ecosystemData';
import {
  AppNotification,
  AppRoute,
  DeviceCategory,
  JourneyId,
  OwnershipStatus,
  SavedBlueprint,
  UserDevice,
  UserProfile,
} from '../types';

const STORAGE_KEYS = {
  ENTERED: 'life_in_sync_entered_v1',
  DEVICES: 'life_in_sync_devices_v1',
  BLUEPRINTS: 'life_in_sync_blueprints_v1',
  PROFILE: 'life_in_sync_profile_v1',
};

const DEFAULT_PROFILE: UserProfile = {
  displayName: 'Guest Explorer',
  avatarInitials: 'GE',
  avatarAccent: '#3F63E8',
  language: 'English (UK)',
  region: 'Europe / Global',
  units: 'Metric',
  notificationsEnabled: true,
  compatibilityAlertsEnabled: true,
  analyticsOptIn: false,
};

interface BuilderDraft {
  editingBlueprintId?: string;
  journeyId: JourneyId;
  deviceIds: string[];
  answers: Record<string, string | string[]>;
  selectedOutcomes: string[];
  customOutcomeNote: string;
  blueprintName: string;
}

export interface OnboardingCategoryDraft {
  family: string;
  modelName: string;
  ownership: OwnershipStatus;
  customName: string;
}

export interface OnboardingDraftState {
  stepIdx: number;
  byCategory: Record<DeviceCategory, OnboardingCategoryDraft>;
}

interface EcosystemContextValue {
  hasEnteredApp: boolean;
  enterApp: () => void;
  revisitCover: () => void;
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  devices: UserDevice[];
  addDevice: (device: Omit<UserDevice, 'id' | 'addedAt'>) => UserDevice;
  updateDevice: (id: string, patch: Partial<UserDevice>) => void;
  removeDevice: (id: string) => void;
  loadSampleEcosystem: () => void;
  onboardingDraft: OnboardingDraftState;
  setOnboardingDraft: React.Dispatch<React.SetStateAction<OnboardingDraftState>>;
  blueprints: SavedBlueprint[];
  activeBlueprintId: string | null;
  setActiveBlueprintId: (id: string | null) => void;
  saveBlueprint: (bp: Omit<SavedBlueprint, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => SavedBlueprint;
  duplicateBlueprint: (id: string) => SavedBlueprint | null;
  renameBlueprint: (id: string, name: string) => void;
  deleteBlueprint: (id: string) => void;
  updateBlueprint: (id: string, patch: Partial<SavedBlueprint>) => void;
  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
  resetAllLocalData: () => void;
  builderDraft: BuilderDraft;
  setBuilderDraft: React.Dispatch<React.SetStateAction<BuilderDraft>>;
  startBuilderForJourney: (journeyId?: JourneyId) => void;
  openBlueprintInBuilder: (blueprint: SavedBlueprint) => void;
  selectedFeatureId: string | null;
  setSelectedFeatureId: (id: string | null) => void;
  notifications: AppNotification[];
  dismissedNotifications: string[];
  markNotificationRead: (id: string) => void;
}

const EcosystemContext = createContext<EcosystemContextValue | null>(null);

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function EcosystemProvider({ children }: { children: React.ReactNode }) {
  const [hasEnteredApp, setHasEnteredApp] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.ENTERED) === 'true';
  });

  const [route, setRoute] = useState<AppRoute>('home');

  const [devices, setDevices] = useState<UserDevice[]>(() =>
    safeParse<UserDevice[]>(localStorage.getItem(STORAGE_KEYS.DEVICES), [])
  );

  const [blueprints, setBlueprints] = useState<SavedBlueprint[]>(() =>
    safeParse<SavedBlueprint[]>(localStorage.getItem(STORAGE_KEYS.BLUEPRINTS), [])
  );

  const [profile, setProfile] = useState<UserProfile>(() =>
    safeParse<UserProfile>(localStorage.getItem(STORAGE_KEYS.PROFILE), DEFAULT_PROFILE)
  );

  const [activeBlueprintId, setActiveBlueprintId] = useState<string | null>(null);
  const [selectedFeatureId, setSelectedFeatureId] = useState<string | null>(null);
  const [dismissedNotifications, setDismissedNotifications] = useState<string[]>([]);

function createInitialOnboardingDraft(): OnboardingDraftState {
  const categories: DeviceCategory[] = [
    'Smartphones',
    'Tablets',
    'Computers',
    'Wearables',
    'Home & Entertainment',
  ];
  const byCategory = {} as Record<DeviceCategory, OnboardingCategoryDraft>;
  for (const cat of categories) {
    const firstFam = DEVICE_CATALOG.find((f) => f.category === cat);
    byCategory[cat] = {
      family: firstFam?.family || '',
      modelName: firstFam?.models[0]?.name || MODEL_UNSPECIFIED,
      ownership: 'OWNED',
      customName: '',
    };
  }
  return { stepIdx: 0, byCategory };
}

  const [onboardingDraft, setOnboardingDraft] = useState<OnboardingDraftState>(
    createInitialOnboardingDraft
  );

  const [builderDraft, setBuilderDraft] = useState<BuilderDraft>({
    journeyId: 'work-focus',
    deviceIds: [],
    answers: {},
    selectedOutcomes: [],
    customOutcomeNote: '',
    blueprintName: '',
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DEVICES, JSON.stringify(devices));
  }, [devices]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BLUEPRINTS, JSON.stringify(blueprints));
  }, [blueprints]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  }, [profile]);

  const enterApp = () => {
    localStorage.setItem(STORAGE_KEYS.ENTERED, 'true');
    setHasEnteredApp(true);
  };

  const revisitCover = () => {
    localStorage.setItem(STORAGE_KEYS.ENTERED, 'false');
    setHasEnteredApp(false);
  };

  const addDevice = (input: Omit<UserDevice, 'id' | 'addedAt'>): UserDevice => {
    const newDevice: UserDevice = {
      ...input,
      id: `dev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      addedAt: new Date().toISOString(),
    };
    setDevices((prev) => [newDevice, ...prev]);
    return newDevice;
  };

  const updateDevice = (id: string, patch: Partial<UserDevice>) => {
    setDevices((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const removeDevice = (id: string) => {
    setDevices((prev) => prev.filter((d) => d.id !== id));
    setBuilderDraft((prev) => ({
      ...prev,
      deviceIds: prev.deviceIds.filter((did) => did !== id),
    }));
  };

  const loadSampleEcosystem = () => {
    const now = new Date().toISOString();
    const samples: UserDevice[] = [
      {
        id: `sample-phone-${Date.now()}`,
        category: 'Smartphones',
        family: 'Galaxy S series',
        modelName: 'Galaxy S24 Ultra',
        modelNumber: 'SM-S928B',
        softwareVersion: 'One UI 6.1 (Android 14)',
        ownership: 'OWNED',
        customName: 'Primary Galaxy Phone',
        addedAt: now,
        isIllustrativeSample: true,
      },
      {
        id: `sample-tab-${Date.now() + 1}`,
        category: 'Tablets',
        family: 'Galaxy Tab S series',
        modelName: 'Galaxy Tab S9',
        modelNumber: 'SM-X710',
        softwareVersion: 'One UI 6.1 (Android 14)',
        ownership: 'OWNED',
        customName: 'Studio Tab S9',
        addedAt: now,
        isIllustrativeSample: true,
      },
      {
        id: `sample-book-${Date.now() + 2}`,
        category: 'Computers',
        family: 'Galaxy Book',
        modelName: 'Galaxy Book4 Pro',
        modelNumber: 'NP940XGK',
        softwareVersion: 'Windows 11 · Samsung Settings',
        ownership: 'OWNED',
        customName: 'Work Galaxy Book4',
        addedAt: now,
        isIllustrativeSample: true,
      },
      {
        id: `sample-buds-${Date.now() + 3}`,
        category: 'Wearables',
        family: 'Galaxy Buds',
        modelName: 'Galaxy Buds3 Pro',
        softwareVersion: 'Galaxy Wearable app',
        ownership: 'OWNED',
        customName: 'Daily Buds3 Pro',
        addedAt: now,
        isIllustrativeSample: true,
      },
      {
        id: `sample-tv-${Date.now() + 4}`,
        category: 'Home & Entertainment',
        family: 'Samsung Smart TV',
        modelName: 'Samsung OLED Smart TV (2024)',
        softwareVersion: 'Tizen OS 8.0',
        ownership: 'PLANNING_TO_BUY',
        customName: 'Living Room OLED',
        addedAt: now,
        isIllustrativeSample: true,
      },
    ];
    setDevices(samples);
  };

  const saveBlueprint = (
    bp: Omit<SavedBlueprint, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ): SavedBlueprint => {
    const now = new Date().toISOString();
    const existing = existingId ? blueprints.find((b) => b.id === existingId) : undefined;
    if (existing) {
      const updated: SavedBlueprint = {
        ...existing,
        ...bp,
        updatedAt: now,
      };
      setBlueprints((prev) => prev.map((item) => (item.id === existing.id ? updated : item)));
      setActiveBlueprintId(updated.id);
      return updated;
    }
    const created: SavedBlueprint = {
      ...bp,
      id: `bp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
    };
    setBlueprints((prev) => [created, ...prev]);
    setActiveBlueprintId(created.id);
    return created;
  };

  const duplicateBlueprint = (id: string): SavedBlueprint | null => {
    const source = blueprints.find((b) => b.id === id);
    if (!source) return null;
    const now = new Date().toISOString();
    const copy: SavedBlueprint = {
      ...source,
      id: `bp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${source.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    setBlueprints((prev) => [copy, ...prev]);
    return copy;
  };

  const renameBlueprint = (id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setBlueprints((prev) =>
      prev.map((b) => (b.id === id ? { ...b, name: trimmed, updatedAt: new Date().toISOString() } : b))
    );
  };

  const deleteBlueprint = (id: string) => {
    setBlueprints((prev) => prev.filter((b) => b.id !== id));
    if (activeBlueprintId === id) {
      setActiveBlueprintId(null);
    }
  };

  const updateBlueprint = (id: string, patch: Partial<SavedBlueprint>) => {
    setBlueprints((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch, updatedAt: new Date().toISOString() } : b))
    );
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      if (patch.displayName !== undefined) {
        const parts = patch.displayName.trim().split(/\s+/).filter(Boolean);
        next.avatarInitials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
            : (parts[0]?.slice(0, 2) || 'GE').toUpperCase();
      }
      return next;
    });
  };

  const resetAllLocalData = () => {
    setDevices([]);
    setBlueprints([]);
    setActiveBlueprintId(null);
    setProfile(DEFAULT_PROFILE);
    setDismissedNotifications([]);
    setOnboardingDraft(createInitialOnboardingDraft());
  };

  const startBuilderForJourney = (journeyId: JourneyId = 'work-focus') => {
    setBuilderDraft({
      editingBlueprintId: undefined,
      journeyId,
      deviceIds: devices.map((d) => d.id),
      answers: {},
      selectedOutcomes: [],
      customOutcomeNote: '',
      blueprintName: '',
    });
    setRoute('builder');
  };

  const openBlueprintInBuilder = (blueprint: SavedBlueprint) => {
    setBuilderDraft({
      editingBlueprintId: blueprint.id,
      journeyId: blueprint.journeyId,
      deviceIds: blueprint.deviceIds,
      answers: blueprint.answers,
      selectedOutcomes: blueprint.selectedOutcomes,
      customOutcomeNote: blueprint.customOutcomeNote,
      blueprintName: blueprint.name,
    });
    setRoute('builder');
  };

  const notifications: AppNotification[] = useMemo(() => {
    if (!profile.notificationsEnabled) return [];
    const list: AppNotification[] = [];

    const unspecifiedDevices = devices.filter(
      (d) => !d.modelName || d.modelName === MODEL_UNSPECIFIED
    );
    if (unspecifiedDevices.length > 0 && profile.compatibilityAlertsEnabled) {
      list.push({
        id: 'notif-unspecified-models',
        title: `${unspecifiedDevices.length} device${unspecifiedDevices.length > 1 ? 's' : ''} missing an exact model`,
        detail: `Pick exact models in My Devices so we can confirm what works instead of leaving results Unverified.`,
        kind: 'verification',
        actionRoute: 'devices',
        read: dismissedNotifications.includes('notif-unspecified-models'),
      });
    }

    if (devices.length === 0) {
      list.push({
        id: 'notif-start-profile',
        title: 'Let’s start with what you own',
        detail: 'Add your current devices—or ones you plan to buy—to see what they can do together.',
        kind: 'info',
        actionRoute: 'devices',
        read: dismissedNotifications.includes('notif-start-profile'),
      });
    }

    if (devices.length >= 2 && blueprints.length === 0) {
      list.push({
        id: 'notif-first-blueprint',
        title: 'Create your first Life Setup Blueprint',
        detail: 'Turn your saved devices into a tailored everyday plan in a few quick steps.',
        kind: 'info',
        actionRoute: 'builder',
        read: dismissedNotifications.includes('notif-first-blueprint'),
      });
    }

    return list;
  }, [devices, blueprints.length, profile.notificationsEnabled, profile.compatibilityAlertsEnabled, dismissedNotifications]);

  const markNotificationRead = (id: string) => {
    setDismissedNotifications((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <EcosystemContext.Provider
      value={{
        hasEnteredApp,
        enterApp,
        revisitCover,
        route,
        setRoute,
        devices,
        addDevice,
        updateDevice,
        removeDevice,
        loadSampleEcosystem,
        onboardingDraft,
        setOnboardingDraft,
        blueprints,
        activeBlueprintId,
        setActiveBlueprintId,
        saveBlueprint,
        duplicateBlueprint,
        renameBlueprint,
        deleteBlueprint,
        updateBlueprint,
        profile,
        updateProfile,
        resetAllLocalData,
        builderDraft,
        setBuilderDraft,
        startBuilderForJourney,
        openBlueprintInBuilder,
        selectedFeatureId,
        setSelectedFeatureId,
        notifications,
        dismissedNotifications,
        markNotificationRead,
      }}
    >
      {children}
    </EcosystemContext.Provider>
  );
}

export function useEcosystem() {
  const ctx = useContext(EcosystemContext);
  if (!ctx) throw new Error('useEcosystem must be used inside EcosystemProvider');
  return ctx;
}
