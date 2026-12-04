export const TILE_SIZE = 48;
export const MAP_COLS = 44;
export const MAP_ROWS = 30;

/**
 * Jenis tile dasar di peta Desa Ceria.
 */
export const TILE = {
  GRASS: 0,
  ROAD: 1,
  WOOD_FLOOR: 2,
  HOUSE_WALL: 3,
  PORCH: 4,
  ZEBRA: 5,
  SAWAH: 6,
  PARK_GRASS: 7,
  SCHOOL_YARD: 8,
  SCHOOL_WALL: 9,
  MARKET_FLOOR: 10,
  GARDEN_SOIL: 11,
  LIBRARY_FLOOR: 12,
  LIBRARY_WALL: 13,
  WORSHIP_FLOOR: 14,
  WORSHIP_WALL: 15,
} as const;

export const SOLID_TILES = new Set<number>([
  TILE.HOUSE_WALL,
  TILE.SAWAH,
  TILE.SCHOOL_WALL,
  TILE.LIBRARY_WALL,
  TILE.WORSHIP_WALL,
]);

export function buildVillageGrid(): number[][] {
  const grid: number[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => TILE.GRASS)
  );

  const fill = (x1: number, y1: number, x2: number, y2: number, tile: number) => {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        if (y >= 0 && y < MAP_ROWS && x >= 0 && x < MAP_COLS) {
          grid[y][x] = tile;
        }
      }
    }
  };

  // Sawah hijau khas Indonesia di tepi barat, timur terjauh & utara tengah
  fill(0, 0, 1, MAP_ROWS - 1, TILE.SAWAH);
  fill(MAP_COLS - 2, 0, MAP_COLS - 1, MAP_ROWS - 1, TILE.SAWAH);
  fill(13, 1, 19, 6, TILE.SAWAH);

  // RUMAH KITA (Barat Laut: cols 3..11, rows 2..8 — posisi Tahap 1 tetap utuh)
  fill(3, 2, 11, 8, TILE.HOUSE_WALL);
  fill(4, 3, 10, 7, TILE.WOOD_FLOOR);
  fill(6, 8, 8, 9, TILE.PORCH);
  fill(6, 10, 8, 12, TILE.ROAD);

  // SEKOLAH SD MERAH-PUTIH (Timur Laut: cols 21..29, rows 2..7 — posisi Tahap 1 tetap utuh)
  fill(21, 2, 29, 7, TILE.SCHOOL_WALL);
  fill(21, 8, 29, 11, TILE.SCHOOL_YARD);
  fill(24, 12, 26, 12, TILE.ROAD);

  // JALAN DESA UTAMA (horizontal rows 13..14)
  fill(2, 13, 35, 14, TILE.ROAD);
  fill(14, 13, 15, 14, TILE.ZEBRA);

  // Jalan ke selatan menuju Taman & Lapangan
  fill(14, 15, 15, 17, TILE.ROAD);

  // TAMAN & LAPANGAN DESA (Selatan: cols 8..27, rows 16..22 — posisi Tahap 1 tetap utuh)
  fill(8, 16, 27, 22, TILE.PARK_GRASS);
  fill(14, 16, 15, 18, TILE.ROAD);

  // === LOKASI TAHAP 2 (tetap utuh) ===
  // 1. PASAR DESA (Timur: cols 32..40, rows 9..16)
  fill(32, 9, 40, 16, TILE.MARKET_FLOOR);

  // 2. KEBUN DESA (Barat Daya: cols 2..7, rows 17..26)
  fill(4, 15, 5, 17, TILE.ROAD);
  fill(2, 17, 7, 26, TILE.PARK_GRASS);
  fill(3, 19, 6, 25, TILE.GARDEN_SOIL);
  fill(4, 18, 5, 22, TILE.ROAD);

  // 3. PERPUSTAKAAN DESA (Tenggara: cols 31..40, rows 20..27)
  fill(34, 17, 36, 19, TILE.ROAD);
  fill(31, 20, 40, 27, TILE.LIBRARY_WALL);
  fill(32, 21, 39, 26, TILE.LIBRARY_FLOOR);
  fill(34, 20, 36, 20, TILE.PORCH);

  // === LOKASI BARU TAHAP 3: TEMPAT IBADAH DESA (Timur Laut: cols 32..40, rows 2..6) ===
  fill(32, 2, 40, 6, TILE.WORSHIP_WALL);
  fill(33, 3, 39, 5, TILE.WORSHIP_FLOOR);
  fill(35, 6, 37, 6, TILE.PORCH);
  fill(35, 7, 37, 8, TILE.ROAD);

  return grid;
}

