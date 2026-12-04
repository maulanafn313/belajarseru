import { CHARACTERS, FRIENDS, INTERIOR, ModelDef } from '../assets3d';
import { getNpcDisplayName } from '../data/npcs';
import {
  InteractableInfo,
  NpcId,
  RELIGION_META,
  SaveData,
} from '../types/game';
import { PROGRESS_TREES } from './villageLayout';

export interface NpcPlacement3D {
  npcId: NpcId;
  model: ModelDef;
  position: [number, number, number];
  defaultYaw: number;
  accentHex: string;
}

export interface WorldObject3D {
  id: string;
  objectType: NonNullable<InteractableInfo['objectType']>;
  defaultLabel: string;
  position: [number, number, number];
  rotationY?: number;
  interactRadius: number;
  /** Optional GLB model to render at this spot (if not already rendered by VILLAGE_PROPS) */
  model?: ModelDef;
  /** Optional simple low-poly procedural visual variant */
  visualKind?:
    | 'none'
    | 'mainan_tk'
    | 'bekal'
    | 'dompet'
    | 'olahraga'
    | 'meja_pasar'
    | 'antrean'
    | 'keranjang_kebun'
    | 'tempat_ibadah'
    | 'kebun_sendiri';
  collider?: [number, number, number];
  labelHeight: number;
  requiresReward?: 'rak_buku_kamar' | 'kebun_sendiri';
}

export interface ActiveInteractable3D {
  info: InteractableInfo;
  x: number;
  z: number;
  radius: number;
  hasMission: boolean;
}

/**
 * 13 NPC Desa Ceria 3D (12 NPC 2D asli + Yohana di Taman Desa).
 * Semua URL, tinggi, dan nama animasi diambil langsung dari src/assets3d.ts.
 */
export const VILLAGE_NPCS_3D: NpcPlacement3D[] = [
  // Halaman & Teras Rumah Dendi (Barat Laut)
  {
    npcId: 'ayah',
    model: CHARACTERS.papa,
    position: [-20.2, 0, -12.5],
    defaultYaw: -0.45,
    accentHex: '#2563EB',
  },
  {
    npcId: 'ibu',
    model: CHARACTERS.mama,
    position: [-24.4, 0, -16.8],
    defaultYaw: 0.25,
    accentHex: '#16A34A',
  },
  // SDN Desa Ceria (Timur Laut)
  {
    npcId: 'guru',
    model: CHARACTERS.buGuru,
    position: [11, 0, -17.5],
    defaultYaw: 0,
    accentHex: '#D97706',
  },
  // Zebra Cross & Pos Ronda (Tengah)
  {
    npcId: 'pak_budi',
    model: CHARACTERS.pakBudi,
    position: [-3.2, 0, -4.4],
    defaultYaw: 0,
    accentHex: '#D97706',
  },
  {
    npcId: 'mbah_wiro',
    model: CHARACTERS.mbahWiro,
    position: [2.4, 0, -8.2],
    defaultYaw: -0.3,
    accentHex: '#92400E',
  },
  // Warung & Pasar Desa (Timur)
  {
    npcId: 'bu_warung',
    model: CHARACTERS.penjual,
    position: [24.2, 0, -2.5],
    defaultYaw: -Math.PI / 2,
    accentHex: '#EA580C',
  },
  // Kebun Desa (Barat Daya)
  {
    npcId: 'pak_tani',
    model: CHARACTERS.petani,
    position: [-25.5, 0, 17.5],
    defaultYaw: 0.5,
    accentHex: '#15803D',
  },
  // Perpustakaan Desa (Tenggara)
  {
    npcId: 'kak_pustaka',
    model: CHARACTERS.tetanggaWanita,
    position: [22.6, 0, 23.2],
    defaultYaw: -Math.PI / 2,
    accentHex: '#2563EB',
  },
  // Taman & Lapangan Desa (Selatan) — Teman-teman Nusantara + Yohana
  {
    npcId: 'raka',
    model: FRIENDS.raka,
    position: [3.6, 0, 16.5],
    defaultYaw: -0.4,
    accentHex: '#1E4FD8',
  },
  {
    npcId: 'sari',
    model: FRIENDS.sari,
    position: [8.8, 0, 14.8],
    defaultYaw: -0.7,
    accentHex: '#D946EF',
  },
  {
    npcId: 'ucok',
    model: FRIENDS.ucok,
    position: [-6.5, 0, 15.6],
    defaultYaw: 0.5,
    accentHex: '#F97316',
  },
  {
    npcId: 'made',
    model: FRIENDS.made,
    position: [-15.2, 0, 15.5],
    defaultYaw: 0.9,
    accentHex: '#10B981',
  },
  {
    npcId: 'yohana',
    model: FRIENDS.yohana,
    position: [-0.4, 0, 18.4],
    defaultYaw: 0.15,
    accentHex: '#EAB308',
  },
];

