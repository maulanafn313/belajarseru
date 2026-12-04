export type GradeLevel = 'TK' | 'SD_A' | 'SD_B' | 'SD_C';

export type FatherCall = 'Ayah' | 'Bapak' | 'Abi' | 'Papa';
export type MotherCall = 'Ibu' | 'Bunda' | 'Umi' | 'Mama';

export type ReligionOption =
  | 'islam'
  | 'kristen'
  | 'katolik'
  | 'hindu'
  | 'buddha'
  | 'khonghucu'
  | 'nonaktif';

export type HabitId =
  | 'bangun_pagi'
  | 'beribadah'
  | 'berolahraga'
  | 'makan_sehat'
  | 'gemar_belajar'
  | 'bermasyarakat'
  | 'tidur_cepat';

export type TimeOfDay = 'pagi' | 'siang' | 'sore' | 'malam';

export type NpcId =
  | 'ayah'
  | 'ibu'
  | 'guru'
  | 'raka'
  | 'sari'
  | 'bu_warung'
  | 'pak_tani'
  | 'kak_pustaka'
  | 'mbah_wiro'
  | 'pak_budi'
  | 'ucok'
  | 'made'
  | 'yohana';

export type FacialExpression = 'happy' | 'neutral' | 'surprised' | 'sad' | 'proud';

export type TutorEkspresi = 'senang' | 'berpikir' | 'menyemangati';

export type MissionId =
  | 'math_kelereng'
  | 'tk_warna_bentuk'
  | 'pasar_rupiah'
  | 'kebun_panen'
  | 'perpustakaan_baca'
  | 'ulangan_harian';

export type AdabId =
  | 'salam_rumah'
  | 'pinjam_bola'
  | 'antre_pasar'
  | 'berbagi_bekal'
  | 'jujur_dompet'
  | 'buang_sampah'
  | 'hormati_lansia'
  | 'seberang_jalan'
  | 'jenguk_teman'
  | 'bergantian_ayunan'
  | 'bantu_orangtua'
  | 'sopan_ibadah'
  | 'minta_maaf';

export type GraphicsQuality = 'rendah' | 'sedang' | 'tinggi';

export interface ParentSettings {
  pin: string; // 4-digit PIN
  grade: GradeLevel;
  fatherCall: FatherCall;
  motherCall: MotherCall;
  religion: ReligionOption;
  dailyMessage: string;
  controlMode: 'tap' | 'joystick';
  ttsEnabled: boolean;
  sfxEnabled: boolean;
  // Tahap 5: Batas waktu, jam tidur & aksesibilitas
  dailyLimitMinutes: number; // 0 = tanpa batas, atau 15/20/30/45/60
  bedtimeEnabled: boolean;
  bedtimeHour: number; // 19..22 (jam mulai tidur)
  wakeHour: number; // 5..8 (jam buka kunci pagi)
  reducedMotion: boolean;
  // Tahap 3 (3D): Pengaturan grafis & Mode Hemat 2D (opsional agar save lama tetap terbaca)
  graphicsQuality?: GraphicsQuality;
  lowPower2D?: boolean;
}

export type RealWorldMissionCategory = 'adab' | 'kemandirian' | 'belajar' | 'kesehatan';

export interface RealWorldMission {
  id: string;
  templateId?: string;
  title: string;
  description: string;
  category: RealWorldMissionCategory;
  rewardTree: 'ilmu' | 'kebaikan';
  createdAt: number;
  completedAt?: number;
  dayAssigned: number;
}

export interface DailyActivityLog {
  dateKey: string; // YYYY-MM-DD (waktu lokal)
  minutesPlayed: number;
  missionsCompleted: number;
  adabCompleted: number;
  habitsCompleted: number;
  realWorldCompleted: number;
}

export interface TimeControlState {
  dateKey: string; // YYYY-MM-DD
  secondsPlayedToday: number;
  bonusMinutesToday: number;
  lockedUntilTs: number | null;
  lockReason: 'time_limit' | 'bedtime' | null;
  bedtimeOverrideDateKey: string | null; // jika orang tua membukakan kunci khusus malam ini
}

// === TAHAP 6: PERTEMANAN AMAN (DATA MINIMAL, PERSETUJUAN 2 ORANG TUA) ===
export interface MinimalChildProfile {
  nickname: string;
  skinTone: string;
  hairStyle: 'short' | 'bob' | 'pigtails' | 'curly' | 'hijab';
  hairColor: string;
  outfitStyle: OutfitStyle;
  outfitColor: string;
}