export interface MapPropPlacement {
  id: string;
  texture: string;
  tileX: number;
  tileY: number;
  solid?: boolean;
  label?: string;
}

export const STATIC_PROPS: MapPropPlacement[] = [
  // Dekorasi dalam rumah (Tahap 1 + Tahap 3 Meja Makan Isi Piringku)
  { id: 'kasur_tidur', texture: 'prop_bed', tileX: 5, tileY: 4, solid: true, label: 'Kasur Tidur' },
  { id: 'meja_makan', texture: 'prop_dining_table', tileX: 7, tileY: 4, solid: true, label: 'Sarapan Isi Piringku' },
  { id: 'wastafel', texture: 'prop_sink', tileX: 9, tileY: 3, solid: true, label: 'Wastafel Gosok Gigi' },
  { id: 'mainan_tk', texture: 'prop_toys', tileX: 9, tileY: 6, solid: true, label: 'Mainan Warna & Bentuk' },

  // Dekorasi desa, sekolah & jalan (Tahap 1 + Tahap 3)
  { id: 'pos_ronda', texture: 'prop_pos_ronda', tileX: 18, tileY: 11, solid: true, label: 'Pos Ronda' },
  { id: 'bendera_sd', texture: 'prop_flag', tileX: 28, tileY: 9, solid: true, label: 'Tiang Bendera' },
  { id: 'bekal_sekolah', texture: 'prop_lunchbox', tileX: 22, tileY: 9, solid: true, label: 'Berbagi Bekal' },
  { id: 'dompet_jatuh', texture: 'prop_wallet', tileX: 30, tileY: 14, solid: false, label: 'Dompet Terjatuh' },

  // Dekorasi taman & olahraga (Tahap 1 + Tahap 3)
  { id: 'ayunan_taman', texture: 'prop_swing', tileX: 11, tileY: 18, solid: true, label: 'Ayunan Taman' },
  { id: 'bangku_1', texture: 'prop_bench', tileX: 20, tileY: 17, solid: true },
  { id: 'bangku_2', texture: 'prop_bench', tileX: 11, tileY: 21, solid: true },
  { id: 'bola_raka', texture: 'prop_ball', tileX: 17, tileY: 20, solid: false, label: 'Bola Raka' },
  { id: 'kelereng_raka', texture: 'prop_marbles', tileX: 15, tileY: 20, solid: false, label: 'Kelereng' },
  { id: 'tong_sampah', texture: 'prop_trash_bin', tileX: 20, tileY: 20, solid: true, label: 'Buang Sampah' },
  { id: 'alat_olahraga', texture: 'prop_sports_mat', tileX: 25, tileY: 19, solid: false, label: 'Olahraga Ceria' },

  // Pasar Desa (Tahap 2 + Tahap 3)
  { id: 'warung_1', texture: 'prop_warung', tileX: 35, tileY: 10, solid: true, label: 'Warung Desa' },
  { id: 'warung_2', texture: 'prop_warung', tileX: 39, tileY: 10, solid: true },
  { id: 'meja_pasar', texture: 'prop_market_basket', tileX: 34, tileY: 14, solid: true, label: 'Belanja di Pasar' },
  { id: 'antrean_pasar', texture: 'prop_queue_sign', tileX: 37, tileY: 12, solid: false, label: 'Antre di Warung' },
  { id: 'keranjang_pasar_2', texture: 'prop_market_basket', tileX: 39, tileY: 14, solid: true },

  // Kebun Desa (Tahap 2)
  { id: 'petak_kebun_1', texture: 'prop_garden_bed', tileX: 3, tileY: 20, solid: true },
  { id: 'petak_kebun_2', texture: 'prop_garden_bed', tileX: 3, tileY: 23, solid: true },
  { id: 'petak_kebun_3', texture: 'prop_garden_bed', tileX: 6, tileY: 24, solid: true },
  { id: 'keranjang_kebun', texture: 'prop_watering_can', tileX: 6, tileY: 20, solid: true, label: 'Panen Kebun' },

  // Perpustakaan Desa (Tahap 2 + Tahap 3)
  { id: 'rak_buku', texture: 'prop_bookshelf', tileX: 38, tileY: 22, solid: true, label: 'Rak Buku Cerita' },
  { id: 'rak_buku_2', texture: 'prop_bookshelf', tileX: 33, tileY: 22, solid: true },
  { id: 'meja_baca', texture: 'prop_reading_desk', tileX: 36, tileY: 25, solid: true },
  { id: 'buku_jatuh', texture: 'prop_dropped_books', tileX: 33, tileY: 25, solid: false, label: 'Buku Terjatuh' },

  // Tempat Ibadah Desa (Tahap 3)
  { id: 'tempat_ibadah', texture: 'prop_prayer_mat', tileX: 36, tileY: 4, solid: false, label: 'Berdoa & Tenang' },

  // Pohon kelapa & tanaman hijau desa
  { id: 'kelapa_1', texture: 'prop_palm', tileX: 3, tileY: 16, solid: true },
  { id: 'kelapa_2', texture: 'prop_palm', tileX: 7, tileY: 24, solid: true },
  { id: 'kelapa_3', texture: 'prop_palm', tileX: 29, tileY: 17, solid: true },
  { id: 'kelapa_4', texture: 'prop_palm', tileX: 29, tileY: 23, solid: true },
  { id: 'kelapa_5', texture: 'prop_palm', tileX: 12, tileY: 10, solid: true },
  { id: 'kelapa_6', texture: 'prop_palm', tileX: 20, tileY: 8, solid: true },
  { id: 'kelapa_7', texture: 'prop_palm', tileX: 41, tileY: 8, solid: true },

  // Bunga kamboja & semak ceria
  { id: 'bunga_1', texture: 'prop_flowers', tileX: 3, tileY: 11, solid: false },
  { id: 'bunga_2', texture: 'prop_flowers', tileX: 22, tileY: 11, solid: false },
  { id: 'bunga_3', texture: 'prop_flowers', tileX: 9, tileY: 17, solid: false },
  { id: 'bunga_4', texture: 'prop_flowers', tileX: 24, tileY: 20, solid: false },
  { id: 'bunga_5', texture: 'prop_flowers', tileX: 13, tileY: 21, solid: false },
  { id: 'bunga_6', texture: 'prop_flowers', tileX: 32, tileY: 18, solid: false },

  // Lampu jalan desa (menyala hangat saat malam)
  { id: 'lampu_1', texture: 'prop_lamp', tileX: 10, tileY: 12, solid: true },
  { id: 'lampu_2', texture: 'prop_lamp', tileX: 16, tileY: 12, solid: true },
  { id: 'lampu_3', texture: 'prop_lamp', tileX: 23, tileY: 12, solid: true },
  { id: 'lampu_4', texture: 'prop_lamp', tileX: 16, tileY: 16, solid: true },
  { id: 'lampu_5', texture: 'prop_lamp', tileX: 31, tileY: 12, solid: true },
  { id: 'lampu_6', texture: 'prop_lamp', tileX: 33, tileY: 19, solid: true },
];

