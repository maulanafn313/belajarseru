import rawData from './adabScenarios.json';
import { getNpcDisplayName } from './npcs';
import { AdabId, FacialExpression, NpcId, RELIGION_META, SaveData } from '../types/game';

export type AdabIconKey =
  | 'greet'
  | 'rush'
  | 'shout'
  | 'ask_polite'
  | 'grab'
  | 'pull'
  | 'queue_wait'
  | 'queue_cut'
  | 'share_food'
  | 'hide_food'
  | 'wallet_return'
  | 'wallet_keep'
  | 'trash_bin'
  | 'trash_drop'
  | 'respect_elder'
  | 'zebra_safe'
  | 'zebra_run'
  | 'visit_sick'
  | 'swing_turn'
  | 'help_parent'
  | 'worship_calm'
  | 'apologize_help';

export interface AdabChoice {
  id: string;
  icon: AdabIconKey;
  label: string;
  shortSpeech: string;
  isGood: boolean;
  npcExpression: FacialExpression;
  npcReaction: string;
  empathyQuestion: string;
  empathyExplanation: string;
}

export interface AdabScenario {
  id: AdabId;
  title: string;
  location: string;
  locationKey: 'rumah' | 'halaman' | 'sekolah' | 'taman' | 'pasar' | 'kebun' | 'perpustakaan' | 'ibadah';
  adabPrinciple: string;
  npcId: NpcId;
  npcName: string;
  parentGuideId: 'ayah' | 'ibu';
  parentGuideName: string;
  requiresReligion: boolean;
  situationText: string;
  choices: AdabChoice[];
}

interface RawChoice {
  id: string;
  icon: string;
  label: string;
  shortSpeech: string;
  isGood: boolean;
  npcExpression: string;
  npcReaction: string;
  empathyQuestion: string;
  empathyExplanation: string;
}

interface RawScenario {
  id: string;
  title: string;
  location: string;
  locationKey: string;
  adabPrinciple: string;
  npcId: string;
  parentGuide: 'ayah' | 'ibu';
  requiresReligion?: boolean;
  situationText: string;
  choices: RawChoice[];
}

const RAW_SCENARIOS = rawData.scenarios as RawScenario[];

function hydrateText(text: string, save: SaveData): string {
  const child = save.character.nickname || 'Nak';
  const ayah = save.parent.fatherCall;
  const ibu = save.parent.motherCall;
  const placeName = RELIGION_META[save.parent.religion].placeName;

  return text
    .replaceAll('{child}', child)
    .replaceAll('{ayah}', ayah)
    .replaceAll('{ibu}', ibu)
    .replaceAll('{tempat_ibadah}', placeName);
}

function hydrateScenario(raw: RawScenario, save: SaveData): AdabScenario {
  const npcId = raw.npcId as NpcId;
  const parentGuideId = raw.parentGuide === 'ayah' ? 'ayah' : 'ibu';

  return {
    id: raw.id as AdabId,
    title: hydrateText(raw.title, save),
    location: hydrateText(raw.location, save),
    locationKey: raw.locationKey as AdabScenario['locationKey'],
    adabPrinciple: hydrateText(raw.adabPrinciple, save),
    npcId,
    npcName: getNpcDisplayName(npcId, save),
    parentGuideId,
    parentGuideName: parentGuideId === 'ayah' ? save.parent.fatherCall : save.parent.motherCall,
    requiresReligion: Boolean(raw.requiresReligion),
    situationText: hydrateText(raw.situationText, save),
    choices: raw.choices.map((c) => ({
      id: c.id,
      icon: c.icon as AdabIconKey,
      label: hydrateText(c.label, save),
      shortSpeech: hydrateText(c.shortSpeech, save),
      isGood: c.isGood,
      npcExpression: c.npcExpression as FacialExpression,
      npcReaction: hydrateText(c.npcReaction, save),
      empathyQuestion: hydrateText(c.empathyQuestion, save),
      empathyExplanation: hydrateText(c.empathyExplanation, save),
    })),
  };
}

/**
 * Mengambil seluruh situasi adab yang aktif (13 situasi bila agama aktif,
 * atau 12 situasi bila aktivitas tempat ibadah dinonaktifkan oleh orang tua).
 */
export function getAllAdabScenarios(save: SaveData): AdabScenario[] {
  const religionActive = save.parent.religion !== 'nonaktif';
  return RAW_SCENARIOS.filter((s) => !s.requiresReligion || religionActive).map((s) =>
    hydrateScenario(s, save)
  );
}

export function getActiveAdabIds(save: SaveData): AdabId[] {
  return getAllAdabScenarios(save).map((s) => s.id);
}

export function getAdabScenario(id: AdabId, save: SaveData): AdabScenario {
  const found = RAW_SCENARIOS.find((s) => s.id === id) || RAW_SCENARIOS[0];
  return hydrateScenario(found, save);
}
