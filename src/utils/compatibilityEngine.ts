import {
  CAPABILITIES_DATASET,
  DEVICE_CATALOG,
  MODEL_UNSPECIFIED,
} from '../data/ecosystemData';
import { JOURNEYS } from '../data/journeysData';
import {
  CapabilityRecord,
  CompatibilityEvaluation,
  CompatibilityStatus,
  DeviceModelOption,
  JourneyId,
  MissingGapItem,
  SuggestedWorkflow,
  UserDevice,
  VerificationTier,
} from '../types';

const ALWAYS_CONDITIONAL_CAPABILITIES = new Set([
  'multi-control',
  'storage-share',
  'camera-share',
  'buds-auto-switch',
  'samsung-health',
  'smartthings-routines',
  'smartthings-find',
]);

function resolveVerificationTier(
  capability: CapabilityRecord,
  status: CompatibilityStatus,
  involvedDevices: UserDevice[]
): VerificationTier {
  if (status === 'UNSUPPORTED') return 'UNSUPPORTED';
  if (status === 'UNVERIFIED') return 'UNVERIFIED';
  const missingSoftwareInfo = involvedDevices.some((d) => !d.softwareVersion?.trim());
  if (ALWAYS_CONDITIONAL_CAPABILITIES.has(capability.id) || missingSoftwareInfo) {
    return 'CONDITIONAL';
  }
  return 'VERIFIED';
}

export function lookupModelSpec(family: string, modelName: string): DeviceModelOption | null {
  const catalogFamily = DEVICE_CATALOG.find((f) => f.family === family);
  if (!catalogFamily) return null;
  return catalogFamily.models.find((m) => m.name === modelName) ?? null;
}

export function isUnspecifiedModel(device: UserDevice): boolean {
  return !device.modelName || device.modelName === MODEL_UNSPECIFIED;
}

function getDeviceSupportFlag(
  capabilityId: string,
  spec: DeviceModelOption
): boolean | undefined {
  switch (capabilityId) {
    case 'quick-share':
      return spec.supportsQuickShare;
    case 'multi-control':
      return spec.supportsMultiControl;
    case 'second-screen':
      return spec.supportsSecondScreen;
    case 'storage-share':
      return spec.supportsStorageShare;
    case 'camera-share':
      return spec.supportsCameraShare;
    case 'buds-auto-switch':
      return spec.supportsAutoSwitch;
    case 'smart-view':
      return spec.supportsSmartView;
    case 'smartthings-routines':
      return spec.supportsSmartThings;
    case 'samsung-health':
      return spec.supportsSamsungHealth;
    case 'smartthings-find':
      return spec.supportsFindNetwork;
    default:
      return undefined;
  }
}