export type FriendStatus =
  | 'menunggu_persetujuan_saya'
  | 'menunggu_orang_tua_teman'
  | 'aktif'
  | 'diblokir';

export interface FriendGreetingEntry {
  id: string;
  from: 'me' | 'friend';
  greetingId: string;
  stickerId: string;
  timestamp: number;
}

export interface VillageFriend {
  id: string;
  inviteCodeId: string;
  profile: MinimalChildProfile;
  status: FriendStatus;
  myParentApproved: boolean;
  friendParentApproved: boolean;
  greetings: FriendGreetingEntry[];
  addedAt: number;
  blockedAt?: number;
  reportedReason?: string;
}

export interface ParentNotification {
  id: string;
  type: 'friend_request' | 'friend_approved' | 'friend_blocked' | 'friend_reported';
  title: string;
  detail: string;
  timestamp: number;
  read: boolean;
}

export interface SocialState {
  myInviteId: string;
  friends: VillageFriend[];
  parentNotifications: ParentNotification[];
}

export type GrowthStageId = 'si_kecil' | 'kelas_1_2' | 'kelas_3_4' | 'kelas_5_6';

export type OutfitStyle = 'kasual' | 'seragam_sd' | 'batik_nusantara' | 'pramuka_hebat';

export type RewardId =
  | 'dekorasi_kamar'
  | 'rak_buku_kamar'
  | 'hewan_peliharaan'
  | 'sepeda'
  | 'kebun_sendiri';

export interface AlbumEntry {
  id: string;
  dayNumber: number;
  category: 'akademik' | 'kebaikan' | 'tumbuh' | 'hadiah';
  title: string;
  detail: string;
  timestamp: number;
}

export interface ProgressionState {
  growthStage: GrowthStageId;
  unlockedStages: GrowthStageId[];
  unlockedOutfits: OutfitStyle[];
  unlockedRewards: RewardId[];
  ridingBike: boolean;
  albumEntries: AlbumEntry[];
}

export interface CharacterConfig {
  nickname: string;
  skinTone: string;
  hairStyle: 'short' | 'bob' | 'pigtails' | 'curly' | 'hijab';
  hairColor: string;
  outfitStyle: OutfitStyle;
  outfitColor: string;
}

export interface TreeProgress {
  ilmuLevel: number; // 0 = tunas, 1..10 = 10 tingkat pertumbuhan pohon
  kebaikanLevel: number; // 0 = tunas, 1..10 = 10 tingkat pertumbuhan pohon
  ilmuPoints: number;
  kebaikanPoints: number;
}

export interface LearningVisualItem {
  kind: 'coin' | 'fruit' | 'veggie' | 'letter' | 'syllable' | 'item';
  label: string;
  color: string;
  emoji?: string;
}

export interface LearningQuestion {
  id: string;
  missionId: Exclude<MissionId, 'ulangan_harian'>;
  topicTag: string;
  grade: GradeLevel;
  passage?: string; // Cerita pendek / teks bacaan (Perpustakaan)
  prompt: string;
  spokenPrompt: string;
  visualGroupA?: LearningVisualItem[];
  visualGroupB?: LearningVisualItem[];
  visualOperator?: '+' | '-' | '×' | '÷' | 'vs' | 'none';
  choices: Array<{
    id: string;
    label: string;
    sublabel?: string;
    colorHex?: string;
  }>;
  correctChoiceId: string;
  answerText: string; // Kunci jawaban pasti hasil hitungan kode
  fallbackHints: {
    attempt1: string; // Pertanyaan pancingan
    attempt2: string; // Petunjuk pakai benda di game
    attempt3: string; // Contoh soal mirip
  };
}

export interface ReviewTopicItem {
  id: string;
  missionId: Exclude<MissionId, 'ulangan_harian'>;
  topicTag: string;
  grade: GradeLevel;
  dueDay: number;
  intervalDays: number;
  wrongCount: number;
}

export interface DailySessionState {
  dayNumber: number;
  timeOfDay: TimeOfDay;
  completedMissionsToday: MissionId[];
  completedAdabToday: AdabId[];
  completedHabitsToday: HabitId[];
  greetedHomeToday: boolean;
  sleptToday: boolean;
  adabTryCounts: Record<string, number>;
  mathCorrectTotal: number;
  tkCorrectTotal: number;
}

export interface SaveData {
  version: number;
  onboarded: boolean;
  parent: ParentSettings;
  character: CharacterConfig;
  trees: TreeProgress;
  session: DailySessionState;
  reviewQueue: ReviewTopicItem[];
  progression: ProgressionState;
  realWorldMissions: RealWorldMission[];
  dailyLogs: DailyActivityLog[];
  timeControl: TimeControlState;
  social: SocialState;
}

