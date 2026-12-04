import { ModelDef, BUILDINGS, PROPS, ROADS } from '../assets3d';

export const WORLD_SIZE = 80;
export const WORLD_HALF = WORLD_SIZE / 2; // 40m -> x, z in [-40, 40]
export const PLAYABLE_BOUND = WORLD_HALF - 1.0; // 39m inner boundary

export type QuickTravelKey =
  | 'rumah'
  | 'halaman'
  | 'sekolah'
  | 'taman'
  | 'pasar'
  | 'kebun'
  | 'perpustakaan'
  | 'ibadah';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface BoxColliderDef {
  id: string;
  /** Center X in world meters */
  x: number;
  /** Center Z in world meters */
  z: number;
  /** Full width along X */
  sizeX: number;
  /** Full height along Y */
  sizeY: number;
  /** Full depth along Z */
  sizeZ: number;
  /** Whether the third-person camera should collide against this box */
  blocksCamera?: boolean;
}

export interface BuildingPlacement {
  id: string;
  label: string;
  model: ModelDef;
  position: [number, number, number];
  rotationY: number;
  collider: [number, number, number]; // [sizeX, sizeY, sizeZ]
  colliderOffset?: [number, number, number];
  fallbackColor: string;
  roofColor: string;
  special?: 'sekolah' | 'posRonda';
}

export interface PropPlacement {
  id: string;
  model: ModelDef;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  collider?: [number, number, number]; // optional solid box collider [sizeX, sizeY, sizeZ]
  fallbackColor?: string;
  special?: 'ayunan' | 'jungkatJungkit' | 'lampuJalan';
}

export interface RoadPlacement {
  id: string;
  model: ModelDef;
  position: [number, number, number];
  rotationY?: number;
  widthFallback?: number;
  depthFallback?: number;
  isZebra?: boolean;
  isPath?: boolean;
}

/**
 * Titik spawn & tujuan cepat (mengikuti orientasi peta 2D Desa Ceria):
 * Barat Laut = Rumah Dendi | Timur Laut = SDN Desa Ceria & Balai
 * Tengah = Jalan Utama, Pos Ronda & Zebra Cross
 * Selatan = Taman & Lapangan Desa | Barat Daya = Kebun Desa
 * Timur = Warung & Pasar Desa | Tenggara = Perpustakaan Desa
 */
export const PLAYER_START_3D: [number, number, number] = [-23, 0.1, -9];

export const QUICK_TRAVEL_3D: Record<QuickTravelKey, [number, number, number]> = {
  rumah: [-23, 0.1, -13.5],
  halaman: [-23, 0.1, -9],
  sekolah: [11, 0.1, -11],
  taman: [0, 0.1, 14],
  pasar: [23, 0.1, 4],
  kebun: [-25, 0.1, 16],
  perpustakaan: [22, 0.1, 21],
  ibadah: [28, 0.1, -14],
};

/**
 * Semua bangunan utama di desa 80x80m dengan collider kotak solid.
 */