/**
 * Seluruh objek interaktif dari game 2D yang dipetakan ke dunia 3D
 * agar 100% misi belajar, 7 kebiasaan, 13 adab, pohon progres, dan hadiah terbuka bisa dimainkan.
 */
export const VILLAGE_OBJECTS_3D: WorldObject3D[] = [
  // Area Rumah Dendi
  {
    id: 'obj_kasur',
    objectType: 'kasur',
    defaultLabel: 'Kasur Tidur',
    position: [-27.2, 0, -17.5],
    rotationY: 0,
    interactRadius: 2.0,
    model: INTERIOR.kasur,
    collider: [1.3, 0.7, 2.0],
    labelHeight: 1.35,
  },
  {
    id: 'obj_meja_makan',
    objectType: 'meja_makan',
    defaultLabel: 'Sarapan Isi Piringku',
    position: [-20.0, 0, -17.5],
    rotationY: 0,
    interactRadius: 2.0,
    model: INTERIOR.meja,
    collider: [1.5, 0.85, 1.1],
    labelHeight: 1.45,
  },
  {
    id: 'obj_mainan_tk',
    objectType: 'mainan_tk',
    defaultLabel: 'Mainan Warna & Bentuk',
    position: [-27.5, 0, -13.2],
    rotationY: 0.3,
    interactRadius: 2.0,
    model: INTERIOR.mejaBelajar,
    visualKind: 'mainan_tk',
    collider: [1.3, 0.85, 0.9],
    labelHeight: 1.55,
  },
  {
    id: 'obj_pohon_ilmu',
    objectType: 'pohon_ilmu',
    defaultLabel: 'Pohon Ilmu',
    position: PROGRESS_TREES.ilmu.position,
    interactRadius: 2.4,
    visualKind: 'none',
    labelHeight: 3.1,
  },
  {
    id: 'obj_pohon_kebaikan',
    objectType: 'pohon_kebaikan',
    defaultLabel: 'Pohon Kebaikan',
    position: PROGRESS_TREES.kebaikan.position,
    interactRadius: 2.4,
    visualKind: 'none',
    labelHeight: 3.1,
  },

  // Area Sekolah & Jalan Utama
  {
    id: 'obj_bekal_sekolah',
    objectType: 'bekal_sekolah',
    defaultLabel: 'Berbagi Bekal',
    position: [6.5, 0, -14.2],
    interactRadius: 2.0,
    visualKind: 'bekal',
    collider: [1.0, 0.7, 0.8],
    labelHeight: 1.45,
  },
  {
    id: 'obj_dompet_jatuh',
    objectType: 'dompet_jatuh',
    defaultLabel: 'Dompet Terjatuh',
    position: [17.2, 0, -2.2],
    interactRadius: 2.0,
    visualKind: 'dompet',
    labelHeight: 1.15,
  },

  // Area Taman & Lapangan Desa
  {
    id: 'obj_ayunan_taman',
    objectType: 'ayunan_taman',
    defaultLabel: 'Ayunan Taman',
    position: [-9, 0, 15],
    interactRadius: 2.6,
    visualKind: 'none', // Sudah dirender di VILLAGE_PROPS
    labelHeight: 2.9,
  },
  {
    id: 'obj_bola_raka',
    objectType: 'bola_raka',
    defaultLabel: 'Bola Raka',
    position: [5.5, 0, 17],
    interactRadius: 2.0,
    visualKind: 'none', // Sudah dirender di VILLAGE_PROPS
    labelHeight: 1.15,
  },
  {
    id: 'obj_tong_sampah',
    objectType: 'tong_sampah',
    defaultLabel: 'Buang Sampah',
    position: [10.5, 0, 12],
    interactRadius: 2.0,
    visualKind: 'none', // Sudah dirender di VILLAGE_PROPS
    labelHeight: 1.7,
  },
  {
    id: 'obj_alat_olahraga',
    objectType: 'alat_olahraga',
    defaultLabel: 'Olahraga Ceria',
    position: [4.5, 0, 23.2],
    interactRadius: 2.2,
    visualKind: 'olahraga',
    labelHeight: 1.35,
  },

  // Area Warung & Pasar Desa
  {
    id: 'obj_meja_pasar',
    objectType: 'meja_pasar',
    defaultLabel: 'Belanja di Pasar',
    position: [24.2, 0, 5.2],
    interactRadius: 2.1,
    visualKind: 'meja_pasar',
    collider: [1.5, 0.9, 1.0],
    labelHeight: 1.6,
  },
  {
    id: 'obj_antrean_pasar',
    objectType: 'antrean_pasar',
    defaultLabel: 'Antre di Warung',
    position: [27.2, 0, -4.6],
    interactRadius: 2.0,
    visualKind: 'antrean',
    labelHeight: 1.5,
  },

  // Area Kebun Desa
  {
    id: 'obj_keranjang_kebun',
    objectType: 'keranjang_kebun',
    defaultLabel: 'Panen Kebun',
    position: [-27.2, 0, 20.2],
    interactRadius: 2.1,
    visualKind: 'keranjang_kebun',
    collider: [1.0, 0.8, 1.0],
    labelHeight: 1.45,
  },

  // Area Perpustakaan Desa
  {
    id: 'obj_rak_buku',
    objectType: 'rak_buku',
    defaultLabel: 'Rak Buku Cerita',
    position: [23.2, 0, 26.8],
    rotationY: -Math.PI / 2,
    interactRadius: 2.1,
    model: INTERIOR.rakBuku,
    collider: [1.2, 1.8, 0.6],
    labelHeight: 2.3,
  },
  {
    id: 'obj_buku_jatuh',
    objectType: 'buku_jatuh',
    defaultLabel: 'Buku Terjatuh',
    position: [21.2, 0, 20.5],
    rotationY: 0.6,
    interactRadius: 2.0,
    model: INTERIOR.buku,
    labelHeight: 1.1,
  },

  // Area Tempat Ibadah / Balai Desa
  {
    id: 'obj_tempat_ibadah',
    objectType: 'tempat_ibadah',
    defaultLabel: 'Tempat Ibadah',
    position: [30.2, 0, -17.5],
    interactRadius: 2.2,
    visualKind: 'tempat_ibadah',
    labelHeight: 1.6,
  },

  // Hadiah Terbuka Tahap 4 (muncul di sekitar Rumah Dendi jika sudah terbuka)
  {
    id: 'obj_rak_buku_kamar',
    objectType: 'rak_buku_kamar',
    defaultLabel: 'Rak Buku Kamar',
    position: [-29.0, 0, -16.8],
    rotationY: 0.4,
    interactRadius: 2.0,
    model: INTERIOR.rakBuku,
    collider: [1.1, 1.8, 0.6],
    labelHeight: 2.25,
    requiresReward: 'rak_buku_kamar',
  },
  {
    id: 'obj_kebun_sendiri',
    objectType: 'kebun_sendiri',
    defaultLabel: 'Kebun Sendiri',
    position: [-33.0, 0, -13.0],
    interactRadius: 2.2,
    visualKind: 'kebun_sendiri',
    labelHeight: 1.4,
    requiresReward: 'kebun_sendiri',
  },
];