export const SPECIAL_POSITIONS = {
  playerStart: { x: 7, y: 11 },
  pohonIlmu: { x: 4, y: 10 },
  pohonKebaikan: { x: 10, y: 10 },
  doorTriggerTiles: [
    { x: 6, y: 8 },
    { x: 7, y: 8 },
    { x: 8, y: 8 },
  ],
  zebraTriggerTiles: [
    { x: 14, y: 13 },
    { x: 15, y: 13 },
    { x: 14, y: 14 },
    { x: 15, y: 14 },
  ],
  quickTravel: {
    rumah: { x: 7, y: 6 },
    halaman: { x: 7, y: 11 },
    sekolah: { x: 25, y: 10 },
    taman: { x: 16, y: 18 },
    pasar: { x: 35, y: 14 },
    kebun: { x: 5, y: 19 },
    perpustakaan: { x: 35, y: 21 },
    ibadah: { x: 36, y: 5 },
  },
} as const;

export function getZoneName(tileX: number, tileY: number): string {
  if (tileX >= 3 && tileX <= 11 && tileY >= 2 && tileY <= 8) return 'Dalam Rumah';
  if (tileX >= 2 && tileX <= 12 && tileY >= 9 && tileY <= 12) return 'Halaman Rumah';
  if (tileX >= 21 && tileX <= 29 && tileY >= 2 && tileY <= 12) return 'Sekolah SD Desa Ceria';
  if (tileX >= 32 && tileX <= 40 && tileY >= 2 && tileY <= 7) return 'Tempat Ibadah Desa';
  if (tileX >= 32 && tileX <= 41 && tileY >= 9 && tileY <= 16) return 'Pasar Desa';
  if (tileX >= 2 && tileX <= 7 && tileY >= 17 && tileY <= 26) return 'Kebun Desa';
  if (tileX >= 31 && tileX <= 40 && tileY >= 20 && tileY <= 27) return 'Perpustakaan Desa';
  if (tileX >= 8 && tileX <= 27 && tileY >= 16 && tileY <= 22) return 'Taman & Lapangan Desa';
  return 'Jalan Desa Ceria';
}