export const VILLAGE_BUILDINGS: BuildingPlacement[] = [
  {
    id: 'rumah_dendi',
    label: 'Rumah Dendi',
    model: BUILDINGS.rumahDendi,
    position: [-23, 0, -23],
    rotationY: 0,
    collider: [10.5, 6, 8.5],
    fallbackColor: '#FDE68A',
    roofColor: '#DC2626',
  },
  {
    id: 'sekolah_sd',
    label: 'SDN Desa Ceria',
    model: BUILDINGS.sekolahSD,
    position: [11, 0, -25],
    rotationY: 0,
    collider: [15.5, 6.5, 8.5],
    fallbackColor: '#FEF9C3',
    roofColor: '#B91C1C',
    special: 'sekolah',
  },
  {
    id: 'balai_ibadah',
    label: 'Balai & Tempat Ibadah',
    model: BUILDINGS.rumahTetangga2,
    position: [31, 0, -24],
    rotationY: 0,
    collider: [9.5, 7.5, 8.5],
    fallbackColor: '#CCFBF1',
    roofColor: '#0F766E',
  },
  {
    id: 'pos_ronda',
    label: 'Pos Ronda Desa',
    model: BUILDINGS.posRonda,
    position: [-0.5, 0, -8.5],
    rotationY: 0,
    collider: [3.8, 3.4, 3.6],
    fallbackColor: '#D97706',
    roofColor: '#92400E',
    special: 'posRonda',
  },
  {
    id: 'warung_1',
    label: 'Warung Bu Sari',
    model: BUILDINGS.warung,
    position: [23.5, 0, -7.5],
    rotationY: 0,
    collider: [4.2, 2.8, 3.2],
    fallbackColor: '#FFEDD5',
    roofColor: '#EA580C',
  },
  {
    id: 'warung_2',
    label: 'Warung Jajanan',
    model: BUILDINGS.warung,
    position: [31, 0, -7.5],
    rotationY: 0,
    collider: [4.2, 2.8, 3.2],
    fallbackColor: '#FEF3C7',
    roofColor: '#D97706',
  },
  {
    id: 'pasar_desa',
    label: 'Pasar Desa Ceria',
    model: BUILDINGS.pasar,
    position: [30.5, 0, 5.5],
    rotationY: -Math.PI / 2,
    collider: [8.5, 4.5, 10.2],
    fallbackColor: '#FED7AA',
    roofColor: '#EA580C',
  },
  {
    id: 'perpustakaan_desa',
    label: 'Perpustakaan Desa',
    model: BUILDINGS.rumahTetangga1,
    position: [29, 0, 24],
    rotationY: -Math.PI / 2,
    collider: [9.5, 6.8, 8.5],
    fallbackColor: '#DBEAFE',
    roofColor: '#1D4ED8',
  },
  {
    id: 'kandang_ayam',
    label: 'Kandang Ayam Kebun',
    model: BUILDINGS.kandangAyam,
    position: [-33, 0, 29],
    rotationY: Math.PI / 4,
    collider: [3.2, 1.8, 2.6],
    fallbackColor: '#FDE68A',
    roofColor: '#B45309',
  },
];

/**
 * Jalan utama horizontal (z = 0), zebra cross (x = -4),
 * jalan penghubung ke Rumah, Sekolah, Taman, Kebun, dan Perpustakaan.
 */
export const VILLAGE_ROADS: RoadPlacement[] = [
  // Jalan utama timur-barat (z = 0, tiap segmen 6m)
  { id: 'road_main_w5', model: ROADS.lurus, position: [-34, 0, 0], rotationY: Math.PI / 2 },
  { id: 'road_main_w4', model: ROADS.pertigaan, position: [-28, 0, 0], rotationY: 0 }, // ke Kebun (selatan)
  { id: 'road_main_w3', model: ROADS.pertigaan, position: [-22, 0, 0], rotationY: Math.PI }, // ke Rumah (utara)
  { id: 'road_main_w2', model: ROADS.lurus, position: [-16, 0, 0], rotationY: Math.PI / 2 },
  { id: 'road_main_w1', model: ROADS.lurus, position: [-10, 0, 0], rotationY: Math.PI / 2 },
  { id: 'road_zebra', model: ROADS.zebraCross, position: [-4, 0, 0], rotationY: Math.PI / 2, isZebra: true },
  { id: 'road_main_e1', model: ROADS.pertigaan, position: [2, 0, 0], rotationY: 0 }, // ke Taman (selatan)
  { id: 'road_main_e2', model: ROADS.lurus, position: [8, 0, 0], rotationY: Math.PI / 2 },
  { id: 'road_main_e3', model: ROADS.pertigaan, position: [14, 0, 0], rotationY: Math.PI }, // ke Sekolah (utara)
  { id: 'road_main_e4', model: ROADS.pertigaan, position: [20, 0, 0], rotationY: 0 }, // ke Perpus/Pasar (selatan)

  // Jalan cabang menuju Taman Desa (x = 2, selatan)
  { id: 'road_taman_1', model: ROADS.lurus, position: [2, 0, 6], rotationY: 0 },

  // Jalan setapak menuju Rumah Dendi (x = -22, utara)
  { id: 'path_rumah_1', model: ROADS.setapak, position: [-22, 0, -5], rotationY: 0, isPath: true },
  { id: 'path_rumah_2', model: ROADS.setapak, position: [-22, 0, -10], rotationY: 0, isPath: true },
  { id: 'path_rumah_3', model: ROADS.setapak, position: [-22, 0, -15], rotationY: 0, isPath: true },

  // Jalan setapak menuju Sekolah (x = 14, utara)
  { id: 'path_sekolah_1', model: ROADS.setapak, position: [14, 0, -5], rotationY: 0, isPath: true },
  { id: 'path_sekolah_2', model: ROADS.setapak, position: [14, 0, -10], rotationY: 0, isPath: true },
  { id: 'path_sekolah_3', model: ROADS.setapak, position: [14, 0, -15], rotationY: 0, isPath: true },

  // Jalan setapak menuju Kebun Desa (x = -28, selatan)
  { id: 'path_kebun_1', model: ROADS.setapak, position: [-28, 0, 5], rotationY: 0, isPath: true },
  { id: 'path_kebun_2', model: ROADS.setapak, position: [-28, 0, 10], rotationY: 0, isPath: true },
  { id: 'path_kebun_3', model: ROADS.setapak, position: [-28, 0, 15], rotationY: 0, isPath: true },

  // Jalan setapak menuju Perpustakaan (x = 20, selatan)
  { id: 'path_perpus_1', model: ROADS.setapak, position: [20, 0, 6], rotationY: 0, isPath: true },
  { id: 'path_perpus_2', model: ROADS.setapak, position: [20, 0, 12], rotationY: 0, isPath: true },
  { id: 'path_perpus_3', model: ROADS.setapak, position: [20, 0, 18], rotationY: 0, isPath: true },
];