/**
 * Slot teman kunjungan asinkron di Taman Desa (Tahap 6) dalam koordinat 3D.
 */
export const FRIEND_PARK_SLOTS_3D: Array<[number, number, number]> = [
  [-5.0, 0, 24.5],
  [0.5, 0, 25.0],
  [8.5, 0, 21.5],
  [11.5, 0, 18.0],
  [-12.0, 0, 21.5],
  [-1.5, 0, 12.8],
];

/**
 * Menentukan apakah NPC mempunyai tanda misi "!" (identik dengan logika 2D VillageScene.ts).
 */
export function npcHasMissionBadge(npcId: NpcId, save: SaveData): boolean {
  const doneMath = save.session.completedMissionsToday.includes('math_kelereng');
  const doneTk = save.session.completedMissionsToday.includes('tk_warna_bentuk');
  const donePasar = save.session.completedMissionsToday.includes('pasar_rupiah');
  const doneKebun = save.session.completedMissionsToday.includes('kebun_panen');
  const donePerpus = save.session.completedMissionsToday.includes('perpustakaan_baca');
  const doneSalam = save.session.completedAdabToday.includes('salam_rumah');
  const doneBola = save.session.completedAdabToday.includes('pinjam_bola');
  const hasDueReviews = save.reviewQueue.some((r) => r.dueDay <= save.session.dayNumber);
  const isMalam = save.session.timeOfDay === 'malam';
  const doneAdab = (id: string) => save.session.completedAdabToday.includes(id as never);
  const doneHabit = (id: string) => save.session.completedHabitsToday.includes(id as never);

  if (npcId === 'ibu') {
    return !doneSalam || !doneTk || !doneAdab('bantu_orangtua') || !doneHabit('makan_sehat') || isMalam;
  }
  if (npcId === 'raka') return (!doneBola || !doneMath) && !isMalam;
  if (npcId === 'ayah') return isMalam || hasDueReviews;
  if (npcId === 'guru') return (hasDueReviews || !doneAdab('berbagi_bekal')) && !isMalam;
  if (npcId === 'bu_warung') return (!donePasar || !doneAdab('antre_pasar')) && !isMalam;
  if (npcId === 'pak_tani') return !doneKebun && !isMalam;
  if (npcId === 'kak_pustaka') return (!donePerpus || !doneAdab('minta_maaf')) && !isMalam;
  if (npcId === 'mbah_wiro') return !doneAdab('hormati_lansia') && !isMalam;
  if (npcId === 'pak_budi') return !doneAdab('seberang_jalan') && !isMalam;
  if (npcId === 'ucok') return !doneAdab('bergantian_ayunan') && !isMalam;
  if (npcId === 'made') return !doneAdab('jenguk_teman') && !isMalam;
  if (npcId === 'sari') return !doneAdab('buang_sampah') && !isMalam;
  return false;
}