export interface InteractableInfo {
  id: string;
  kind: 'npc' | 'object' | 'friend';
  label: string;
  badge: '!' | '?';
  npcId?: NpcId;
  friendId?: string;
  objectType?:
    | 'pohon_ilmu'
    | 'pohon_kebaikan'
    | 'kasur'
    | 'meja_makan'
    | 'mainan_tk'
    | 'bola_raka'
    | 'ayunan_taman'
    | 'tong_sampah'
    | 'alat_olahraga'
    | 'pintu_rumah'
    | 'meja_pasar'
    | 'antrean_pasar'
    | 'dompet_jatuh'
    | 'bekal_sekolah'
    | 'keranjang_kebun'
    | 'rak_buku'
    | 'buku_jatuh'
    | 'tempat_ibadah'
    | 'rak_buku_kamar'
    | 'kebun_sendiri'
    | 'hewan_peliharaan';
}

export type DialogActionType =
  | 'start_math'
  | 'start_tk'
  | 'start_pasar'
  | 'start_kebun'
  | 'start_perpustakaan'
  | 'start_ulangan'
  | 'start_adab_salam'
  | 'start_adab_bola'
  | 'start_adab_antre'
  | 'start_adab_berbagi'
  | 'start_adab_dompet'
  | 'start_adab_sampah'
  | 'start_adab_lansia'
  | 'start_adab_seberang'
  | 'start_adab_jenguk'
  | 'start_adab_ayunan'
  | 'start_adab_bantu'
  | 'start_adab_ibadah'
  | 'start_adab_maaf'
  | 'start_habit_bangun'
  | 'start_habit_sarapan'
  | 'start_habit_olahraga'
  | 'start_habit_ibadah'
  | 'start_sleep'
  | 'close';

export interface DialogScript {
  speakerId: NpcId | 'system';
  speakerName: string;
  expression: FacialExpression;
  text: string;
  tkIcon?: string;
  primaryAction?: {
    label: string;
    type: DialogActionType;
  };
  secondaryAction?: {
    label: string;
    type: DialogActionType;
  };
}

export const RELIGION_META: Record<
  ReligionOption,
  {
    label: string;
    placeName: string;
    signTitle: string;
    prayerTitle: string;
    prayerPrompt: string;
    roofColor: number;
    accentHex: string;
  }
> = {
  islam: {
    label: 'Islam',
    placeName: 'Musholla Desa',
    signTitle: 'MUSHOLLA DESA',
    prayerTitle: 'Beribadah & Berdoa di Musholla',
    prayerPrompt: 'Datang dengan rapi, tenang, lalu berdoa mengucap syukur kepada Tuhan Yang Maha Esa.',
    roofColor: 0x15803d,
    accentHex: '#15803D',
  },
  kristen: {
    label: 'Kristen',
    placeName: 'Gereja Desa',
    signTitle: 'GEREJA DESA',
    prayerTitle: 'Beribadah & Berdoa di Gereja',
    prayerPrompt: 'Masuk dengan tenang dan rapi, lalu menaikkan doa syukur dengan penuh kasih.',
    roofColor: 0x2563eb,
    accentHex: '#2563EB',
  },
  katolik: {
    label: 'Katolik',
    placeName: 'Gereja Katolik Desa',
    signTitle: 'GEREJA KATOLIK',
    prayerTitle: 'Berdoa dengan Tenang di Gereja',
    prayerPrompt: 'Duduk dengan rapi dan hening, lalu mengucap doa syukur atas hari yang indah.',
    roofColor: 0x1d4ed8,
    accentHex: '#1D4ED8',
  },
  hindu: {
    label: 'Hindu',
    placeName: 'Pura Desa',
    signTitle: 'PURA DESA',
    prayerTitle: 'Sembahyang & Berdoa di Pura',
    prayerPrompt: 'Berpakaian rapi, duduk tenang, dan memanjatkan doa syukur dengan hati damai.',
    roofColor: 0xd97706,
    accentHex: '#D97706',
  },
  buddha: {
    label: 'Buddha',
    placeName: 'Vihara Desa',
    signTitle: 'VIHARA DESA',
    prayerTitle: 'Berdoa & Tenang di Vihara',
    prayerPrompt: 'Masuk dengan lembut, menjaga ketenangan, dan memancarkan cinta kasih kepada semua.',
    roofColor: 0xea580c,
    accentHex: '#EA580C',
  },
  khonghucu: {
    label: 'Khonghucu',
    placeName: 'Kelenteng Desa',
    signTitle: 'KELENTENG DESA',
    prayerTitle: 'Berdoa & Bersyukur di Kelenteng',
    prayerPrompt: 'Datang dengan rapi dan hormat, lalu berdoa mengucap syukur bersama keluarga.',
    roofColor: 0xdc2626,
    accentHex: '#DC2626',
  },
  nonaktif: {
    label: 'Lewati / Nonaktifkan',
    placeName: 'Balai Tenang Desa',
    signTitle: 'BALAI DESA',
    prayerTitle: 'Istirahat Tenang',
    prayerPrompt: 'Aktivitas ibadah dinonaktifkan oleh Orang Tua.',
    roofColor: 0x0d9488,
    accentHex: '#0D9488',
  },
};