function checkPairingArchitecture(
  capability: CapabilityRecord,
  relevantDevices: UserDevice[]
): { valid: boolean; reason?: string } {
  const categories = new Set(relevantDevices.map((d) => d.category));

  if (capability.id === 'multi-control') {
    const hasSamsungComputer = relevantDevices.some(
      (d) => d.category === 'Computers' && d.family === 'Galaxy Book'
    );
    const hasMobileOrTablet = relevantDevices.some(
      (d) => d.category === 'Smartphones' || d.category === 'Tablets'
    );
    const hasNonSamsungPcOnly =
      relevantDevices.some((d) => d.category === 'Computers' && d.family !== 'Galaxy Book') &&
      !hasSamsungComputer;

    if (hasNonSamsungPcOnly) {
      return {
        valid: false,
        reason:
          'Multi Control requires a Samsung Galaxy Book running Samsung Settings (or paired Tab S + Galaxy phone); non-Samsung Windows PCs are explicitly excluded.',
      };
    }
    if (!hasSamsungComputer && !hasMobileOrTablet) {
      return { valid: false, reason: 'Add a Galaxy Book and a supported Galaxy phone or Tab S tablet.' };
    }
    if (relevantDevices.length >= 2 && !hasSamsungComputer && relevantDevices.every((d) => d.category !== 'Computers')) {
      return { valid: true };
    }
  }

  if (capability.id === 'second-screen') {
    const hasTablet = categories.has('Tablets');
    const hasComputer = categories.has('Computers');
    if (!hasTablet || !hasComputer) {
      return {
        valid: false,
        reason: 'Second Screen requires both a supported Galaxy Tab S tablet and a Windows 10/11 PC or Galaxy Book.',
      };
    }
  }

  if (capability.id === 'storage-share') {
    const hasComputer = relevantDevices.some((d) => d.family === 'Galaxy Book');
    const hasMobile = categories.has('Smartphones') || categories.has('Tablets');
    if (!hasComputer || !hasMobile) {
      return {
        valid: false,
        reason: 'Storage Share requires a supported Galaxy Book paired with a recent Galaxy smartphone or tablet.',
      };
    }
  }

  if (capability.id === 'camera-share') {
    const hasPhone = categories.has('Smartphones');
    const hasHost = categories.has('Tablets') || relevantDevices.some((d) => d.family === 'Galaxy Book');
    if (!hasPhone || !hasHost) {
      return {
        valid: false,
        reason: 'Camera Share pairs a supported Galaxy smartphone camera with a Galaxy Tab S or Galaxy Book.',
      };
    }
  }

  if (capability.id === 'buds-auto-switch') {
    const budsDevices = relevantDevices.filter((d) => d.family === 'Galaxy Buds');
    const otherEndpoints = relevantDevices.filter((d) => d.family !== 'Galaxy Buds');
    if (budsDevices.length === 0 || otherEndpoints.length < 2) {
      return {
        valid: false,
        reason: 'Auto Switch needs Galaxy Buds plus at least two compatible Galaxy or recent Samsung TV endpoints.',
      };
    }
    // Buds FE supports phone/tablet Auto Switch but excludes Samsung Smart TV Auto Switch
    const onlyBudsFe = budsDevices.every((d) => d.modelName === 'Galaxy Buds FE');
    const nonTvEndpoints = otherEndpoints.filter((d) => d.category !== 'Home & Entertainment');
    if (onlyBudsFe && nonTvEndpoints.length < 2) {
      return {
        valid: false,
        reason: 'Galaxy Buds FE does not support Samsung Smart TV Auto Switch; pair two One UI 3.1+ phones/tablets instead (TV Auto Switch requires Buds2 Pro or Buds3 Pro).',
      };
    }
  }

  if (capability.id === 'smart-view') {
    const hasMobile = categories.has('Smartphones') || categories.has('Tablets');
    const hasDisplay = relevantDevices.some(
      (d) =>
        d.family === 'Samsung Smart TV' ||
        d.family === 'Smart Monitor' ||
        d.modelName.includes('Soundbar')
    );
    if (!hasMobile || !hasDisplay) {
      return {
        valid: false,
        reason: 'Smart View requires a Galaxy phone or tablet alongside a Samsung Smart TV or Smart Monitor.',
      };
    }
  }

  if (capability.id === 'samsung-health') {
    const hasWearable = relevantDevices.some(
      (d) => d.family === 'Galaxy Watch' || d.family === 'Galaxy Ring'
    );
    const hasPhone = categories.has('Smartphones');
    if (!hasWearable || !hasPhone) {
      return {
        valid: false,
        reason: 'Wearable health syncing requires pairing a Galaxy Watch or Galaxy Ring with a compatible smartphone.',
      };
    }
  }

  if (capability.id === 'smartthings-routines') {
    const hasController = categories.has('Smartphones') || categories.has('Tablets');
    const hasHomeDevice = categories.has('Home & Entertainment');
    if (!hasController || !hasHomeDevice) {
      return {
        valid: false,
        reason: 'SmartThings home planning pairs a Galaxy phone or tablet with at least one SmartThings-compatible TV, appliance, or smart-home accessory.',
      };
    }
  }

  return { valid: true };
}

