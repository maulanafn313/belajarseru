import Phaser from 'phaser';
import { CharacterConfig } from '../types/game';
import { TILE_SIZE } from './mapData';

const INK = 0x4a2c1d;

function hexToNum(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

/**
 * Membangkitkan semua tekstur 2D flat hangat bergaris tepi cokelat tua
 * jika sprite eksternal di /assets belum diunggah.
 */
export function generateVillageTextures(scene: Phaser.Scene): void {
  const S = TILE_SIZE;

  const makeTex = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
    if (scene.textures.exists(key)) return;
    const g = scene.add.graphics();
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  };

  // --- GROUND TILES ---
  makeTex('tile_grass', S, S, (g) => {
    g.fillStyle(0x86df6b, 1).fillRect(0, 0, S, S);
    g.fillStyle(0x6fd055, 1);
    g.fillCircle(10, 12, 3);
    g.fillCircle(34, 30, 3);
    g.fillRect(22, 14, 3, 6);
    g.fillRect(26, 16, 3, 4);
  });

  makeTex('tile_park_grass', S, S, (g) => {
    g.fillStyle(0x6bd968, 1).fillRect(0, 0, S, S);
    g.fillStyle(0x52c451, 1);
    g.fillRoundedRect(8, 10, 6, 3, 1);
    g.fillRoundedRect(30, 34, 7, 3, 1);
    g.fillStyle(0xfef08a, 0.7);
    g.fillCircle(36, 12, 2);
  });

  makeTex('tile_road', S, S, (g) => {
    g.fillStyle(0xf4dca8, 1).fillRect(0, 0, S, S);
    g.fillStyle(0xe7c582, 1);
    g.fillCircle(12, 16, 3);
    g.fillCircle(35, 28, 2.5);
    g.fillCircle(24, 40, 2);
  });

  makeTex('tile_zebra', S, S, (g) => {
    g.fillStyle(0x8e8378, 1).fillRect(0, 0, S, S);
    g.fillStyle(0xfff9ee, 1);
    for (let y = 5; y < S - 4; y += 11) {
      g.fillRoundedRect(4, y, S - 8, 6, 2);
    }
  });

  makeTex('tile_wood', S, S, (g) => {
    g.fillStyle(0xf2c98a, 1).fillRect(0, 0, S, S);
    g.lineStyle(1.5, 0xc79252, 0.7);
    g.lineBetween(0, 16, S, 16);
    g.lineBetween(0, 32, S, 32);
    g.lineBetween(24, 0, 24, 16);
    g.lineBetween(12, 16, 12, 32);
    g.lineBetween(36, 32, 36, 48);
  });

  makeTex('tile_porch', S, S, (g) => {
    g.fillStyle(0xf7dfb4, 1).fillRect(0, 0, S, S);
    g.lineStyle(2, 0xc99c62, 0.8);
    g.strokeRect(2, 2, S - 4, S - 4);
    g.fillStyle(0xe5b978, 1).fillRect(6, 20, S - 12, 6);
  });

  makeTex('tile_house_wall', S, S, (g) => {
    // Atap genteng terakota hangat
    g.fillStyle(0xd96b38, 1).fillRect(0, 0, S, S);
    g.fillStyle(0xc25425, 1);
    g.fillRect(0, 12, S, 5);
    g.fillRect(0, 28, S, 5);
    g.fillRect(0, 42, S, 6);
    g.lineStyle(2, INK, 0.5);
    g.strokeRect(1, 1, S - 2, S - 2);
  });

  makeTex('tile_school_yard', S, S, (g) => {
    g.fillStyle(0xfdf2d5, 1).fillRect(0, 0, S, S);
    g.lineStyle(1, 0xe7d3a6, 0.8);
    g.strokeRect(2, 2, S - 4, S - 4);
  });

  makeTex('tile_school_wall', S, S, (g) => {
    g.fillStyle(0xef4444, 1).fillRect(0, 0, S, S);
    g.fillStyle(0xfff9ee, 1).fillRect(0, 20, S, S - 20);
    g.lineStyle(2, INK, 0.45);
    g.lineBetween(0, 20, S, 20);
  });

  makeTex('tile_sawah', S, S, (g) => {
    g.fillStyle(0x5ec269, 1).fillRect(0, 0, S, S);
    g.fillStyle(0x74d4c0, 0.45).fillRect(3, 3, S - 6, S - 6);
    g.lineStyle(2, 0x2f8545, 0.85);
    for (let x = 10; x < S; x += 12) {
      g.lineBetween(x, 14, x - 3, 6);
      g.lineBetween(x, 14, x + 3, 6);
      g.lineBetween(x, 36, x - 3, 28);
      g.lineBetween(x, 36, x + 3, 28);
    }
  });

  makeTex('tile_market', S, S, (g) => {
    g.fillStyle(0xfef3c7, 1).fillRect(0, 0, S, S);
    g.fillStyle(0xfde68a, 1).fillRect(0, 0, S / 2, S / 2);
    g.fillRect(S / 2, S / 2, S / 2, S / 2);
    g.lineStyle(1, 0xd97706, 0.28);
    g.strokeRect(1, 1, S - 2, S - 2);
  });

  makeTex('tile_garden_soil', S, S, (g) => {
    g.fillStyle(0xb67b43, 1).fillRect(0, 0, S, S);
    g.lineStyle(2, 0x8c5828, 0.7);
    g.lineBetween(4, 12, S - 4, 12);
    g.lineBetween(4, 24, S - 4, 24);
    g.lineBetween(4, 36, S - 4, 36);
  });

  makeTex('tile_library_floor', S, S, (g) => {
    g.fillStyle(0xeff6ff, 1).fillRect(0, 0, S, S);
    g.fillStyle(0xdbeafe, 0.85).fillRoundedRect(4, 4, S - 8, S - 8, 6);
  });

  makeTex('tile_library_wall', S, S, (g) => {
    g.fillStyle(0x2563eb, 1).fillRect(0, 0, S, S);
    g.fillStyle(0x1d4ed8, 1).fillRect(0, 14, S, 6);
    g.fillStyle(0xfbbf24, 1).fillRect(0, 38, S, 6);
    g.lineStyle(2, INK, 0.45);
    g.strokeRect(1, 1, S - 2, S - 2);
  });

  makeTex('tile_worship_floor', S, S, (g) => {
    g.fillStyle(0xf0fdf4, 1).fillRect(0, 0, S, S);
    g.fillStyle(0xdcfce7, 0.85).fillRoundedRect(3, 3, S - 6, S - 6, 5);
    g.lineStyle(1, 0x86efac, 0.7);
    g.strokeRect(3, 3, S - 6, S - 6);
  });

  makeTex('tile_worship_wall', S, S, (g) => {
    g.fillStyle(0x0d9488, 1).fillRect(0, 0, S, S);
    g.fillStyle(0x0f766e, 1).fillRect(0, 14, S, 6);
    g.fillStyle(0xfef08a, 1).fillRect(0, 36, S, 6);
    g.lineStyle(2, INK, 0.45);
    g.strokeRect(1, 1, S - 2, S - 2);
  });

  // --- PROPS BARU TAHAP 2 ---
  makeTex('prop_warung', 84, 72, (g) => {
    g.fillStyle(0x000000, 0.14).fillEllipse(42, 64, 72, 14);
    // Meja kayu warung
    g.fillStyle(0xd99b52, 1).lineStyle(3, INK, 1);
    g.fillRoundedRect(8, 36, 68, 26, 6).strokeRoundedRect(8, 36, 68, 26, 6);
    // Tiang
    g.fillStyle(0x92400e, 1);
    g.fillRect(12, 22, 6, 18);
    g.fillRect(66, 22, 6, 18);
    // Kanopi garis oranye-krem
    g.fillStyle(0xf97316, 1).fillRoundedRect(4, 6, 76, 22, 8).strokeRoundedRect(4, 6, 76, 22, 8);
    g.fillStyle(0xfff9ee, 1);
    g.fillRect(16, 8, 12, 18);
    g.fillRect(40, 8, 12, 18);
    g.fillRect(62, 8, 10, 18);
  });

  makeTex('prop_market_basket', 54, 48, (g) => {
    g.fillStyle(0x000000, 0.14).fillEllipse(27, 42, 42, 10);
    g.fillStyle(0xd97706, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(7, 20, 40, 22, 7).strokeRoundedRect(7, 20, 40, 22, 7);
    // Buah warna-warni di keranjang
    g.fillStyle(0xef4444, 1).fillCircle(18, 19, 7).strokeCircle(18, 19, 7);
    g.fillStyle(0xfacc15, 1).fillCircle(28, 16, 7).strokeCircle(28, 16, 7);
    g.fillStyle(0x22c55e, 1).fillCircle(37, 19, 7).strokeCircle(37, 19, 7);
  });

  makeTex('prop_garden_bed', 56, 46, (g) => {
    g.fillStyle(0x92400e, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(4, 14, 48, 26, 6).strokeRoundedRect(4, 14, 48, 26, 6);
    g.fillStyle(0x22c55e, 1);
    g.fillCircle(16, 18, 8).strokeCircle(16, 18, 8);
    g.fillCircle(29, 16, 9).strokeCircle(29, 16, 9);
    g.fillCircle(41, 19, 8).strokeCircle(41, 19, 8);
    g.fillStyle(0xef4444, 1).fillCircle(16, 19, 3.5);
    g.fillStyle(0xf97316, 1).fillCircle(30, 17, 3.5);
    g.fillStyle(0xfacc15, 1).fillCircle(41, 20, 3.5);
  });

  makeTex('prop_watering_can', 48, 46, (g) => {
    g.fillStyle(0x000000, 0.15).fillEllipse(24, 40, 32, 9);
    g.fillStyle(0x2563eb, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(12, 16, 22, 20, 5).strokeRoundedRect(12, 16, 22, 20, 5);
    g.lineStyle(4, 0x2563eb, 1).lineBetween(34, 24, 44, 14);
    g.fillStyle(0xfbbf24, 1).lineStyle(2, INK, 1).fillCircle(44, 13, 4).strokeCircle(44, 13, 4);
  });

  makeTex('prop_bookshelf', 58, 62, (g) => {
    g.fillStyle(0xa16207, 1).lineStyle(3, INK, 1);
    g.fillRoundedRect(4, 6, 50, 52, 6).strokeRoundedRect(4, 6, 50, 52, 6);
    // Baris buku warna-warni
    const bookColors = [0xef4444, 0x2563eb, 0x22c55e, 0xfbbf24, 0xf97316];
    for (let row = 0; row < 2; row++) {
      const y = 12 + row * 22;
      g.fillStyle(0x78350f, 1).fillRect(8, y + 14, 42, 4);
      bookColors.forEach((c, idx) => {
        g.fillStyle(c, 1).lineStyle(1.5, INK, 1);
        g.fillRect(10 + idx * 8, y, 6.5, 14).strokeRect(10 + idx * 8, y, 6.5, 14);
      });
    }
  });

  makeTex('prop_reading_desk', 64, 42, (g) => {
    g.fillStyle(0xd99b52, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(4, 8, 56, 28, 7).strokeRoundedRect(4, 8, 56, 28, 7);
    // Buku terbuka di atas meja
    g.fillStyle(0xfffdf7, 1).fillRoundedRect(18, 13, 28, 16, 3).strokeRoundedRect(18, 13, 28, 16, 3);
    g.lineStyle(2, INK, 1).lineBetween(32, 13, 32, 29);
  });

  // --- PROPS BARU TAHAP 3 (7 Kebiasaan & 12+ Situasi Adab) ---
  makeTex('prop_dining_table', 60, 46, (g) => {
    g.fillStyle(0xd99b52, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(4, 10, 52, 30, 8).strokeRoundedRect(4, 10, 52, 30, 8);
    // Piring Isi Piringku di tengah
    g.fillStyle(0xfffdf7, 1).fillCircle(26, 24, 10).strokeCircle(26, 24, 10);
    g.fillStyle(0x22c55e, 1).fillCircle(23, 22, 3.5);
    g.fillStyle(0xf97316, 1).fillCircle(29, 25, 3.5);
    // Gelas air putih
    g.fillStyle(0x93c5fd, 1).fillRoundedRect(41, 18, 9, 12, 3).strokeRoundedRect(41, 18, 9, 12, 3);
  });

  makeTex('prop_lunchbox', 46, 40, (g) => {
    g.fillStyle(0x000000, 0.14).fillEllipse(23, 34, 34, 9);
    g.fillStyle(0xfbbf24, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(7, 12, 32, 20, 6).strokeRoundedRect(7, 12, 32, 20, 6);
    g.fillStyle(0xef4444, 1).fillRect(19, 12, 8, 20);
  });

  makeTex('prop_wallet', 38, 32, (g) => {
    g.fillStyle(0x000000, 0.16).fillEllipse(19, 27, 26, 7);
    g.fillStyle(0x92400e, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(5, 9, 28, 17, 4).strokeRoundedRect(5, 9, 28, 17, 4);
    g.fillStyle(0xfbbf24, 1).fillRoundedRect(23, 14, 10, 7, 2).strokeRoundedRect(23, 14, 10, 7, 2);
  });

  makeTex('prop_trash_bin', 44, 52, (g) => {
    g.fillStyle(0x000000, 0.15).fillEllipse(22, 46, 30, 9);
    g.fillStyle(0x22c55e, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(10, 16, 24, 28, 5).strokeRoundedRect(10, 16, 24, 28, 5);
    g.fillStyle(0x15803d, 1).fillRoundedRect(7, 10, 30, 8, 4).strokeRoundedRect(7, 10, 30, 8, 4);
    g.lineStyle(2, 0xfffdf7, 1);
    g.lineBetween(18, 22, 18, 38);
    g.lineBetween(26, 22, 26, 38);
  });

  makeTex('prop_sports_mat', 60, 44, (g) => {
    g.fillStyle(0x2563eb, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(6, 12, 48, 24, 7).strokeRoundedRect(6, 12, 48, 24, 7);
    g.fillStyle(0xfbbf24, 1).fillCircle(20, 24, 6).strokeCircle(20, 24, 6);
    g.fillStyle(0xf97316, 1).fillTriangle(42, 16, 35, 31, 49, 31);
    g.strokeTriangle(42, 16, 35, 31, 49, 31);
  });

  makeTex('prop_queue_sign', 42, 48, (g) => {
    g.fillStyle(0x000000, 0.14).fillEllipse(21, 42, 24, 7);
    g.fillStyle(0x92400e, 1).lineStyle(2, INK, 1).fillRect(19, 22, 4, 20).strokeRect(19, 22, 4, 20);
    g.fillStyle(0xfef3c7, 1).lineStyle(2.5, INK, 1).fillRoundedRect(6, 6, 30, 18, 5).strokeRoundedRect(6, 6, 30, 18, 5);
    g.fillStyle(0x15803d, 1).fillCircle(14, 15, 3.5);
    g.fillStyle(0x2563eb, 1).fillCircle(22, 15, 3.5);
    g.fillStyle(0xf97316, 1).fillCircle(30, 15, 3.5);
  });

  makeTex('prop_dropped_books', 48, 36, (g) => {
    g.fillStyle(0x2563eb, 1).lineStyle(2, INK, 1).fillRoundedRect(6, 12, 22, 14, 3).strokeRoundedRect(6, 12, 22, 14, 3);
    g.fillStyle(0xef4444, 1).fillRoundedRect(20, 16, 22, 14, 3).strokeRoundedRect(20, 16, 22, 14, 3);
    g.fillStyle(0xfbbf24, 1).fillRoundedRect(14, 6, 20, 12, 3).strokeRoundedRect(14, 6, 20, 12, 3);
  });

  makeTex('prop_prayer_mat', 60, 44, (g) => {
    g.fillStyle(0x15803d, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(6, 8, 48, 28, 6).strokeRoundedRect(6, 8, 48, 28, 6);
    g.lineStyle(2, 0xfef08a, 1);
    g.strokeRoundedRect(12, 13, 36, 18, 4);
    g.fillStyle(0xfbbf24, 1).fillCircle(30, 22, 5);
  });

  // --- PROPS ---
  makeTex('prop_bed', 56, 60, (g) => {
    g.fillStyle(0x9a5b32, 1).lineStyle(3, INK, 1);
    g.fillRoundedRect(4, 4, 48, 52, 8).strokeRoundedRect(4, 4, 48, 52, 8);
    // Bantal putih
    g.fillStyle(0xfffdf7, 1).fillRoundedRect(10, 10, 36, 13, 5).strokeRoundedRect(10, 10, 36, 13, 5);
    // Selimut biru kobalt hangat
    g.fillStyle(0x3b82f6, 1).fillRoundedRect(8, 25, 40, 26, 6).strokeRoundedRect(8, 25, 40, 26, 6);
    g.fillStyle(0xfbbf24, 1).fillCircle(28, 38, 5);
  });

  makeTex('prop_sink', 44, 44, (g) => {
    g.fillStyle(0xfffdf7, 1).lineStyle(3, INK, 1);
    g.fillRoundedRect(4, 6, 36, 30, 8).strokeRoundedRect(4, 6, 36, 30, 8);
    g.fillStyle(0x60a5fa, 1).fillRoundedRect(10, 12, 24, 18, 5);
    g.fillStyle(0x94a3b8, 1).fillRect(19, 4, 6, 9);
  });

  makeTex('prop_toys', 54, 48, (g) => {
    // Tikar mainan warna-warni
    g.fillStyle(0xfef3c7, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(3, 6, 48, 36, 8).strokeRoundedRect(3, 6, 48, 36, 8);
    // Balok lingkaran merah, persegi biru, segitiga kuning
    g.fillStyle(0xef4444, 1).fillCircle(16, 22, 7).strokeCircle(16, 22, 7);
    g.fillStyle(0x2563eb, 1).fillRect(28, 14, 13, 13).strokeRect(28, 14, 13, 13);
    g.fillStyle(0x22c55e, 1).fillTriangle(26, 37, 18, 28, 34, 28);
    g.strokeTriangle(26, 37, 18, 28, 34, 28);
  });

  makeTex('prop_pos_ronda', 74, 70, (g) => {
    // Bayangan
    g.fillStyle(0x000000, 0.14).fillEllipse(37, 62, 62, 14);
    // Lantai panggung bambu
    g.fillStyle(0xd99b52, 1).lineStyle(3, INK, 1);
    g.fillRoundedRect(8, 38, 58, 22, 5).strokeRoundedRect(8, 38, 58, 22, 5);
    // Tiang
    g.fillStyle(0x92400e, 1);
    g.fillRect(13, 24, 6, 20);
    g.fillRect(55, 24, 6, 20);
    // Atap limas
    g.fillStyle(0xea580c, 1);
    g.fillTriangle(37, 4, 4, 30, 70, 30);
    g.strokeTriangle(37, 4, 4, 30, 70, 30);
    // Kentongan kecil
    g.fillStyle(0xfbbf24, 1).fillRoundedRect(34, 30, 6, 12, 2).strokeRoundedRect(34, 30, 6, 12, 2);
  });

  makeTex('prop_flag', 44, 88, (g) => {
    g.fillStyle(0x000000, 0.15).fillEllipse(14, 82, 20, 8);
    // Tiang
    g.fillStyle(0xe2e8f0, 1).lineStyle(2.5, INK, 1);
    g.fillRect(11, 8, 5, 74).strokeRect(11, 8, 5, 74);
    // Bendera Merah Putih
    g.fillStyle(0xef4444, 1).fillRect(16, 10, 24, 10).strokeRect(16, 10, 24, 10);
    g.fillStyle(0xffffff, 1).fillRect(16, 20, 24, 10).strokeRect(16, 20, 24, 10);
  });

  makeTex('prop_swing', 78, 66, (g) => {
    g.fillStyle(0x000000, 0.12).fillEllipse(39, 58, 66, 12);
    g.lineStyle(4, INK, 1);
    g.lineBetween(10, 56, 20, 10);
    g.lineBetween(68, 56, 58, 10);
    g.lineBetween(18, 10, 60, 10);
    // Tali ayunan
    g.lineStyle(2, 0x78350f, 1);
    g.lineBetween(31, 10, 31, 44);
    g.lineBetween(47, 10, 47, 44);
    // Dudukan oranye
    g.fillStyle(0xf97316, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(26, 42, 26, 8, 3).strokeRoundedRect(26, 42, 26, 8, 3);
  });

  makeTex('prop_bench', 58, 36, (g) => {
    g.fillStyle(0x000000, 0.14).fillEllipse(29, 30, 50, 10);
    g.fillStyle(0xc2783e, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(4, 8, 50, 10, 4).strokeRoundedRect(4, 8, 50, 10, 4);
    g.fillStyle(0xd99052, 1).fillRoundedRect(4, 18, 50, 10, 4).strokeRoundedRect(4, 18, 50, 10, 4);
  });

  makeTex('prop_ball', 32, 32, (g) => {
    g.fillStyle(0x000000, 0.18).fillEllipse(16, 26, 20, 8);
    g.fillStyle(0xfffdf7, 1).lineStyle(2.5, INK, 1);
    g.fillCircle(16, 15, 11).strokeCircle(16, 15, 11);
    g.fillStyle(0x2563eb, 1);
    g.fillCircle(16, 15, 4);
    g.fillCircle(10, 11, 2.5);
    g.fillCircle(22, 19, 2.5);
  });

  makeTex('prop_marbles', 36, 30, (g) => {
    g.lineStyle(2, INK, 1);
    const pts = [
      { x: 11, y: 18, c: 0x2563eb },
      { x: 20, y: 12, c: 0xf97316 },
      { x: 25, y: 20, c: 0x22c55e },
      { x: 16, y: 22, c: 0xfacc15 },
    ];
    for (const p of pts) {
      g.fillStyle(p.c, 1).fillCircle(p.x, p.y, 5.5).strokeCircle(p.x, p.y, 5.5);
      g.fillStyle(0xffffff, 0.7).fillCircle(p.x - 1.5, p.y - 1.5, 1.5);
    }
  });

  makeTex('prop_palm', 72, 92, (g) => {
    g.fillStyle(0x000000, 0.14).fillEllipse(36, 84, 38, 12);
    // Batang melengkung hangat
    g.fillStyle(0xa16207, 1).lineStyle(3, INK, 1);
    g.fillRoundedRect(30, 34, 12, 50, 5).strokeRoundedRect(30, 34, 12, 50, 5);
    // Daun kelapa hijau segar
    g.fillStyle(0x16a34a, 1);
    g.fillEllipse(18, 30, 34, 14).strokeEllipse(18, 30, 34, 14);
    g.fillEllipse(54, 30, 34, 14).strokeEllipse(54, 30, 34, 14);
    g.fillStyle(0x22c55e, 1);
    g.fillEllipse(24, 18, 30, 14).strokeEllipse(24, 18, 30, 14);
    g.fillEllipse(48, 18, 30, 14).strokeEllipse(48, 18, 30, 14);
    // Buah kelapa
    g.fillStyle(0x854d0e, 1);
    g.fillCircle(32, 34, 5).strokeCircle(32, 34, 5);
    g.fillCircle(40, 34, 5).strokeCircle(40, 34, 5);
  });

  makeTex('prop_flowers', 40, 36, (g) => {
    g.fillStyle(0x22c55e, 1).fillEllipse(20, 22, 32, 16);
    const cols = [0xfef08a, 0xfb7185, 0xfff9ee, 0xf97316];
    const pts = [
      [12, 18],
      [22, 14],
      [28, 22],
      [16, 25],
    ];
    pts.forEach(([x, y], i) => {
      g.fillStyle(cols[i], 1).lineStyle(1.5, INK, 1).fillCircle(x, y, 4.5).strokeCircle(x, y, 4.5);
    });
  });

  makeTex('prop_lamp', 30, 58, (g) => {
    g.fillStyle(0x000000, 0.14).fillEllipse(15, 53, 18, 7);
    g.fillStyle(0x57534e, 1).lineStyle(2.5, INK, 1);
    g.fillRect(12, 18, 6, 35).strokeRect(12, 18, 6, 35);
    g.fillStyle(0xfef08a, 1).fillRoundedRect(7, 6, 16, 14, 5).strokeRoundedRect(7, 6, 16, 14, 5);
  });

  // --- HADIAH TERBUKA TAHAP 4 ---
  makeTex('prop_room_decor', 88, 36, (g) => {
    // Tali bunting warna-warni di kamar
    g.lineStyle(2.5, INK, 1).lineBetween(4, 8, 84, 8);
    const flags = [0xef4444, 0xfbbf24, 0x22c55e, 0x2563eb, 0xf97316];
    flags.forEach((c, idx) => {
      const fx = 10 + idx * 16;
      g.fillStyle(c, 1).lineStyle(2, INK, 1);
      g.fillTriangle(fx, 8, fx + 12, 8, fx + 6, 26);
      g.strokeTriangle(fx, 8, fx + 12, 8, fx + 6, 26);
    });
  });

  makeTex('prop_room_bookshelf', 52, 56, (g) => {
    g.fillStyle(0xd97706, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(4, 6, 44, 46, 6).strokeRoundedRect(4, 6, 44, 46, 6);
    const colors = [0x2563eb, 0x22c55e, 0xef4444, 0xfbbf24];
    for (let r = 0; r < 2; r++) {
      const y = 12 + r * 20;
      g.fillStyle(0x92400e, 1).fillRect(8, y + 12, 36, 3);
      colors.forEach((c, i) => {
        g.fillStyle(c, 1).lineStyle(1.5, INK, 1);
        g.fillRect(10 + i * 8, y, 6.5, 12).strokeRect(10 + i * 8, y, 6.5, 12);
      });
    }
  });

  makeTex('prop_personal_garden', 66, 54, (g) => {
    g.fillStyle(0x92400e, 1).lineStyle(2.5, INK, 1);
    g.fillRoundedRect(4, 14, 58, 34, 8).strokeRoundedRect(4, 14, 58, 34, 8);
    g.fillStyle(0x16a34a, 1);
    g.fillCircle(18, 22, 9).strokeCircle(18, 22, 9);
    g.fillCircle(33, 19, 10).strokeCircle(33, 19, 10);
    g.fillCircle(48, 22, 9).strokeCircle(48, 22, 9);
    // Stroberi & bunga mekar
    g.fillStyle(0xef4444, 1).fillCircle(18, 24, 4).strokeCircle(18, 24, 4);
    g.fillStyle(0xef4444, 1).fillCircle(34, 21, 4.5).strokeCircle(34, 21, 4.5);
    g.fillStyle(0xfef08a, 1).fillCircle(48, 22, 4.5).strokeCircle(48, 22, 4.5);
    g.fillStyle(0xfb7185, 1).fillCircle(26, 34, 4).strokeCircle(26, 34, 4);
    g.fillStyle(0xfbbf24, 1).fillCircle(42, 34, 4).strokeCircle(42, 34, 4);
  });

  makeTex('pet_mochi', 42, 42, (g) => {
    // Bayangan
    g.fillStyle(0x000000, 0.16).fillEllipse(21, 37, 24, 8);
    // Ekor oranye melengkung
    g.lineStyle(4, 0xf97316, 1).lineBetween(30, 30, 38, 22);
    // Badan kucing oranye
    g.fillStyle(0xfb923c, 1).lineStyle(2.5, INK, 1);
    g.fillEllipse(21, 29, 20, 14).strokeEllipse(21, 29, 20, 14);
    // Telinga segitiga
    g.fillStyle(0xf97316, 1);
    g.fillTriangle(12, 16, 15, 7, 20, 14).strokeTriangle(12, 16, 15, 7, 20, 14);
    g.fillTriangle(30, 16, 27, 7, 22, 14).strokeTriangle(30, 16, 27, 7, 22, 14);
    // Kepala bulat manis
    g.fillStyle(0xfdba74, 1).fillCircle(21, 18, 10).strokeCircle(21, 18, 10);
    // Mata & hidung
    g.fillStyle(INK, 1).fillCircle(17.5, 17, 1.8).fillCircle(24.5, 17, 1.8);
    g.fillStyle(0xfb7185, 1).fillCircle(21, 20, 1.8);
    // Kalung merah kecil
    g.fillStyle(0xef4444, 1).fillRect(15, 24, 12, 3);
  });

  makeTex('prop_bike_overlay', 62, 30, (g) => {
    // Roda belakang & depan
    g.lineStyle(3.5, INK, 1).fillStyle(0xfffdf7, 0.85);
    g.fillCircle(14, 18, 9).strokeCircle(14, 18, 9);
    g.fillCircle(48, 18, 9).strokeCircle(48, 18, 9);
    // Rangka sepeda merah ceria
    g.lineStyle(3.5, 0xef4444, 1);
    g.lineBetween(14, 18, 30, 10);
    g.lineBetween(30, 10, 48, 18);
    g.lineBetween(14, 18, 34, 18);
    g.lineBetween(44, 8, 48, 18);
    // Stang & keranjang kecil
    g.lineStyle(3, INK, 1).lineBetween(40, 8, 48, 8);
    g.fillStyle(0xfbbf24, 1).fillRoundedRect(46, 5, 10, 7, 2).strokeRoundedRect(46, 5, 10, 7, 2);
  });

  // --- POHON ILMU & POHON KEBAIKAN (10 TINGKAT PENUH: 0 = Tunas, 1..10 = Bertambah Daun/Bunga/Buah) ---
  const drawTree = (kind: 'ilmu' | 'kebaikan', level: number) => {
    const key = `tree_${kind}_${level}`;
    makeTex(key, 108, 124, (g) => {
      const cx = 54;
      // Pot / tanah taman
      g.fillStyle(0xd99b52, 1).lineStyle(3, INK, 1);
      g.fillEllipse(cx, 110, 62, 18).strokeEllipse(cx, 110, 62, 18);

      const leafMain = kind === 'ilmu' ? 0x22c55e : 0x4ade80;
      const leafShade = kind === 'ilmu' ? 0x16a34a : 0x22c55e;
      const leafHighlight = kind === 'ilmu' ? 0x86efac : 0xbbf7d0;
      const fruitA = kind === 'ilmu' ? 0xfbbf24 : 0xfb7185;
      const fruitB = kind === 'ilmu' ? 0x2563eb : 0xf97316;
      const blossom = kind === 'ilmu' ? 0xfef08a : 0xfbcfe8;

      if (level === 0) {
        // Tingkat 0: Tunas kecil manis
        g.fillStyle(0x92400e, 1).fillRect(cx - 3, 92, 6, 18).strokeRect(cx - 3, 92, 6, 18);
        g.fillStyle(leafMain, 1);
        g.fillEllipse(cx - 11, 88, 20, 12).strokeEllipse(cx - 11, 88, 20, 12);
        g.fillEllipse(cx + 11, 88, 20, 12).strokeEllipse(cx + 11, 88, 20, 12);
        return;
      }

      // Batang tumbuh makin kokoh dari level 1..10
      const trunkW = Math.min(22, 8 + Math.floor(level * 1.4));
      const trunkH = Math.min(54, 26 + level * 3);
      const trunkY = 110 - trunkH;
      g.fillStyle(0x92400e, 1)
        .fillRoundedRect(cx - trunkW / 2, trunkY, trunkW, trunkH, 5)
        .strokeRoundedRect(cx - trunkW / 2, trunkY, trunkW, trunkH, 5);

      // Kanopi daun bertambah rimbun setiap tingkat
      const mainR = Math.min(34, 16 + level * 1.9);
      const canopyY = Math.max(40, trunkY - 6);

      if (level >= 3) {
        const sideR = Math.min(25, 13 + level * 1.2);
        g.fillStyle(leafShade, 1);
        g.fillCircle(cx - 22, canopyY + 12, sideR).strokeCircle(cx - 22, canopyY + 12, sideR);
        g.fillCircle(cx + 22, canopyY + 12, sideR).strokeCircle(cx + 22, canopyY + 12, sideR);
      }

      if (level >= 6) {
        g.fillStyle(leafShade, 1);
        g.fillCircle(cx - 14, canopyY - 12, 18).strokeCircle(cx - 14, canopyY - 12, 18);
        g.fillCircle(cx + 14, canopyY - 12, 18).strokeCircle(cx + 14, canopyY - 12, 18);
      }

      g.fillStyle(leafMain, 1).fillCircle(cx, canopyY, mainR).strokeCircle(cx, canopyY, mainR);

      if (level >= 2) {
        g.fillStyle(leafHighlight, 0.7).fillCircle(cx - 6, canopyY - 8, Math.max(7, mainR * 0.35));
      }

      // Bunga & buah bertambah 1 demi 1 hingga 10 buah/bunga di Tingkat 10!
      const ornamentCoords: Array<[number, number, number, boolean]> = [
        [cx - 10, canopyY + 4, fruitA, false], // Lv 1
        [cx + 11, canopyY + 2, blossom, true], // Lv 2
        [cx, canopyY - 10, fruitB, false], // Lv 3
        [cx - 22, canopyY + 14, blossom, true], // Lv 4
        [cx + 22, canopyY + 14, fruitA, false], // Lv 5
        [cx - 14, canopyY - 12, blossom, true], // Lv 6
        [cx + 14, canopyY - 12, fruitB, false], // Lv 7
        [cx - 26, canopyY + 2, fruitA, false], // Lv 8
        [cx + 26, canopyY + 2, blossom, true], // Lv 9
        [cx, canopyY + 14, fruitB, false], // Lv 10
      ];

      const count = Math.min(10, level);
      for (let i = 0; i < count; i++) {
        const [ox, oy, col, isFlower] = ornamentCoords[i];
        g.fillStyle(col, 1).lineStyle(2, INK, 1);
        if (isFlower) {
          g.fillCircle(ox, oy, 5.5).strokeCircle(ox, oy, 5.5);
          g.fillStyle(0xfbbf24, 1).fillCircle(ox, oy, 2.2);
        } else {
          g.fillCircle(ox, oy, 6).strokeCircle(ox, oy, 6);
          g.fillStyle(0xffffff, 0.65).fillCircle(ox - 1.5, oy - 1.5, 1.5);
        }
      }

      // Mahkota Bintang Emas di Tingkat 10!
      if (level >= 10) {
        g.fillStyle(0xfde047, 1).lineStyle(2.5, INK, 1);
        g.fillCircle(cx, Math.max(12, canopyY - mainR + 2), 9).strokeCircle(
          cx,
          Math.max(12, canopyY - mainR + 2),
          9
        );
      }
    });
  };

  for (let lv = 0; lv <= 10; lv++) {
    drawTree('ilmu', lv);
    drawTree('kebaikan', lv);
  }
}

/**
 * Membangkitkan sprite karakter chibi berkepala besar dari CharacterConfig.
 */
export function generateChibiTexture(
  scene: Phaser.Scene,
  key: string,
  config: Omit<CharacterConfig, 'nickname'>
): void {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }

  const g = scene.add.graphics();
  const skin = hexToNum(config.skinTone);
  const hair = hexToNum(config.hairColor);
  const outfit =
    config.outfitStyle === 'seragam_sd'
      ? 0xfffdf7
      : config.outfitStyle === 'batik_nusantara'
        ? 0xd97706
        : config.outfitStyle === 'pramuka_hebat'
          ? 0xd6b88c
          : hexToNum(config.outfitColor);
  const bottom =
    config.outfitStyle === 'seragam_sd'
      ? 0xdc2626
      : config.outfitStyle === 'batik_nusantara'
        ? 0x78350f
        : config.outfitStyle === 'pramuka_hebat'
          ? 0x5c3a21
          : 0x3b4d6b;

  // Bayangan kaki
  g.fillStyle(0x000000, 0.2).fillEllipse(28, 60, 30, 10);

  // Kaki
  g.fillStyle(0x4a2c1d, 1);
  g.fillRoundedRect(19, 51, 7, 9, 3);
  g.fillRoundedRect(30, 51, 7, 9, 3);

  // Celana/rok
  g.fillStyle(bottom, 1).lineStyle(2.5, INK, 1);
  g.fillRoundedRect(17, 44, 22, 11, 4).strokeRoundedRect(17, 44, 22, 11, 4);

  // Baju
  g.fillStyle(outfit, 1);
  g.fillRoundedRect(16, 32, 24, 15, 6).strokeRoundedRect(16, 32, 24, 15, 6);
  if (config.outfitStyle === 'seragam_sd') {
    g.fillStyle(0xdc2626, 1).fillTriangle(28, 43, 25, 34, 31, 34);
  } else if (config.outfitStyle === 'batik_nusantara') {
    g.fillStyle(0xfef08a, 1);
    g.fillCircle(22, 38, 2);
    g.fillCircle(28, 37, 2.2);
    g.fillCircle(34, 38, 2);
    g.fillCircle(25, 43, 1.8);
    g.fillCircle(31, 43, 1.8);
  } else if (config.outfitStyle === 'pramuka_hebat') {
    g.fillStyle(0xdc2626, 1).fillTriangle(28, 44, 21, 33, 35, 33);
    g.fillStyle(0xfffdf7, 1).fillTriangle(28, 40, 24, 33, 32, 33);
  }

  // Tangan mungil
  g.fillStyle(skin, 1);
  g.fillCircle(14, 39, 4.5).strokeCircle(14, 39, 4.5);
  g.fillCircle(42, 39, 4.5).strokeCircle(42, 39, 4.5);

  // Kepala chibi besar
  if (config.hairStyle === 'pigtails') {
    g.fillStyle(hair, 1);
    g.fillCircle(10, 20, 7).strokeCircle(10, 20, 7);
    g.fillCircle(46, 20, 7).strokeCircle(46, 20, 7);
  }

  if (config.hairStyle === 'hijab') {
    g.fillStyle(hair, 1);
    g.fillCircle(28, 20, 17).strokeCircle(28, 20, 17);
    g.fillRoundedRect(13, 22, 30, 14, 7).strokeRoundedRect(13, 22, 30, 14, 7);
  }

  // Wajah
  g.fillStyle(skin, 1).lineStyle(2.5, INK, 1);
  g.fillCircle(28, 20, config.hairStyle === 'hijab' ? 12.5 : 14.5);
  g.strokeCircle(28, 20, config.hairStyle === 'hijab' ? 12.5 : 14.5);

  // Rambut atas (jika bukan jilbab)
  if (config.hairStyle !== 'hijab') {
    g.fillStyle(hair, 1);
    if (config.hairStyle === 'curly') {
      g.fillCircle(18, 10, 6.5).strokeCircle(18, 10, 6.5);
      g.fillCircle(28, 7, 7).strokeCircle(28, 7, 7);
      g.fillCircle(38, 10, 6.5).strokeCircle(38, 10, 6.5);
    } else if (config.hairStyle === 'bob') {
      g.fillRoundedRect(12, 6, 32, 13, 8).strokeRoundedRect(12, 6, 32, 13, 8);
      g.fillRoundedRect(12, 15, 6, 12, 3).strokeRoundedRect(12, 15, 6, 12, 3);
      g.fillRoundedRect(38, 15, 6, 12, 3).strokeRoundedRect(38, 15, 6, 12, 3);
    } else {
      // short or pigtails front bangs
      g.fillRoundedRect(14, 6, 28, 11, 7).strokeRoundedRect(14, 6, 28, 11, 7);
    }
  }

  // Mata & pipi merona
  g.fillStyle(INK, 1);
  g.fillCircle(23, 21, 2.3);
  g.fillCircle(33, 21, 2.3);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(22.3, 20.2, 0.9);
  g.fillCircle(32.3, 20.2, 0.9);

  g.fillStyle(0xfb7185, 0.55);
  g.fillCircle(19, 24.5, 2.6);
  g.fillCircle(37, 24.5, 2.6);

  // Senyum hangat
  g.lineStyle(2, INK, 1);
  g.beginPath();
  g.arc(28, 24, 3.5, 0.15 * Math.PI, 0.85 * Math.PI);
  g.strokePath();

  g.generateTexture(key, 56, 66);
  g.destroy();
}
