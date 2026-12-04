import {
  AlbumEntry,
  GrowthStageId,
  OutfitStyle,
  ProgressionState,
  RewardId,
  SaveData,
} from '../types/game';

export const MAX_TREE_LEVEL = 10;

export interface GrowthStageMeta {
  id: GrowthStageId;
  order: number;
  title: string;
  subtitle: string;
  requiredIlmuLevel: number;
  unlocksOutfit: OutfitStyle;
  outfitLabel: string;
  spriteScale: number;
  celebrationMessage: string;
}

export const GROWTH_STAGES: GrowthStageMeta[] = [
  {
    id: 'si_kecil',
    order: 0,
    title: 'Si Kecil',
    subtitle: 'Fase Fondasi (TK) · Penjelajah Cilik',
    requiredIlmuLevel: 0,
    unlocksOutfit: 'kasual',
    outfitLabel: 'Baju Ceria Si Kecil',
    spriteScale: 0.94,
    celebrationMessage: 'Petualanganmu di Desa Ceria dimulai!',
  },
  {
    id: 'kelas_1_2',
    order: 1,
    title: 'Kelas 1–2',
    subtitle: 'Fase A · Penguasaan Dasar Berhitung & Membaca',
    requiredIlmuLevel: 2,
    unlocksOutfit: 'seragam_sd',
    outfitLabel: 'Seragam SD Merah-Putih',
    spriteScale: 1.0,
    celebrationMessage:
      'Hore! Kamu tumbuh ke tahap Kelas 1–2 karena tekun menyelesaikan misi belajar dasar!',
  },
  {
    id: 'kelas_3_4',
    order: 2,
    title: 'Kelas 3–4',
    subtitle: 'Fase B · Makin Mahir & Percaya Diri',
    requiredIlmuLevel: 5,
    unlocksOutfit: 'batik_nusantara',
    outfitLabel: 'Baju Batik Nusantara Ceria',
    spriteScale: 1.06,
    celebrationMessage:
      'Luar biasa! Kamu naik ke tahap Kelas 3–4 dan membuka Baju Batik Nusantara Ceria!',
  },
  {
    id: 'kelas_5_6',
    order: 3,
    title: 'Kelas 5–6',
    subtitle: 'Fase C · Teladan & Penjelajah Hebat',
    requiredIlmuLevel: 8,
    unlocksOutfit: 'pramuka_hebat',
    outfitLabel: 'Seragam Pramuka Penjelajah',
    spriteScale: 1.12,
    celebrationMessage:
      'Sungguh membanggakan! Kamu mencapai tahap Kelas 5–6 dan membuka Seragam Pramuka Penjelajah!',
  },
];

export const OUTFIT_META: Record<OutfitStyle, { label: string; description: string }> = {
  kasual: {
    label: 'Baju Ceria',
    description: 'Baju santai penuh warna untuk bermain di desa',
  },
  seragam_sd: {
    label: 'Seragam Merah-Putih',
    description: 'Seragam SD kebanggaan anak Indonesia',
  },
  batik_nusantara: {
    label: 'Batik Nusantara',
    description: 'Terbuka saat mencapai tahap tumbuh Kelas 3–4',
  },
  pramuka_hebat: {
    label: 'Pramuka Penjelajah',
    description: 'Terbuka saat mencapai tahap tumbuh Kelas 5–6',
  },
};

export interface RewardMeta {
  id: RewardId;
  title: string;
  emoji: string;
  shortBenefit: string;
  unlockConditionText: string;
  locationHint: string;
  checkUnlocked: (ilmuLevel: number, kebaikanLevel: number) => boolean;
}

