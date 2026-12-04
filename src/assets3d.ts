// Konfigurasi aset 3D game desa. Semua model ada di /public/models (lisensi di models/CREDITS.md).
// Model dari sumber berbeda punya skala berbeda: game WAJIB menormalkan ukuran saat load:
//   hitung Box3 dari scene → scale = height / tinggiBox (atau width / lebarBox) → letakkan alas di y=0.
// Animasi: pakai HANYA klip di `clips`. Klip lain di file (Death, Gun_*, Punch*, Kick*, Sword*,
// Dagger*, Attack*, Bite*, HitRecieve*) JANGAN dipakai — tidak sesuai untuk game anak.

// Lokasi aset. Kosong = file ada di folder public proyek. Jika aset di-host di luar (mis. GitHub + jsDelivr),
// isi dengan URL dasarnya, contoh: 'https://cdn.jsdelivr.net/gh/<user>/<repo>@main/public'.
export const ASSET_BASE = 'https://cdn.jsdelivr.net/gh/maulanafn313/desa-3d-assets@main/public';

export type Clips = Partial<Record<'idle' | 'walk' | 'run' | 'wave' | 'talk' | 'happy' | 'sit' | 'jump' | 'pickup' | 'eat', string>>;
export interface ModelDef { url: string; height?: number; width?: number; clips?: Clips; tint?: string; note?: string }

const CA = (n: string) => `CharacterArmature|${n}`;
const caClips: Clips = { idle: CA('Idle'), walk: CA('Walk'), run: CA('Run'), wave: CA('Wave'), talk: CA('Interact'), happy: CA('Wave') };
const man = (n: string) => `HumanArmature|Man_${n}`;
const fem = (n: string) => `HumanArmature|Female_${n}`;
const AA = (n: string) => `AnimalArmature|AnimalArmature|AnimalArmature|${n}`;

export const CHARACTERS: Record<string, ModelDef> = {
  dendi:          { url: ASSET_BASE + '/models/characters/dendi.glb', height: 1.15, clips: { idle: CA('Idle'), walk: CA('Walk'), run: CA('Run'), pickup: CA('PickUp'), jump: CA('Roll') }, note: 'Karakter pemain (anak). Tidak punya klip wave: pakai pickup/idle.' },
  papa:           { url: ASSET_BASE + '/models/characters/papa.glb', height: 1.75, clips: caClips },
  mama:           { url: ASSET_BASE + '/models/characters/mama.glb', height: 1.65, clips: caClips },
  buGuru:         { url: ASSET_BASE + '/models/characters/guru.glb', height: 1.62, clips: caClips },
  pakBudi:        { url: ASSET_BASE + '/models/characters/pak-budi.glb', height: 1.72, clips: caClips },
  petani:         { url: ASSET_BASE + '/models/characters/petani.glb', height: 1.7, clips: caClips },
  mbahWiro:       { url: ASSET_BASE + '/models/characters/kakek.glb', height: 1.62, clips: { idle: man('Idle'), walk: man('Walk'), run: man('Run'), happy: man('Clapping'), sit: man('Sitting'), jump: man('Jump'), talk: man('Standing') } },
  penjual:        { url: ASSET_BASE + '/models/characters/penjual.glb', height: 1.6, clips: { idle: 'Armature|Idle', walk: 'Armature|Walking', run: 'Armature|Running', pickup: 'Armature|PickUp', sit: 'Armature|SitIdle', jump: 'Armature|Jump' } },
  tetanggaPria:   { url: ASSET_BASE + '/models/characters/tetangga-pria.glb', height: 1.7, clips: { idle: man('Idle'), walk: man('Walk'), run: man('Run'), happy: man('Clapping'), sit: man('Sitting'), jump: man('Jump') } },
  tetanggaWanita: { url: ASSET_BASE + '/models/characters/tetangga-wanita.glb', height: 1.6, clips: { idle: fem('Idle'), walk: fem('Walk'), run: fem('Run'), happy: fem('Clapping'), sit: fem('Sitting'), jump: fem('Jump') } },
};

