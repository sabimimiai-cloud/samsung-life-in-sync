import { CAPABILITIES_DATASET, DEVICE_CATALOG } from '../data/ecosystemData';
import { JOURNEYS } from '../data/journeysData';
import { CapabilityRecord, JourneyDefinition, SavedBlueprint } from '../types';

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'between',
  'by',
  'can',
  'do',
  'does',
  'for',
  'from',
  'get',
  'have',
  'how',
  'i',
  'if',
  'in',
  'into',
  'is',
  'it',
  'make',
  'more',
  'my',
  'of',
  'on',
  'or',
  'out',
  'show',
  'that',
  'the',
  'this',
  'to',
  'use',
  'using',
  'what',
  'when',
  'where',
  'which',
  'with',
  'work',
  'would',
  'you',
  'your',
]);

const SYNONYMS: Record<string, string[]> = {
  share: ['transfer', 'send', 'move', 'quick', 'cast'],
  files: ['file', 'photos', 'videos', 'documents', 'media', 'quick', 'storage'],
  file: ['files', 'photos', 'documents', 'quick', 'storage'],
  photos: ['photo', 'gallery', 'pictures', 'quick', 'smart'],
  tablet: ['tab', 'ipad', 'second', 'screen'],
  laptop: ['book', 'computer', 'pc', 'windows', 'multi', 'control'],
  pc: ['computer', 'laptop', 'windows', 'book'],
  computer: ['pc', 'laptop', 'book', 'windows'],
  control: ['mouse', 'keyboard', 'cursor', 'multi'],
  mouse: ['control', 'cursor', 'multi'],
  keyboard: ['control', 'multi'],
  second: ['extend', 'dual', 'monitor', 'display', 'screen'],
  monitor: ['screen', 'display', 'second', 'smart'],
  screen: ['display', 'monitor', 'mirror', 'cast', 'second', 'smart'],
  connect: ['pair', 'continuity', 'sync', 'together', 'multi', 'quick', 'smartthings', 'auto'],
  devices: ['device', 'ecosystem', 'continuity', 'multi', 'quick', 'smartthings'],
  earbuds: ['buds', 'audio', 'headphones', 'switch'],
  buds: ['earbuds', 'audio', 'switch'],
  tv: ['television', 'cast', 'mirror', 'smart', 'view', 'soundbar'],
  watch: ['wearable', 'health', 'fitness', 'sleep'],
  fitness: ['health', 'workout', 'sleep', 'watch', 'ring'],
  sleep: ['health', 'watch', 'ring'],
  home: ['smartthings', 'appliances', 'lighting', 'routines', 'family'],
  lost: ['find', 'locate', 'missing', 'travel'],
  find: ['locate', 'lost', 'smartthings', 'travel'],
  webcam: ['camera', 'video', 'meeting'],
  camera: ['webcam', 'photo', 'video', 'meeting'],
};

export function tokenizeNaturalQuery(raw: string): string[] {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));

  const expanded = new Set<string>(cleaned);
  for (const token of cleaned) {
    if (token.endsWith('s') && token.length > 3) {
      expanded.add(token.slice(0, -1));
    }
    const syns = SYNONYMS[token];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

export function scoreCapabilityQuery(cap: CapabilityRecord, rawQuery: string): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return 1;

  // Direct phrase match
  let score = 0;
  if (cap.name.toLowerCase().includes(q)) score += 20;
  if (cap.tagline.toLowerCase().includes(q)) score += 12;
  if (cap.description.toLowerCase().includes(q)) score += 8;
  if (cap.helpsAchieve.toLowerCase().includes(q)) score += 8;
  if (cap.supportedModelsSummary.toLowerCase().includes(q)) score += 6;
  if (cap.searchKeywords.some((k) => q.includes(k) || k.includes(q))) score += 16;

  // Intent token matching
  const tokens = tokenizeNaturalQuery(rawQuery);
  if (tokens.length === 0) return score;

  const nameLower = cap.name.toLowerCase();
  const keywordsJoined = cap.searchKeywords.join(' ').toLowerCase();
  const bodyJoined = `${cap.tagline} ${cap.description} ${cap.helpsAchieve} ${cap.supportedModelsSummary} ${cap.relevantCategories.join(' ')}`.toLowerCase();

  let matchedTokens = 0;
  for (const t of tokens) {
    let tokenMatched = false;
    if (nameLower.includes(t)) {
      score += 8;
      tokenMatched = true;
    }
    if (keywordsJoined.includes(t)) {
      score += 6;
      tokenMatched = true;
    }
    if (bodyJoined.includes(t)) {
      score += 3;
      tokenMatched = true;
    }
    if (tokenMatched) matchedTokens++;
  }

  // Boost when multiple intent terms hit the same capability
  if (matchedTokens >= 2) score += matchedTokens * 3;
  return score;
}