export const REWARDS_LIST: RewardMeta[] = [
  {
    id: 'dekorasi_kamar',
    title: 'Dekorasi Kamar Ceria',
    emoji: '🎏',
    shortBenefit: 'Bendera warna-warni & hiasan bintang muncul di kamarmu!',
    unlockConditionText: 'Terbuka saat Pohon Kebaikan Lv.1 atau total Lv.2',
    locationHint: 'Dalam Rumah',
    checkUnlocked: (ilmu, kebaikan) => kebaikan >= 1 || ilmu + kebaikan >= 2,
  },
  {
    id: 'rak_buku_kamar',
    title: 'Rak Buku Kamar',
    emoji: '📚',
    shortBenefit: 'Rak buku pribadi di kamar tidur — bisa langsung membaca cerita!',
    unlockConditionText: 'Terbuka saat Pohon Ilmu mencapai Tingkat 2',
    locationHint: 'Dalam Rumah',
    checkUnlocked: (ilmu) => ilmu >= 2,
  },
  {
    id: 'hewan_peliharaan',
    title: 'Kucing Peliharaan (Mochi)',
    emoji: '🐱',
    shortBenefit: 'Mochi si kucing manis ikut menemanimu berjalan keliling desa!',
    unlockConditionText: 'Terbuka saat Pohon Kebaikan mencapai Tingkat 3',
    locationHint: 'Halaman Rumah (mengikutimu)',
    checkUnlocked: (_ilmu, kebaikan) => kebaikan >= 3,
  },
  {
    id: 'sepeda',
    title: 'Sepeda Desa Ceria',
    emoji: '🚲',
    shortBenefit: 'Bisa dikayuh supaya berjalan jauh lebih cepat keliling desa!',
    unlockConditionText: 'Terbuka saat Pohon Ilmu Lv.3 atau total Lv.5',
    locationHint: 'Bisa dipakai kapan saja dari HUD / Album',
    checkUnlocked: (ilmu, kebaikan) => ilmu >= 3 || ilmu + kebaikan >= 5,
  },
  {
    id: 'kebun_sendiri',
    title: 'Kebun Sendiri di Halaman',
    emoji: '🍓',
    shortBenefit: 'Petak kebun stroberi & bunga pribadimu tumbuh di halaman rumah!',
    unlockConditionText: 'Terbuka saat Pohon Ilmu Lv.4 & Pohon Kebaikan Lv.3 (atau total Lv.7)',
    locationHint: 'Halaman Rumah',
    checkUnlocked: (ilmu, kebaikan) => (ilmu >= 4 && kebaikan >= 3) || ilmu + kebaikan >= 7,
  },
];

export function getGrowthStageMeta(id: GrowthStageId): GrowthStageMeta {
  return GROWTH_STAGES.find((s) => s.id === id) || GROWTH_STAGES[0];
}

export function getRewardMeta(id: RewardId): RewardMeta {
  return REWARDS_LIST.find((r) => r.id === id) || REWARDS_LIST[0];
}

export interface ProgressionEvalResult {
  nextProgression: ProgressionState;
  newlyUnlockedStage: GrowthStageMeta | null;
  newlyUnlockedRewards: RewardMeta[];
}

/**
 * Mengevaluasi tahap tumbuh karakter & hadiah terbuka secara monotonik
 * (progres TIDAK PERNAH berkurang) serta mencatat linimasa Album Tumbuhku.
 */
export function evaluateProgression(
  save: SaveData,
  newEntry?: Omit<AlbumEntry, 'id' | 'timestamp'>
): ProgressionEvalResult {
  const prev = save.progression;
  const ilmu = save.trees.ilmuLevel;
  const kebaikan = save.trees.kebaikanLevel;

  const unlockedStages = new Set<GrowthStageId>(prev.unlockedStages);
  const unlockedOutfits = new Set<OutfitStyle>(prev.unlockedOutfits);
  const unlockedRewards = new Set<RewardId>(prev.unlockedRewards);
  const entries: AlbumEntry[] = [...prev.albumEntries];

  const pushEntry = (e: Omit<AlbumEntry, 'id' | 'timestamp'>) => {
    entries.unshift({
      ...e,
      id: `alb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    });
  };

  if (newEntry) {
    pushEntry(newEntry);
  }

  let highestStage: GrowthStageId = prev.growthStage;
  let highestOrder = getGrowthStageMeta(prev.growthStage).order;
  let newlyUnlockedStage: GrowthStageMeta | null = null;

  for (const st of GROWTH_STAGES) {
    if (ilmu >= st.requiredIlmuLevel) {
      if (!unlockedStages.has(st.id)) {
        unlockedStages.add(st.id);
        unlockedOutfits.add(st.unlocksOutfit);
        if (st.order > highestOrder) {
          newlyUnlockedStage = st;
        }
        pushEntry({
          dayNumber: save.session.dayNumber,
          category: 'tumbuh',
          title: `Naik Tahap Tumbuh: ${st.title}!`,
          detail: `Terbuka baju baru: ${st.outfitLabel}.`,
        });
      }
      if (st.order >= highestOrder) {
        highestOrder = st.order;
        highestStage = st.id;
      }
    }
  }

  const newlyUnlockedRewards: RewardMeta[] = [];
  for (const rw of REWARDS_LIST) {
    if (!unlockedRewards.has(rw.id) && rw.checkUnlocked(ilmu, kebaikan)) {
      unlockedRewards.add(rw.id);
      newlyUnlockedRewards.push(rw);
      pushEntry({
        dayNumber: save.session.dayNumber,
        category: 'hadiah',
        title: `Hadiah Terbuka: ${rw.title}`,
        detail: rw.shortBenefit,
      });
    }
  }

  return {
    nextProgression: {
      growthStage: highestStage,
      unlockedStages: Array.from(unlockedStages),
      unlockedOutfits: Array.from(unlockedOutfits),
      unlockedRewards: Array.from(unlockedRewards),
      ridingBike: prev.ridingBike,
      albumEntries: entries.slice(0, 60),
    },
    newlyUnlockedStage,
    newlyUnlockedRewards,
  };
}