// Belum ada model anak CC0 yang seragam: teman-teman memakai model dewasa yang dikecilkan + warna baju berbeda.
// Ganti dengan model anak sungguhan jika nanti tersedia.
export const FRIENDS: Record<string, ModelDef> = {
  raka:   { ...CHARACTERS.tetanggaPria, height: 1.2, tint: '#1E4FD8' },
  sari:   { ...CHARACTERS.tetanggaWanita, height: 1.15, tint: '#D946EF' },
  ucok:   { url: ASSET_BASE + '/models/characters/base-anak.glb', height: 1.2, tint: '#F7883A', clips: { idle: 'Human Armature|Idle', walk: 'Human Armature|Walk', run: 'Human Armature|Run', jump: 'Human Armature|Jump', happy: 'Human Armature|Working' } },
  made:   { ...CHARACTERS.dendi, height: 1.1, tint: '#2E9E4F' },
  yohana: { ...CHARACTERS.penjual, height: 1.15, tint: '#FACC15' },
};

export const ANIMALS: Record<string, ModelDef> = {
  kucing:   { url: ASSET_BASE + '/models/animals/kucing.glb', height: 0.35, clips: { idle: AA('Idle'), walk: AA('Walk'), run: AA('Run'), eat: AA('Idle_Eating'), jump: AA('Jump_Loop') } },
  anjing:   { url: ASSET_BASE + '/models/animals/anjing.glb', height: 0.6, clips: { idle: 'AnimalArmature|Idle', walk: 'AnimalArmature|Walk', run: 'AnimalArmature|Gallop', eat: 'AnimalArmature|Eating' } },
  ayam:     { url: ASSET_BASE + '/models/animals/ayam.glb', height: 0.5, clips: { idle: CA('Idle'), walk: CA('Walk'), jump: CA('Jump'), happy: CA('Dance') } },
  anakAyam: { url: ASSET_BASE + '/models/animals/anak-ayam.glb', height: 0.2, clips: { idle: AA('Idle'), eat: AA('Idle_Peck'), run: AA('Run') } },
};

export const BUILDINGS: Record<string, ModelDef> = {
  rumahDendi:  { url: ASSET_BASE + '/models/buildings/rumah-2.glb', height: 6, note: 'Atap genteng merah, cocok untuk rumah desa' },
  rumahTetangga1: { url: ASSET_BASE + '/models/buildings/rumah.glb', height: 7 },
  rumahTetangga2: { url: ASSET_BASE + '/models/buildings/rumah-3.glb', height: 8 },
  sekolahSD:   { url: ASSET_BASE + '/models/buildings/sekolah-sd.glb', note: 'Dibuat khusus, sudah dalam meter. Node "Bendera" bisa dianimasikan berkibar; teks "SDN Desa Ceria" ditempel di node "PapanNama".' },
  sekolahAlt:  { url: ASSET_BASE + '/models/buildings/sekolah.glb', height: 10, note: 'Cadangan, gaya gedung kota' },
  warung:      { url: ASSET_BASE + '/models/buildings/warung.glb', height: 2.6 },
  pasar:       { url: ASSET_BASE + '/models/buildings/pasar.glb', width: 10 },
  posRonda:    { url: ASSET_BASE + '/models/buildings/pos-ronda.glb', note: 'Dibuat khusus, sudah dalam meter' },
  kandangAyam: { url: ASSET_BASE + '/models/buildings/kandang-ayam.glb', height: 1.6 },
};