/**
 * Menentukan apakah objek interaktif mempunyai tanda misi "!" (identik dengan 2D VillageScene.ts).
 */
export function objectHasMissionBadge(
  objectType: NonNullable<InteractableInfo['objectType']>,
  save: SaveData
): boolean {
  const doneTk = save.session.completedMissionsToday.includes('tk_warna_bentuk');
  const donePasar = save.session.completedMissionsToday.includes('pasar_rupiah');
  const doneKebun = save.session.completedMissionsToday.includes('kebun_panen');
  const donePerpus = save.session.completedMissionsToday.includes('perpustakaan_baca');
  const doneBola = save.session.completedAdabToday.includes('pinjam_bola');
  const isMalam = save.session.timeOfDay === 'malam';
  const doneAdab = (id: string) => save.session.completedAdabToday.includes(id as never);
  const doneHabit = (id: string) => save.session.completedHabitsToday.includes(id as never);
  const religionActive = save.parent.religion !== 'nonaktif';

  switch (objectType) {
    case 'kasur':
      return isMalam || !doneHabit('bangun_pagi');
    case 'meja_makan':
      return (!doneHabit('makan_sehat') || !doneAdab('bantu_orangtua')) && !isMalam;
    case 'mainan_tk':
      return !doneTk && !isMalam;
    case 'bola_raka':
      return !doneBola && !isMalam;
    case 'meja_pasar':
      return !donePasar && !isMalam;
    case 'keranjang_kebun':
      return !doneKebun && !isMalam;
    case 'rak_buku':
      return !donePerpus && !isMalam;
    case 'dompet_jatuh':
      return !doneAdab('jujur_dompet') && !isMalam;
    case 'bekal_sekolah':
      return !doneAdab('berbagi_bekal') && !isMalam;
    case 'tong_sampah':
      return !doneAdab('buang_sampah') && !isMalam;
    case 'ayunan_taman':
      return !doneAdab('bergantian_ayunan') && !isMalam;
    case 'alat_olahraga':
      return !doneHabit('berolahraga') && !isMalam;
    case 'antrean_pasar':
      return !doneAdab('antre_pasar') && !isMalam;
    case 'buku_jatuh':
      return !doneAdab('minta_maaf') && !isMalam;
    case 'tempat_ibadah':
      return religionActive && (!doneAdab('sopan_ibadah') || !doneHabit('beribadah'));
    default:
      return false;
  }
}