export function evaluateCapabilityForDevices(
  capability: CapabilityRecord,
  devices: UserDevice[]
): CompatibilityEvaluation {
  const relevantDevices = devices.filter((d) =>
    capability.relevantCategories.includes(d.category)
  );

  if (relevantDevices.length < capability.minimumDevicesRequired) {
    return {
      capability,
      status: 'UNVERIFIED',
      verificationTier: 'UNVERIFIED',
      headline: 'Needs another device to check',
      explanation: `Add at least ${capability.minimumDevicesRequired} devices across ${capability.relevantCategories.join(', ')} to confirm whether ${capability.name} works with your setup.`,
      conditions: [
        `Supported categories: ${capability.relevantCategories.join(', ')}`,
        `Required software: ${capability.requiredSoftware}`,
        `Connectivity: ${capability.requiredConnectivity}`,
      ],
      involvedDevices: relevantDevices,
      missingModelDevices: relevantDevices.filter(isUnspecifiedModel),
      excludedDevices: [],
    };
  }

  const missingModelDevices: UserDevice[] = [];
  const excludedDevices: UserDevice[] = [];
  const supportedDevices: UserDevice[] = [];

  for (const device of relevantDevices) {
    if (isUnspecifiedModel(device)) {
      missingModelDevices.push(device);
      continue;
    }

    const spec = lookupModelSpec(device.family, device.modelName);
    if (!spec || spec.tier === 'unspecified') {
      missingModelDevices.push(device);
      continue;
    }

    const flag = getDeviceSupportFlag(capability.id, spec);
    if (flag === true) {
      supportedDevices.push(device);
    } else if (flag === false) {
      excludedDevices.push(device);
    }
  }

  const archCheck = checkPairingArchitecture(capability, relevantDevices);

  // Rule 1: Explicit exclusion overrides if it affects a required role or breaks the pairing
  if (excludedDevices.length > 0) {
    const remainingSupported = supportedDevices;
    const remainingArch = checkPairingArchitecture(capability, remainingSupported);

    if (!archCheck.valid) {
      return {
        capability,
        status: 'UNSUPPORTED',
        verificationTier: 'UNSUPPORTED',
        headline: 'Not supported with this device mix',
        explanation:
          archCheck.reason ||
          `${excludedDevices.map((d) => d.customName || d.modelName).join(', ')} does not support ${capability.name}.`,
        conditions: [
          `Excluded device(s): ${excludedDevices.map((d) => `${d.modelName} (${d.family})`).join(', ')}`,
          `Required software: ${capability.requiredSoftware}`,
          ...capability.limitations,
        ],
        involvedDevices: relevantDevices,
        missingModelDevices,
        excludedDevices,
      };
    }

    if (
      remainingSupported.length < capability.minimumDevicesRequired ||
      !remainingArch.valid
    ) {
      return {
        capability,
        status: 'UNSUPPORTED',
        verificationTier: 'UNSUPPORTED',
        headline: 'This model does not support the feature',
        explanation: `${excludedDevices
          .map((d) => `${d.modelName} (${d.family})`)
          .join(', ')} does not support ${capability.name}.`,
        conditions: [
          `Excluded model(s): ${excludedDevices.map((d) => d.modelName).join(', ')}`,
          `Required software: ${capability.requiredSoftware}`,
          ...capability.limitations,
        ],
        involvedDevices: relevantDevices,
        missingModelDevices,
        excludedDevices,
      };
    }
  }

  // Rule 2: If any relevant device has MODEL NOT SPECIFIED, NEVER mark SUPPORTED
  if (missingModelDevices.length > 0) {
    return {
      capability,
      status: 'UNVERIFIED',
      verificationTier: 'UNVERIFIED',
      headline: 'Select an exact model to confirm',
      explanation: `We cannot verify ${capability.name} yet because ${missingModelDevices
        .map((d) => d.customName || d.family)
        .join(', ')} has no exact model selected. Choose a specific model in My Devices to check for sure.`,
      conditions: [
        `Needs exact model: ${missingModelDevices.map((d) => `${d.customName} (${d.family})`).join(', ')}`,
        `Required software: ${capability.requiredSoftware}`,
        `Connectivity: ${capability.requiredConnectivity}`,
      ],
      involvedDevices: relevantDevices,
      missingModelDevices,
      excludedDevices,
    };
  }

  // Rule 3: Architecture check failed (missing counterpart category or incompatible combination like Buds FE + TV)
  if (!archCheck.valid) {
    const isBudsFeTvExclusion =
      capability.id === 'buds-auto-switch' &&
      relevantDevices.some((d) => d.modelName === 'Galaxy Buds FE') &&
      relevantDevices.some((d) => d.category === 'Home & Entertainment');

    return {
      capability,
      status: isBudsFeTvExclusion ? 'UNSUPPORTED' : 'UNVERIFIED',
      verificationTier: isBudsFeTvExclusion ? 'UNSUPPORTED' : 'UNVERIFIED',
      headline: isBudsFeTvExclusion
        ? 'Not supported between Galaxy Buds FE and Smart TV'
        : 'Needs a matching partner device',
      explanation:
        archCheck.reason ||
        `We cannot confirm this pairing yet. Make sure all needed device types are included in your setup.`,
      conditions: [
        `Selected categories: ${Array.from(new Set(relevantDevices.map((d) => d.category))).join(', ')}`,
        `Required software: ${capability.requiredSoftware}`,
        `Connectivity: ${capability.requiredConnectivity}`,
      ],
      involvedDevices: relevantDevices,
      missingModelDevices,
      excludedDevices,
    };
  }

  // Rule 4: Supported models satisfy the pairing — distinguish Verified vs Conditional
  if (supportedDevices.length >= capability.minimumDevicesRequired) {
    const verificationTier = resolveVerificationTier(capability, 'SUPPORTED', supportedDevices);
    const missingSoftwareNames = supportedDevices
      .filter((d) => !d.softwareVersion?.trim())
      .map((d) => d.customName || d.modelName);

    const headline =
      verificationTier === 'VERIFIED'
        ? 'Ready with your selected devices'
        : 'Supported once software & account settings match';

    const explanation =
      verificationTier === 'VERIFIED'
        ? `${supportedDevices.map((d) => d.modelName).join(' + ')} meets the model and software requirements for ${capability.name}.`
        : `${supportedDevices.map((d) => d.modelName).join(' + ')} supports ${capability.name}, as long as software updates, Samsung Account sign-in, and regional rules are met${
            missingSoftwareNames.length > 0
              ? ` (software version not yet listed for ${missingSoftwareNames.join(', ')})`
              : ''
          }.`;

    return {
      capability,
      status: 'SUPPORTED',
      verificationTier,
      headline,
      explanation,
      conditions: [
        `Matched models: ${supportedDevices.map((d) => d.modelName).join(', ')}`,
        `Required software: ${capability.requiredSoftware}`,
        `Connectivity: ${capability.requiredConnectivity}`,
        ...capability.conditionalRequirements,
        `Regional notes: ${capability.regionalRestrictions}`,
      ],
      involvedDevices: relevantDevices,
      missingModelDevices,
      excludedDevices,
    };
  }

  return {
    capability,
    status: 'UNVERIFIED',
    verificationTier: 'UNVERIFIED',
    headline: 'Needs more device information',
    explanation: 'Compatibility has not been confirmed for this combination yet.',
    conditions: [
      `Required software: ${capability.requiredSoftware}`,
      `Connectivity: ${capability.requiredConnectivity}`,
    ],
    involvedDevices: relevantDevices,
    missingModelDevices,
    excludedDevices,
  };
}