/**
 * Prop interaktif visual, taman bermain, kebun, lampu jalan, pohon & pagar desa.
 */
export const VILLAGE_PROPS: PropPlacement[] = [
  // Halaman Rumah Dendi
  { id: 'sumur_rumah', model: PROPS.sumur, position: [-32, 0, -17], rotationY: 0.4, collider: [1.8, 2.2, 1.8], fallbackColor: '#9CA3AF' },
  { id: 'bangku_rumah', model: PROPS.bangku, position: [-16, 0, -16.5], rotationY: 0, collider: [1.6, 0.9, 0.7], fallbackColor: '#B45309' },

  // Taman & Lapangan Desa (Selatan)
  { id: 'ayunan_taman', model: PROPS.ayunan, position: [-9, 0, 15], rotationY: 0.25, collider: [3.4, 2.6, 1.8], fallbackColor: '#EF4444', special: 'ayunan' },
  { id: 'jungkat_jungkit', model: PROPS.jungkatJungkit, position: [-2, 0, 21], rotationY: -0.2, collider: [3.2, 1.0, 0.9], fallbackColor: '#F59E0B', special: 'jungkatJungkit' },
  { id: 'bola_taman', model: PROPS.bola, position: [5.5, 0, 17], rotationY: 0, fallbackColor: '#FFFFFF' },
  { id: 'bangku_taman_1', model: PROPS.bangku, position: [8, 0, 12], rotationY: -0.4, collider: [1.6, 0.9, 0.7], fallbackColor: '#B45309' },
  { id: 'bangku_taman_2', model: PROPS.bangku, position: [-10, 0, 24], rotationY: 0.5, collider: [1.6, 0.9, 0.7], fallbackColor: '#B45309' },
  { id: 'tong_sampah_taman', model: PROPS.tempatSampah, position: [10.5, 0, 12], rotationY: 0, collider: [0.8, 1.0, 0.8], fallbackColor: '#16A34A' },
  { id: 'tong_sampah_sekolah', model: PROPS.tempatSampah, position: [3, 0, -13], rotationY: 0, collider: [0.8, 1.0, 0.8], fallbackColor: '#16A34A' },

  // Kebun Desa (Barat Daya)
  { id: 'ladang_1', model: PROPS.ladang, position: [-32, 0, 14], rotationY: 0, fallbackColor: '#78350F' },
  { id: 'ladang_2', model: PROPS.ladang, position: [-32, 0, 22], rotationY: 0, fallbackColor: '#78350F' },
  { id: 'ladang_3', model: PROPS.ladang, position: [-21, 0, 22], rotationY: 0, fallbackColor: '#78350F' },
  { id: 'jagung_1', model: PROPS.jagung, position: [-33.5, 0, 13], rotationY: 0.3, fallbackColor: '#16A34A' },
  { id: 'jagung_2', model: PROPS.jagung, position: [-31.5, 0, 13], rotationY: 1.2, fallbackColor: '#16A34A' },
  { id: 'jagung_3', model: PROPS.jagung, position: [-29.8, 0, 15], rotationY: 2.1, fallbackColor: '#16A34A' },
  { id: 'jagung_4', model: PROPS.jagung, position: [-33.2, 0, 21], rotationY: 0.8, fallbackColor: '#16A34A' },
  { id: 'wortel_1', model: PROPS.wortel, position: [-31, 0, 22.5], rotationY: 0, fallbackColor: '#F97316' },
  { id: 'wortel_2', model: PROPS.wortel, position: [-30, 0, 22.8], rotationY: 0.7, fallbackColor: '#F97316' },
  { id: 'wortel_3', model: PROPS.wortel, position: [-29.2, 0, 22.2], rotationY: 1.5, fallbackColor: '#F97316' },
  { id: 'tomat_1', model: PROPS.tomat, position: [-21.5, 0, 21.5], rotationY: 0.2, fallbackColor: '#DC2626' },
  { id: 'tomat_2', model: PROPS.tomat, position: [-20.2, 0, 22.4], rotationY: 1.4, fallbackColor: '#DC2626' },
  { id: 'tomat_3', model: PROPS.tomat, position: [-22.1, 0, 23.1], rotationY: 2.3, fallbackColor: '#DC2626' },

  // Lampu jalan desa (sepanjang jalan utama & taman)
  { id: 'lampu_1', model: PROPS.lampuJalan, position: [-16, 0, -4.5], rotationY: 0, collider: [0.5, 4.0, 0.5], fallbackColor: '#374151', special: 'lampuJalan' },
  { id: 'lampu_2', model: PROPS.lampuJalan, position: [-5, 0, -4.5], rotationY: 0, collider: [0.5, 4.0, 0.5], fallbackColor: '#374151', special: 'lampuJalan' },
  { id: 'lampu_3', model: PROPS.lampuJalan, position: [8, 0, -4.5], rotationY: 0, collider: [0.5, 4.0, 0.5], fallbackColor: '#374151', special: 'lampuJalan' },
  { id: 'lampu_4', model: PROPS.lampuJalan, position: [20, 0, -4.5], rotationY: 0, collider: [0.5, 4.0, 0.5], fallbackColor: '#374151', special: 'lampuJalan' },
  { id: 'lampu_5', model: PROPS.lampuJalan, position: [6, 0, 9.5], rotationY: Math.PI, collider: [0.5, 4.0, 0.5], fallbackColor: '#374151', special: 'lampuJalan' },
  { id: 'lampu_6', model: PROPS.lampuJalan, position: [-16, 0, 9.5], rotationY: Math.PI, collider: [0.5, 4.0, 0.5], fallbackColor: '#374151', special: 'lampuJalan' },

  // Pepohonan khas desa Indonesia (kelapa, pohon rindang, bambu, semak)
  { id: 'kelapa_1', model: PROPS.pohonKelapa, position: [-36, 0, -28], rotationY: 0.4, collider: [1.0, 6.5, 1.0], fallbackColor: '#15803D' },
  { id: 'kelapa_2', model: PROPS.pohonKelapa2, position: [-12, 0, -24], rotationY: 1.8, collider: [1.0, 6.0, 1.0], fallbackColor: '#15803D' },
  { id: 'kelapa_3', model: PROPS.pohonKelapa, position: [-36, 0, 6], rotationY: 2.5, collider: [1.0, 6.5, 1.0], fallbackColor: '#15803D' },
  { id: 'kelapa_4', model: PROPS.pohonKelapa2, position: [-15, 0, 31], rotationY: 0.9, collider: [1.0, 6.0, 1.0], fallbackColor: '#15803D' },
  { id: 'kelapa_5', model: PROPS.pohonKelapa, position: [14, 0, 29], rotationY: 3.1, collider: [1.0, 6.5, 1.0], fallbackColor: '#15803D' },
  { id: 'kelapa_6', model: PROPS.pohonKelapa2, position: [36, 0, -14], rotationY: 1.1, collider: [1.0, 6.0, 1.0], fallbackColor: '#15803D' },
  { id: 'kelapa_7', model: PROPS.pohonKelapa, position: [36, 0, 16], rotationY: 2.2, collider: [1.0, 6.5, 1.0], fallbackColor: '#15803D' },
  { id: 'kelapa_8', model: PROPS.pohonKelapa2, position: [2, 0, -32], rotationY: 0.3, collider: [1.0, 6.0, 1.0], fallbackColor: '#15803D' },

  { id: 'pohon_taman_1', model: PROPS.pohon2, position: [-14, 0, 11], rotationY: 0.5, collider: [1.2, 5.0, 1.2], fallbackColor: '#22C55E' },
  { id: 'pohon_taman_2', model: PROPS.pohon2, position: [13, 0, 22], rotationY: 2.1, collider: [1.2, 5.0, 1.2], fallbackColor: '#22C55E' },
  { id: 'pohon_sekolah_1', model: PROPS.pohon2, position: [2, 0, -21], rotationY: 1.4, collider: [1.2, 5.0, 1.2], fallbackColor: '#22C55E' },
  { id: 'pohon_perpus_1', model: PROPS.pohon2, position: [23, 0, 31], rotationY: 0.7, collider: [1.2, 5.0, 1.2], fallbackColor: '#22C55E' },

  // Rumpun bambu di tepi sawah & desa
  { id: 'bambu_1', model: PROPS.bambu, position: [-9, 0, -33], rotationY: 0.2, collider: [1.4, 4.0, 1.4], fallbackColor: '#4D7C0F' },
  { id: 'bambu_2', model: PROPS.bambu, position: [-5, 0, -34], rotationY: 1.7, collider: [1.4, 4.0, 1.4], fallbackColor: '#4D7C0F' },
  { id: 'bambu_3', model: PROPS.bambu, position: [-36, 0, -10], rotationY: 0.9, collider: [1.4, 4.0, 1.4], fallbackColor: '#4D7C0F' },
  { id: 'bambu_4', model: PROPS.bambu, position: [36, 0, 32], rotationY: 2.4, collider: [1.4, 4.0, 1.4], fallbackColor: '#4D7C0F' },

  // Semak & semak bunga
  { id: 'semak_1', model: PROPS.semakBunga, position: [-17, 0, -20], rotationY: 0.5, fallbackColor: '#22C55E' },
  { id: 'semak_2', model: PROPS.semakBunga, position: [-29, 0, -20], rotationY: 1.2, fallbackColor: '#22C55E' },
  { id: 'semak_3', model: PROPS.semak, position: [2, 0, -16], rotationY: 0.3, fallbackColor: '#16A34A' },
  { id: 'semak_4', model: PROPS.semakBunga, position: [19, 0, -16], rotationY: 2.0, fallbackColor: '#22C55E' },
  { id: 'semak_5', model: PROPS.semakBunga, position: [-12, 0, 19], rotationY: 0.8, fallbackColor: '#22C55E' },
  { id: 'semak_6', model: PROPS.semak, position: [11, 0, 16], rotationY: 1.5, fallbackColor: '#16A34A' },
  { id: 'semak_7', model: PROPS.semakBunga, position: [23, 0, 15], rotationY: 2.8, fallbackColor: '#22C55E' },
  { id: 'semak_8', model: PROPS.semak, position: [-19, 0, 13], rotationY: 0.4, fallbackColor: '#16A34A' },

  // Batu dekoratif
  { id: 'batu_1', model: PROPS.batu, position: [-10, 0, -17], rotationY: 0.7, collider: [1.1, 0.8, 1.0], fallbackColor: '#94A3B8' },
  { id: 'batu_2', model: PROPS.batu, position: [15, 0, 27], rotationY: 2.1, collider: [1.1, 0.8, 1.0], fallbackColor: '#94A3B8' },
];