export const PROPS: Record<string, ModelDef> = {
  pohonKelapa:  { url: ASSET_BASE + '/models/props/pohon-kelapa.glb', height: 7 },
  pohonKelapa2: { url: ASSET_BASE + '/models/props/pohon-kelapa-2.glb', height: 6.5 },
  pohon:        { url: ASSET_BASE + '/models/props/pohon.glb', height: 6, note: 'Bisa dipakai untuk Pohon Ilmu/Kebaikan: skala 0.3→1.0 sesuai level' },
  pohon2:       { url: ASSET_BASE + '/models/props/pohon-2.glb', height: 5 },
  bambu:        { url: ASSET_BASE + '/models/props/bambu.glb', height: 4 },
  semak:        { url: ASSET_BASE + '/models/props/semak.glb', height: 1 },
  semakBunga:   { url: ASSET_BASE + '/models/props/semak-bunga.glb', height: 1 },
  bunga:        { url: ASSET_BASE + '/models/props/bunga.glb', height: 0.3 },
  rumput:       { url: ASSET_BASE + '/models/props/rumput.glb', height: 0.4, note: 'Pakai InstancedMesh' },
  batu:         { url: ASSET_BASE + '/models/props/batu.glb', height: 0.8 },
  bangku:       { url: ASSET_BASE + '/models/props/bangku.glb', height: 0.9 },
  lampuJalan:   { url: ASSET_BASE + '/models/props/lampu-jalan.glb', height: 4, note: 'Tambah pointLight kecil saat malam' },
  pagar:        { url: ASSET_BASE + '/models/props/pagar.glb', height: 1 },
  sumur:        { url: ASSET_BASE + '/models/props/sumur.glb', height: 2.2 },
  tempatSampah: { url: ASSET_BASE + '/models/props/tempat-sampah.glb', height: 1 },
  mobil:        { url: ASSET_BASE + '/models/props/mobil.glb', height: 1.5, note: 'Melaju pelan, berhenti sebelum zebra cross' },
  ayunan:       { url: ASSET_BASE + '/models/props/ayunan.glb', note: 'Dibuat khusus. Putar node "Dudukan1"/"Dudukan2" di sumbu X untuk berayun' },
  jungkatJungkit: { url: ASSET_BASE + '/models/props/jungkat-jungkit.glb', note: 'Dibuat khusus. Putar node "Papan" di sumbu Z' },
  bola:         { url: ASSET_BASE + '/models/props/bola.glb', note: 'Dibuat khusus, diameter 22 cm' },
  koin:         { url: ASSET_BASE + '/models/props/koin.glb', width: 0.3 },
  koinBintang:  { url: ASSET_BASE + '/models/props/koin-bintang.glb', width: 0.4, note: 'Hadiah misi' },
  ladang:       { url: ASSET_BASE + '/models/props/ladang.glb', width: 6 },
  jagung:       { url: ASSET_BASE + '/models/props/jagung.glb', height: 1.8 },
  wortel:       { url: ASSET_BASE + '/models/props/wortel.glb', height: 0.3 },
  tomat:        { url: ASSET_BASE + '/models/props/tomat.glb', height: 0.15 },
};

export const ROADS: Record<string, ModelDef> = {
  lurus:      { url: ASSET_BASE + '/models/props/jalan-lurus.glb', width: 6 },
  belok:      { url: ASSET_BASE + '/models/props/jalan-belok.glb', width: 6 },
  pertigaan:  { url: ASSET_BASE + '/models/props/jalan-t.glb', width: 6 },
  zebraCross: { url: ASSET_BASE + '/models/props/zebra-cross.glb', width: 6 },
  setapak:    { url: ASSET_BASE + '/models/props/jalan-setapak.glb', width: 2 },
};

export const INTERIOR: Record<string, ModelDef> = {
  kasur:       { url: ASSET_BASE + '/models/interior/kasur.glb', height: 0.6 },
  meja:        { url: ASSET_BASE + '/models/interior/meja.glb', height: 0.75 },
  mejaBelajar: { url: ASSET_BASE + '/models/interior/meja-belajar.glb', height: 0.75 },
  kursi:       { url: ASSET_BASE + '/models/interior/kursi.glb', height: 0.9 },
  rakBuku:     { url: ASSET_BASE + '/models/interior/rak-buku.glb', height: 1.8 },
  buku:        { url: ASSET_BASE + '/models/interior/buku.glb', width: 0.35 },
};