/**
 * Membangun daftar lengkap seluruh target interaktif aktif (NPC + Objek + Teman Kunjungan)
 * untuk pengecekan jarak < 2m & peta 3D.
 */
export function buildActiveInteractables3D(save: SaveData): ActiveInteractable3D[] {
  const list: ActiveInteractable3D[] = [];
  const rewards = new Set(save.progression?.unlockedRewards || []);
  const relMeta = RELIGION_META[save.parent.religion];

  // 1. Semua NPC
  for (const npc of VILLAGE_NPCS_3D) {
    const hasMission = npcHasMissionBadge(npc.npcId, save);
    list.push({
      info: {
        id: `npc_${npc.npcId}`,
        kind: 'npc',
        label: getNpcDisplayName(npc.npcId, save),
        badge: hasMission ? '!' : '?',
        npcId: npc.npcId,
      },
      x: npc.position[0],
      z: npc.position[2],
      radius: 2.0,
      hasMission,
    });
  }

  // 2. Semua Objek Interaktif (termasuk hadiah terbuka)
  for (const obj of VILLAGE_OBJECTS_3D) {
    if (obj.requiresReward && !rewards.has(obj.requiresReward)) continue;
    const hasMission = objectHasMissionBadge(obj.objectType, save);
    const label = obj.objectType === 'tempat_ibadah' ? relMeta.placeName : obj.defaultLabel;
    list.push({
      info: {
        id: obj.id,
        kind: 'object',
        label,
        badge: hasMission ? '!' : '?',
        objectType: obj.objectType,
      },
      x: obj.position[0],
      z: obj.position[2],
      radius: obj.interactRadius,
      hasMission,
    });
  }

  // 3. Teman Kunjungan Asinkron (Tahap 6)
  const activeFriends = (save.social?.friends || [])
    .filter((f) => f.status === 'aktif')
    .slice(0, FRIEND_PARK_SLOTS_3D.length);
  activeFriends.forEach((friend, idx) => {
    const slot = FRIEND_PARK_SLOTS_3D[idx];
    const hasMission = save.session.timeOfDay !== 'malam';
    list.push({
      info: {
        id: `friend_visit_${friend.id}`,
        kind: 'friend',
        label: friend.profile.nickname,
        badge: hasMission ? '!' : '?',
        friendId: friend.id,
      },
      x: slot[0],
      z: slot[2],
      radius: 2.0,
      hasMission,
    });
  });

  return list;
}