/**
 * Posisi Pohon Ilmu & Pohon Kebaikan di Halaman Rumah Dendi (tumbuh sesuai level progres).
 */
export const PROGRESS_TREES = {
  ilmu: { id: 'pohon_ilmu', position: [-30, 0, -11] as [number, number, number] },
  kebaikan: { id: 'pohon_kebaikan', position: [-16, 0, -11] as [number, number, number] },
};

/**
 * Pagar pembatas alami di tepi 80x80m agar visual batas desa jelas.
 */
export interface FenceSegment {
  id: string;
  position: [number, number, number];
  rotationY: number;
}

export const PERIMETER_FENCES: FenceSegment[] = (() => {
  const segs: FenceSegment[] = [];
  const step = 4;
  const edge = 38.5;
  for (let i = -36; i <= 36; i += step) {
    segs.push({ id: `fence_n_${i}`, position: [i, 0, -edge], rotationY: 0 });
    segs.push({ id: `fence_s_${i}`, position: [i, 0, edge], rotationY: Math.PI });
    segs.push({ id: `fence_w_${i}`, position: [-edge, 0, i], rotationY: Math.PI / 2 });
    segs.push({ id: `fence_e_${i}`, position: [edge, 0, i], rotationY: -Math.PI / 2 });
  }
  return segs;
})();

