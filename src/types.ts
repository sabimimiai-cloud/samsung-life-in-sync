export type DeviceCategory =
  | 'Smartphones'
  | 'Tablets'
  | 'Computers'
  | 'Wearables'
  | 'Home & Entertainment';

export type OwnershipStatus = 'OWNED' | 'PLANNING_TO_BUY';

export type CompatibilityStatus = 'SUPPORTED' | 'UNSUPPORTED' | 'UNVERIFIED';

export type VerificationTier = 'VERIFIED' | 'CONDITIONAL' | 'UNVERIFIED' | 'UNSUPPORTED';

export type JourneyId =
  | 'work-focus'
  | 'create-share'
  | 'health-wellness'
  | 'home-family'
  | 'entertainment'
  | 'travel-everyday';

export type AppRoute =
  | 'home'
  | 'explore'
  | 'devices'
  | 'blueprints'
  | 'builder'
  | 'profile';

export interface UserDevice {
  id: string;
  category: DeviceCategory;
  family: string;
  modelName: string; // 'MODEL NOT SPECIFIED' when exact model is unknown
  modelNumber?: string;
  softwareVersion?: string;
  ownership: OwnershipStatus;
  customName: string;
  addedAt: string;
  isIllustrativeSample?: boolean;
}

export interface DeviceModelOption {
  name: string;
  tier: 'flagship' | 'midrange' | 'standard' | 'tv-recent' | 'tv-basic' | 'wearable-pro' | 'wearable-base' | 'pc-samsung' | 'pc-windows' | 'appliance' | 'unspecified';
  defaultSoftwareHint?: string;
  supportsMultiControl?: boolean;
  supportsSecondScreen?: boolean;
  supportsQuickShare?: boolean;
  supportsStorageShare?: boolean;
  supportsCameraShare?: boolean;
  supportsAutoSwitch?: boolean;
  supportsSmartView?: boolean;
  supportsSmartThings?: boolean;
  supportsSamsungHealth?: boolean;
  supportsUwbFind?: boolean;
  supportsFindNetwork?: boolean;
}

export interface DeviceFamilyCatalog {
  family: string;
  category: DeviceCategory;
  summary: string;
  models: DeviceModelOption[];
}

export interface CapabilityRecord {
  id: string;
  name: string;
  tagline: string;
  description: string;
  helpsAchieve: string;
  relevantCategories: DeviceCategory[];
  supportedModelsSummary: string;
  searchKeywords: string[];
  relevantJourneys: JourneyId[];
  minimumDevicesRequired: number;
  requiredSoftware: string;
  requiredConnectivity: string;
  regionalRestrictions: string;
  conditionalRequirements: string[];
  limitations: string[];
  setupGuidance: string[];
  sourceReference: string;
  lastReviewed: string;
}

export interface CompatibilityEvaluation {
  capability: CapabilityRecord;
  status: CompatibilityStatus;
  verificationTier: VerificationTier;
  headline: string;
  explanation: string;
  conditions: string[];
  involvedDevices: UserDevice[];
  missingModelDevices: UserDevice[];
  excludedDevices: UserDevice[];
}

export interface MissingGapItem {
  id: string;
  kind: 'missing-info' | 'optional-capability';
  title: string;
  detail: string;
  relatedDeviceId?: string;
}

export interface SuggestedWorkflow {
  id: string;
  title: string;
  capabilityId: string;
  summary: string;
  devicesUsed: string[];
  status: CompatibilityStatus;
}

export interface JourneyQuestion {
  id: string;
  prompt: string;
  type: 'single' | 'multi' | 'boolean';
  options: { value: string; label: string }[];
  dependsOn?: {
    questionId: string;
    includesAny: string[];
  };
}

export interface JourneyDefinition {
  id: JourneyId;
  title: string;
  subtitle: string;
  goal: string;
  supportingSummary: string;
  boundaryNotice?: string;
  imageUrl?: string;
  defaultBlueprintTitle: string;
  recommendedCategories: DeviceCategory[];
  questions: JourneyQuestion[];
  outcomeOptions: string[];
}

export interface SavedBlueprint {
  id: string;
  name: string;
  journeyId: JourneyId;
  deviceIds: string[];
  answers: Record<string, string | string[]>;
  selectedOutcomes: string[];
  customOutcomeNote: string;
  completedSetupSteps: Record<string, boolean>;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  displayName: string;
  avatarInitials: string;
  avatarAccent: string;
  language: string;
  region: string;
  units: 'Metric' | 'Imperial';
  notificationsEnabled: boolean;
  compatibilityAlertsEnabled: boolean;
  analyticsOptIn: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  kind: 'info' | 'verification';
  actionRoute?: AppRoute;
  read: boolean;
}