export function searchCapabilitiesNatural(
  rawQuery: string,
  capabilities: CapabilityRecord[] = CAPABILITIES_DATASET
): CapabilityRecord[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return capabilities;

  return capabilities
    .map((cap) => ({ cap, score: scoreCapabilityQuery(cap, trimmed) }))
    .filter((entry) => entry.score >= 6)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.cap);
}

export interface GlobalSearchItem {
  id: string;
  title: string;
  subtitle: string;
  group:
    | 'Feature Library'
    | 'Life Setup Journeys'
    | 'Product Families'
    | 'Saved Blueprints'
    | 'Device Categories';
  score: number;
  targetType: 'feature' | 'journey' | 'family' | 'category' | 'blueprint';
  targetId: string;
}

export function runGlobalNaturalSearch(
  rawQuery: string,
  blueprints: SavedBlueprint[],
  journeys: JourneyDefinition[] = JOURNEYS
): GlobalSearchItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const tokens = tokenizeNaturalQuery(rawQuery);
  const results: GlobalSearchItem[] = [];

  // 1. Capabilities (using natural-language scoring)
  for (const cap of CAPABILITIES_DATASET) {
    const score = scoreCapabilityQuery(cap, rawQuery);
    if (score >= 6) {
      results.push({
        id: `cap-${cap.id}`,
        title: cap.name,
        subtitle: cap.tagline,
        group: 'Feature Library',
        score: score + 5,
        targetType: 'feature',
        targetId: cap.id,
      });
    }
  }

  // 2. Saved Blueprints
  for (const bp of blueprints) {
    const text = bp.name.toLowerCase();
    let score = 0;
    if (text.includes(q)) score += 22;
    for (const t of tokens) {
      if (text.includes(t)) score += 5;
    }
    if (score >= 5) {
      results.push({
        id: `bp-${bp.id}`,
        title: bp.name,
        subtitle: `Saved Blueprint · ${bp.deviceIds.length} device(s)`,
        group: 'Saved Blueprints',
        score,
        targetType: 'blueprint',
        targetId: bp.id,
      });
    }
  }

  // 3. Journeys
  for (const j of journeys) {
    const text = `${j.title} ${j.subtitle} ${j.goal} ${j.supportingSummary}`.toLowerCase();
    let score = 0;
    if (j.title.toLowerCase().includes(q) || j.subtitle.toLowerCase().includes(q)) score += 18;
    for (const t of tokens) {
      if (text.includes(t)) score += 4;
    }
    if (score >= 6) {
      results.push({
        id: `j-${j.id}`,
        title: j.title,
        subtitle: j.subtitle,
        group: 'Life Setup Journeys',
        score,
        targetType: 'journey',
        targetId: j.id,
      });
    }
  }

  // 4. Device Categories & Families
  const seenCategories = new Set<string>();
  for (const fam of DEVICE_CATALOG) {
    const catLower = fam.category.toLowerCase();
    if (!seenCategories.has(fam.category)) {
      if (catLower.includes(q) || tokens.some((t) => catLower.includes(t))) {
        seenCategories.add(fam.category);
        results.push({
          id: `cat-${fam.category}`,
          title: fam.category,
          subtitle: 'View and manage devices in this category',
          group: 'Device Categories',
          score: catLower.includes(q) ? 16 : 7,
          targetType: 'category',
          targetId: fam.category,
        });
      }
    }

    const famText = `${fam.family} ${fam.summary} ${fam.models.map((m) => m.name).join(' ')}`.toLowerCase();
    let famScore = 0;
    if (fam.family.toLowerCase().includes(q)) famScore += 18;
    if (fam.models.some((m) => m.name.toLowerCase().includes(q))) famScore += 16;
    for (const t of tokens) {
      if (famText.includes(t)) famScore += 3;
    }
    if (famScore >= 6) {
      results.push({
        id: `fam-${fam.family}`,
        title: fam.family,
        subtitle: `${fam.category} · ${fam.models.length - 1} models listed`,
        group: 'Product Families',
        score: famScore,
        targetType: 'family',
        targetId: fam.family,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 12);
}

export const EXAMPLE_NATURAL_QUERIES = [
  'How do I share files quickly?',
  'Can my tablet be a second screen?',
  'Can I control my tablet with my laptop?',
  'How do my devices connect together?',
];