/**
 * Memilih tujuan misi prioritas untuk Panah Penunjuk di tanah (Ground Arrow).
 */
export function getNextMissionTarget3D(
  save: SaveData
): { id: string; x: number; z: number; label: string } | null {
  const isMalam = save.session.timeOfDay === 'malam';
  const doneM = (id: string) => save.session.completedMissionsToday.includes(id as never);
  const doneA = (id: string) => save.session.completedAdabToday.includes(id as never);
  const doneH = (id: string) => save.session.completedHabitsToday.includes(id as never);
  const hasDueReviews = save.reviewQueue.some((r) => r.dueDay <= save.session.dayNumber);

  const pickNpc = (npcId: NpcId) => {
    const found = VILLAGE_NPCS_3D.find((n) => n.npcId === npcId);
    if (!found) return null;
    return {
      id: `npc_${npcId}`,
      x: found.position[0],
      z: found.position[2],
      label: getNpcDisplayName(npcId, save),
    };
  };

  const pickObj = (objectType: NonNullable<InteractableInfo['objectType']>) => {
    const found = VILLAGE_OBJECTS_3D.find((o) => o.objectType === objectType);
    if (!found) return null;
    return {
      id: found.id,
      x: found.position[0],
      z: found.position[2],
      label:
        objectType === 'tempat_ibadah'
          ? RELIGION_META[save.parent.religion].placeName
          : found.defaultLabel,
    };
  };

  if (isMalam) return pickObj('kasur');
  if (hasDueReviews) return pickNpc('guru');
  if (!doneA('salam_rumah')) return pickNpc('ibu');
  if (save.parent.grade === 'TK' && !doneM('tk_warna_bentuk')) return pickObj('mainan_tk');
  if (!doneH('makan_sehat')) return pickObj('meja_makan');
  if (!doneM('math_kelereng')) return pickNpc('raka');
  if (!doneM('pasar_rupiah')) return pickNpc('bu_warung');
  if (!doneM('kebun_panen')) return pickNpc('pak_tani');
  if (!doneM('perpustakaan_baca')) return pickNpc('kak_pustaka');
  if (!doneM('tk_warna_bentuk')) return pickObj('mainan_tk');

  // Lanjut arahkan ke situasi adab atau kebiasaan yang belum selesai hari ini
  if (!doneA('seberang_jalan')) return pickNpc('pak_budi');
  if (!doneA('hormati_lansia')) return pickNpc('mbah_wiro');
  if (!doneA('pinjam_bola')) return pickObj('bola_raka');
  if (!doneA('bergantian_ayunan')) return pickNpc('ucok');
  if (!doneA('buang_sampah')) return pickNpc('sari');
  if (!doneA('jenguk_teman')) return pickNpc('made');
  if (!doneA('antre_pasar')) return pickObj('antrean_pasar');
  if (!doneA('berbagi_bekal')) return pickObj('bekal_sekolah');
  if (!doneA('jujur_dompet')) return pickObj('dompet_jatuh');
  if (!doneA('minta_maaf')) return pickObj('buku_jatuh');
  if (!doneA('bantu_orangtua')) return pickNpc('ibu');
  if (save.parent.religion !== 'nonaktif' && (!doneA('sopan_ibadah') || !doneH('beribadah'))) {
    return pickObj('tempat_ibadah');
  }
  if (!doneH('berolahraga')) return pickObj('alat_olahraga');
  if (!doneH('bangun_pagi')) return pickObj('kasur');

  return null;
}