export const HABIT_META: Record<
  HabitId,
  { title: string; shortLabel: string; locationHint: string; description: string }
> = {
  bangun_pagi: {
    title: '1. Bangun Pagi',
    shortLabel: 'Rapikan Kasur',
    locationHint: 'Kamar Tidur (Rumah)',
    description: 'Bangun pagi dengan ceria lalu merapikan bantal dan selimut di kasur.',
  },
  beribadah: {
    title: '2. Beribadah',
    shortLabel: 'Berdoa Tenang',
    locationHint: 'Tempat Ibadah / Malam',
    description: 'Datang rapi, menjaga ketenangan, dan berdoa sesuai agama keluarga.',
  },
  berolahraga: {
    title: '3. Berolahraga',
    shortLabel: 'Senam Lapangan',
    locationHint: 'Taman & Lapangan Desa',
    description: 'Menggerakkan tubuh di lapangan supaya sehat, kuat, dan segar.',
  },
  makan_sehat: {
    title: '4. Makan Sehat & Bergizi',
    shortLabel: 'Isi Piringku',
    locationHint: 'Meja Makan (Rumah)',
    description: 'Memilih sarapan bergizi seimbang: makanan pokok, lauk, sayur, dan buah.',
  },
  gemar_belajar: {
    title: '5. Gemar Belajar',
    shortLabel: 'Misi Belajar',
    locationHint: 'Sekolah, Pasar, Kebun, Perpustakaan',
    description: 'Menyelesaikan minimal satu misi belajar dengan tekun hari ini.',
  },
  bermasyarakat: {
    title: '6. Bermasyarakat',
    shortLabel: 'Adab & Teman',
    locationHint: 'Seluruh Desa Ceria',
    description: 'Bersikap santun, menyapa tetangga, dan bermain rukun bersama teman.',
  },
  tidur_cepat: {
    title: '7. Tidur Cepat',
    shortLabel: 'Rutinitas Malam',
    locationHint: 'Kamar Tidur (Saat Malam)',
    description: 'Gosok gigi dan tidur cepat saat malam agar besok bangun segar.',
  },
};

export const GRADE_LABELS: Record<GradeLevel, { title: string; subtitle: string; isTK: boolean }> = {
  TK: {
    title: 'TK (Usia 4–6)',
    subtitle: 'Fase Fondasi · Ikon besar & panduan suara penuh',
    isTK: true,
  },
  SD_A: {
    title: 'SD Kelas 1–2',
    subtitle: 'Fase A · Penjumlahan, membaca dasar & adab harian',
    isTK: false,
  },
  SD_B: {
    title: 'SD Kelas 3–4',
    subtitle: 'Fase B · Pengayaan berhitung, membaca & karakter',
    isTK: false,
  },
  SD_C: {
    title: 'SD Kelas 5–6',
    subtitle: 'Fase C · Penalaran mandiri & keteladanan',
    isTK: false,
  },
};

export const TIME_OF_DAY_META: Record<
  TimeOfDay,
  { label: string; greeting: string; next: TimeOfDay | null; skyTint: number; skyAlpha: number }
> = {
  pagi: {
    label: 'Pagi',
    greeting: 'Selamat pagi',
    next: 'siang',
    skyTint: 0xfff3c4,
    skyAlpha: 0.08,
  },
  siang: {
    label: 'Siang',
    greeting: 'Selamat siang',
    next: 'sore',
    skyTint: 0xffffff,
    skyAlpha: 0,
  },
  sore: {
    label: 'Sore',
    greeting: 'Selamat sore',
    next: 'malam',
    skyTint: 0xf97316,
    skyAlpha: 0.22,
  },
  malam: {
    label: 'Malam',
    greeting: 'Selamat malam',
    next: null,
    skyTint: 0x1e2952,
    skyAlpha: 0.48,
  },
};