export function evaluateBlueprint(
  journeyId: JourneyId,
  selectedDevices: UserDevice[],
  answers: Record<string, string | string[]>,
  selectedOutcomes: string[]
): {
  evaluations: CompatibilityEvaluation[];
  workflows: SuggestedWorkflow[];
  missingGaps: MissingGapItem[];
} {
  const journey = JOURNEYS.find((j) => j.id === journeyId);
  const relevantCapabilities = CAPABILITIES_DATASET.filter((cap) =>
    cap.relevantJourneys.includes(journeyId)
  );

  const evaluations = relevantCapabilities.map((cap) =>
    evaluateCapabilityForDevices(cap, selectedDevices)
  );

  // Build practical suggested workflows based on relevant evaluations
  const workflows: SuggestedWorkflow[] = evaluations
    .filter((ev) => ev.status !== 'UNSUPPORTED' || ev.involvedDevices.length >= 2)
    .slice(0, 4)
    .map((ev, idx) => ({
      id: `wf-${ev.capability.id}`,
      title: `Workflow ${idx + 1} — ${ev.capability.name}`,
      capabilityId: ev.capability.id,
      summary: ev.capability.helpsAchieve,
      devicesUsed: ev.involvedDevices.map((d) =>
        isUnspecifiedModel(d) ? `${d.customName} (${d.family} · Model not specified)` : `${d.customName} (${d.modelName})`
      ),
      status: ev.status,
    }));

  // Identify missing information & genuine optional capability gaps
  const missingGaps: MissingGapItem[] = [];

  for (const device of selectedDevices) {
    if (isUnspecifiedModel(device)) {
      missingGaps.push({
        id: `gap-model-${device.id}`,
        kind: 'missing-info',
        relatedDeviceId: device.id,
        title: `Pick the exact model for ${device.customName || device.family}`,
        detail: `${device.family} does not have a specific model yet, so model-dependent features stay Unverified. Choose your model in My Devices to unlock clear confirmation.`,
      });
    } else if (!device.softwareVersion) {
      missingGaps.push({
        id: `gap-sw-${device.id}`,
        kind: 'missing-info',
        relatedDeviceId: device.id,
        title: `Add the software version for ${device.customName || device.modelName}`,
        detail: `Noting your One UI, Wear OS, Tizen, or Windows version helps confirm whether your device meets minimum OS rules.`,
      });
    }
  }

  // Genuine functional gaps tied strictly to stated answers / outcomes (never push unsolicited hardware!)
  const categoriesPresent = new Set(selectedDevices.map((d) => d.category));
  const familiesPresent = new Set(selectedDevices.map((d) => d.family));
  const wantsSecondScreen =
    answers.multi_screen === 'yes_second_screen' ||
    selectedOutcomes.some((o) => o.toLowerCase().includes('wireless second display')) ||
    (Array.isArray(answers.travel_needs) && answers.travel_needs.includes('second_screen'));

  if (wantsSecondScreen && !familiesPresent.has('Galaxy Tab S series')) {
    missingGaps.push({
      id: 'gap-cap-second-screen',
      kind: 'optional-capability',
      title: 'Missing piece for wireless Second Screen',
      detail:
        'Using a tablet as a wireless second display requires a Galaxy Tab S series tablet (Galaxy Tab A models do not support Second Screen). You can skip this if you already plug into an external monitor.',
    });
  }

  const wantsSmartHome =
    journeyId === 'home-family' ||
    selectedOutcomes.some((o) => o.toLowerCase().includes('smartthings'));
  if (wantsSmartHome && !categoriesPresent.has('Home & Entertainment')) {
    missingGaps.push({
      id: 'gap-cap-home-device',
      kind: 'optional-capability',
      title: 'Add a home device to plan SmartThings routines',
      detail:
        'Add at least one Samsung Smart TV, Bespoke appliance, or Matter accessory to map room routines for your household.',
    });
  }

  const wantsWellness = journeyId === 'health-wellness';
  if (
    wantsWellness &&
    !familiesPresent.has('Galaxy Watch') &&
    !familiesPresent.has('Galaxy Ring')
  ) {
    missingGaps.push({
      id: 'gap-cap-wearable',
      kind: 'optional-capability',
      title: 'Optional wearable for automatic sleep & workout tracking',
      detail:
        'You can log activity in Samsung Health on your phone alone, while automatic sleep and wrist/finger tracking require a Galaxy Watch or Galaxy Ring.',
    });
  }

  // Keep journey reference used cleanly
  void journey;

  return { evaluations, workflows, missingGaps };
}