/**
 * Daftar semua kotak collider bangunan (dipakai juga oleh kamera agar tidak menembus bangunan).
 */
export const CAMERA_OCCLUDER_BOXES: BoxColliderDef[] = VILLAGE_BUILDINGS.map((b) => ({
  id: b.id,
  x: b.position[0] + (b.colliderOffset?.[0] ?? 0),
  z: b.position[2] + (b.colliderOffset?.[2] ?? 0),
  sizeX: b.collider[0],
  sizeY: b.collider[1],
  sizeZ: b.collider[2],
  blocksCamera: true,
}));

/**
 * Cek apakah titik (x, z) berada di area bangunan atau jalan (untuk penempatan rumput & bunga).
 */
export function isClearForFoliage(x: number, z: number): boolean {
  // Hindari tepi pagar
  if (Math.abs(x) > 36.5 || Math.abs(z) > 36.5) return false;
  // Hindari jalan utama z in [-4.5, 4.5]
  if (z >= -4.5 && z <= 4.5 && x >= -37 && x <= 25) return false;
  // Hindari jalan cabang
  if (x >= -1.5 && x <= 5.5 && z >= 0 && z <= 11) return false; // ke taman
  if (x >= -24 && x <= -20 && z >= -18 && z <= 0) return false; // ke rumah
  if (x >= 12 && x <= 16 && z >= -18 && z <= 0) return false; // ke sekolah
  if (x >= -30 && x <= -26 && z >= 0 && z <= 19) return false; // ke kebun
  if (x >= 18 && x <= 22 && z >= 0 && z <= 22) return false; // ke perpus
  // Hindari halaman sekolah & pasar berubin
  if (x >= 3 && x <= 19 && z >= -19 && z <= -7) return false;
  if (x >= 20 && x <= 37 && z >= -10 && z <= 12) return false;
  // Hindari petak tanah kebun
  if (x >= -36 && x <= -18 && z >= 11 && z <= 27) return false;
  // Hindari semua bangunan dengan margin 2m
  for (const b of VILLAGE_BUILDINGS) {
    const halfX = b.collider[0] / 2 + 2.0;
    const halfZ = b.collider[2] / 2 + 2.0;
    if (Math.abs(x - b.position[0]) < halfX && Math.abs(z - b.position[2]) < halfZ) {
      return false;
    }
  }
  // Hindari titik spawn Dendi
  if (Math.hypot(x - PLAYER_START_3D[0], z - PLAYER_START_3D[2]) < 2.5) return false;
  return true;
}

/**
 * Menentukan nama zona desa dari koordinat 3D (x, z) untuk bilah HUD atas.
 */
export function getZoneName3D(x: number, z: number): string {
  if (x >= -35 && x <= -12 && z >= -32 && z <= -5) return 'Halaman Rumah Dendi';
  if (x >= 2 && x <= 22 && z >= -32 && z <= -5) return 'SDN Desa Ceria';
  if (x >= 24 && x <= 38 && z >= -32 && z <= -12) return 'Tempat Ibadah Desa';
  if (x >= -4 && x <= 3 && z >= -12 && z <= -4) return 'Pos Ronda Desa';
  if (x >= 19 && x <= 38 && z >= -11 && z <= 12) return 'Warung & Pasar Desa';
  if (x >= -38 && x <= -18 && z >= 8 && z <= 35) return 'Kebun Desa';
  if (x >= 20 && x <= 38 && z >= 16 && z <= 34) return 'Perpustakaan Desa';
  if (x >= -17 && x <= 17 && z >= 7 && z <= 33) return 'Taman & Lapangan Desa';
  if (x >= -7 && x <= -1 && z >= -4 && z <= 4) return 'Zebra Cross Desa';
  return 'Jalan Desa Ceria';
}
