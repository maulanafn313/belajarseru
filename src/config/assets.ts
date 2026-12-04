/**
 * Konfigurasi terpusat untuk semua path aset BelajarSeru.
 * Jika aset sprite/tileset khusus diunggah ke folder /public/assets,
 * cukup ubah `useExternalSprites: true` atau ganti path di bawah ini.
 * Selama belum ada file eksternal, game memakai renderer vektor 2D flat bawaan.
 */
export const ASSET_CONFIG = {
  useExternalSprites: false,
  heroIllustration: '/src/assets/images/desa_ceria_hero_1796179901314.jpg',
  tilesets: {
    villageGround: '/assets/tilesets/desa_ground.png',
    buildings: '/assets/tilesets/desa_buildings.png',
    props: '/assets/tilesets/desa_props.png',
  },
  sprites: {
    player: '/assets/sprites/player_chibi.png',
    ayah: '/assets/sprites/npc_ayah.png',
    ibu: '/assets/sprites/npc_ibu.png',
    guru: '/assets/sprites/npc_guru.png',
    raka: '/assets/sprites/npc_raka.png',
    sari: '/assets/sprites/npc_sari.png',
  },
  trees: {
    pohonIlmu: [
      '/assets/trees/pohon_ilmu_0.png',
      '/assets/trees/pohon_ilmu_1.png',
      '/assets/trees/pohon_ilmu_2.png',
      '/assets/trees/pohon_ilmu_3.png',
    ],
    pohonKebaikan: [
      '/assets/trees/pohon_kebaikan_0.png',
      '/assets/trees/pohon_kebaikan_1.png',
      '/assets/trees/pohon_kebaikan_2.png',
      '/assets/trees/pohon_kebaikan_3.png',
    ],
  },
} as const;

export const SKIN_TONE_OPTIONS = [
  { id: 'cerah', label: 'Kuning Langsat', hex: '#FDE0C2' },
  { id: 'sawo_muda', label: 'Sawo Muda', hex: '#E8B88A' },
  { id: 'sawo_matang', label: 'Sawo Matang', hex: '#C68B59' },
  { id: 'gelap', label: 'Cokelat Hangat', hex: '#9A633C' },
] as const;

export const HAIR_STYLE_OPTIONS = [
  { id: 'short', label: 'Pendek Rapi' },
  { id: 'bob', label: 'Bob Ceria' },
  { id: 'pigtails', label: 'Kuncir Dua' },
  { id: 'curly', label: 'Ikal Manis' },
  { id: 'hijab', label: 'Jilbab Rapi' },
] as const;

export const HAIR_COLOR_OPTIONS = [
  { id: 'hitam', label: 'Hitam', hex: '#2D1E17' },
  { id: 'cokelat', label: 'Cokelat Tua', hex: '#5C3A21' },
  { id: 'biru_jilbab', label: 'Biru Cerah', hex: '#2563EB' },
  { id: 'oranye_jilbab', label: 'Oranye Hangat', hex: '#F97316' },
  { id: 'hijau_jilbab', label: 'Hijau Daun', hex: '#16A34A' },
] as const;

export const OUTFIT_COLOR_OPTIONS = [
  { id: 'oranye', label: 'Oranye Ceria', hex: '#F97316' },
  { id: 'biru', label: 'Biru Kobalt', hex: '#2563EB' },
  { id: 'hijau', label: 'Hijau Daun', hex: '#22C55E' },
  { id: 'kuning', label: 'Kuning Matahari', hex: '#EAB308' },
  { id: 'merah', label: 'Merah Semangat', hex: '#EF4444' },
] as const;