export interface PersonalRecommendation {
  evaluation: CompatibilityEvaluation;
  relevanceReason: string;
}

export function getPersonalRecommendations(
  devices: UserDevice[],
  journeyId?: JourneyId
): {
  supported: PersonalRecommendation[];
  unverified: PersonalRecommendation[];
} {
  const candidates = journeyId
    ? CAPABILITIES_DATASET.filter((cap) => cap.relevantJourneys.includes(journeyId))
    : CAPABILITIES_DATASET;

  const supported: PersonalRecommendation[] = [];
  const unverified: PersonalRecommendation[] = [];

  for (const cap of candidates) {
    const ev = evaluateCapabilityForDevices(cap, devices);
    // Never recommend explicitly incompatible features
    if (ev.status === 'UNSUPPORTED') continue;

    const deviceNames = ev.involvedDevices
      .map((d) => d.customName || d.modelName)
      .slice(0, 3)
      .join(' + ');

    if (ev.status === 'SUPPORTED') {
      const prefix =
        ev.verificationTier === 'VERIFIED'
          ? `Ready on ${deviceNames}.`
          : `Works on ${deviceNames} once software & Samsung Account settings match.`;
      supported.push({
        evaluation: ev,
        relevanceReason: deviceNames ? `${prefix} ${cap.helpsAchieve}` : cap.helpsAchieve,
      });
    } else if (ev.involvedDevices.length > 0) {
      unverified.push({
        evaluation: ev,
        relevanceReason:
          ev.missingModelDevices.length > 0
            ? `Waiting on an exact model for ${deviceNames}.`
            : ev.explanation,
      });
    }
  }

  return { supported, unverified };
}

export interface DeviceCombinationInsight {
  id: string;
  title: string;
  capabilityId: string;
  status: CompatibilityStatus;
  verificationTier: VerificationTier;
  devicesInvolved: UserDevice[];
  outcomeSummary: string;
}

export function discoverDeviceCombinations(
  devices: UserDevice[]
): DeviceCombinationInsight[] {
  if (devices.length < 2) return [];

  const insights: DeviceCombinationInsight[] = [];
  for (const cap of CAPABILITIES_DATASET) {
    const ev = evaluateCapabilityForDevices(cap, devices);
    if (ev.status === 'SUPPORTED') {
      insights.push({
        id: `combo-${cap.id}`,
        title: `${ev.involvedDevices.map((d) => d.customName).slice(0, 3).join(' + ')} → ${cap.name}`,
        capabilityId: cap.id,
        status: ev.status,
        verificationTier: ev.verificationTier,
        devicesInvolved: ev.involvedDevices,
        outcomeSummary: cap.helpsAchieve,
      });
    } else if (ev.status === 'UNVERIFIED' && ev.missingModelDevices.length > 0) {
      insights.push({
        id: `combo-${cap.id}`,
        title: `${ev.involvedDevices.map((d) => d.customName).slice(0, 3).join(' + ')} → ${cap.name}`,
        capabilityId: cap.id,
        status: ev.status,
        verificationTier: ev.verificationTier,
        devicesInvolved: ev.involvedDevices,
        outcomeSummary: `Pick the exact model for ${ev.missingModelDevices
          .map((d) => d.customName)
          .join(', ')} to confirm ${cap.name}.`,
      });
    }
  }
  return insights;
}

