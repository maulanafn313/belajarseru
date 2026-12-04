import {
  DailyActivityLog,
  RealWorldMissionCategory,
} from '../types/game';

export interface RealWorldMissionTemplate {
  id: string;
  title: string;
  description: string;
  category: RealWorldMissionCategory;
  rewardTree: 'ilmu' | 'kebaikan';
}

export const REAL_WORLD_CATEGORY_LABELS: Record<
  RealWorldMissionCategory,
  { label: string; bg: string; text: string }
> = {
  adab: { label: 'Adab & Keluarga', bg: 'bg-[#FFEDD5]', text: 'text-[#C2410C]' },
  kemandirian: { label: 'Kemandirian', bg: 'bg-[#FEF3C7]', text: 'text-[#B45309]' },
  belajar: { label: 'Belajar Nyata', bg: 'bg-[#DBEAFE]', text: 'text-[#1D4ED8]' },
  kesehatan: { label: 'Kesehatan & Alam', bg: 'bg-[#DCFCE7]', text: 'text-[#15803D]' },
};

/**
 * 20 Template Misi Dunia Nyata untuk dipilih Orang Tua di Mode Orang Tua.
 * Membantu menjembatani pembelajaran di game dengan kebiasaan nyata di rumah.
 */
export const REAL_WORLD_TEMPLATES: RealWorldMissionTemplate[] = [
  // Adab & Keluarga (5)
  {
    id: 'rw_01',
    title: 'Ucapkan Salam & Salim Hari Ini',
    description: 'Mengucap salam ramah dan salim kepada orang tua saat berangkat atau pulang ke rumah.',
    category: 'adab',
    rewardTree: 'kebaikan',
  },
  {
    id: 'rw_02',
    title: 'Ucapkan "Tolong" & "Terima Kasih"',
    description: 'Menggunakan kata tolong saat meminta bantuan dan terima kasih setelah dibantu keluarga.',
    category: 'adab',
    rewardTree: 'kebaikan',
  },
  {
    id: 'rw_03',
    title: 'Peluk & Cerita Hari Ini bersama Orang Tua',
    description: 'Bercerita selama 5 menit tentang hal paling seru yang dialami hari ini.',
    category: 'adab',
    rewardTree: 'kebaikan',
  },
  {
    id: 'rw_04',
    title: 'Berbagi Mainan atau Camilan',
    description: 'Berbagi mainan atau makanan dengan saudara atau teman tanpa berebut.',
    category: 'adab',
    rewardTree: 'kebaikan',
  },
  {
    id: 'rw_05',
    title: 'Menyapa Tetangga atau Kakek-Nenek',
    description: 'Menyapa orang yang lebih tua dengan senyum hangat dan suara sopan.',
    category: 'adab',
    rewardTree: 'kebaikan',
  },

  // Kemandirian (5)
  {
    id: 'rw_06',
    title: 'Merapikan Kasur Setelah Bangun Pagi',
    description: 'Melipat selimut dan menata bantal sendiri segera setelah bangun tidur.',
    category: 'kemandirian',
    rewardTree: 'kebaikan',
  },
  {
    id: 'rw_07',
    title: 'Membereskan Mainan Setelah Bermain',
    description: 'Mengembalikan semua mainan dan buku ke rak atau kotaknya setelah dipakai.',
    category: 'kemandirian',
    rewardTree: 'kebaikan',
  },
  {
    id: 'rw_08',
    title: 'Menaruh Sepatu & Tas di Tempatnya',
    description: 'Merapikan sepatu di rak dan meletakkan tas sekolah di tempat yang rapi.',
    category: 'kemandirian',
    rewardTree: 'kebaikan',
  },
  {
    id: 'rw_09',
    title: 'Membantu Menyiapkan Meja Makan',
    description: 'Membantu membawa sendok, piring, atau gelas ke meja makan bersama orang tua.',
    category: 'kemandirian',
    rewardTree: 'kebaikan',
  },
  {
    id: 'rw_10',
    title: 'Membuang Sampah pada Tempatnya',
    description: 'Membuang bungkus makanan atau kertas ke tempat sampah sepanjang hari ini.',
    category: 'kemandirian',
    rewardTree: 'kebaikan',
  },

  // Belajar Nyata (5)
  {
    id: 'rw_11',
    title: 'Membaca Buku Cerita 10 Menit Bersama',
    description: 'Membaca atau mendengarkan dongeng bersama orang tua tanpa layar gawai.',
    category: 'belajar',
    rewardTree: 'ilmu',
  },
  {
    id: 'rw_12',
    title: 'Hitung Buah atau Bahan di Dapur',
    description: 'Menghitung jumlah buah, telur, atau sendok di dapur bersama orang tua.',
    category: 'belajar',
    rewardTree: 'ilmu',
  },
  {
    id: 'rw_13',
    title: 'Kenali Uang Rupiah Saat Belanja',
    description: 'Melihat pecahan uang Rupiah asli dan membantu mengecek daftar belanjaan.',
    category: 'belajar',
    rewardTree: 'ilmu',
  },
  {
    id: 'rw_14',
    title: 'Menggambar Suasana Desa atau Keluarga',
    description: 'Menggambar di kertas menggunakan pensil warna atau krayon selama 15 menit.',
    category: 'belajar',
    rewardTree: 'ilmu',
  },
  {
    id: 'rw_15',
    title: 'Menulis 3 Kata Baru atau Catatan Harian',
    description: 'Menulis kata baru (atau menebalkan huruf untuk TK) di buku tulis nyata.',
    category: 'belajar',
    rewardTree: 'ilmu',
  },

  // Kesehatan & Alam (5)
  {
    id: 'rw_16',
    title: 'Makan Sayur & Buah Hari Ini',
    description: 'Menghabiskan porsi sayur atau buah segar sesuai panduan Isi Piringku.',
    category: 'kesehatan',
    rewardTree: 'kebaikan',
  },
  {
    id: 'rw_17',
    title: 'Minum Air Putih yang Cukup',
    description: 'Minum air putih secara teratur sepanjang hari, terutama setelah bermain.',
    category: 'kesehatan',
    rewardTree: 'kebaikan',
  },
  {
    id: 'rw_18',
    title: 'Olahraga atau Bermain Aktif di Luar 15 Menit',
    description: 'Lari kecil, bersepeda, lompat tali, atau senam pagi bersama keluarga.',
    category: 'kesehatan',
    rewardTree: 'kebaikan',
  },
  {
    id: 'rw_19',
    title: 'Menyiram Tanaman di Halaman Rumah',
    description: 'Merawat tanaman di pot atau kebun rumah dan mengamati daunnya.',
    category: 'kesehatan',
    rewardTree: 'ilmu',
  },
  {
    id: 'rw_20',
    title: 'Gosok Gigi & Tidur Tepat Waktu',
    description: 'Gosok gigi sebelum tidur dan beristirahat tepat waktu tanpa layar gawai.',
    category: 'kesehatan',
    rewardTree: 'kebaikan',
  },
];

export const DAILY_MESSAGE_PRESETS: string[] = [
  'Semangat bermain dan belajar hari ini ya, Nak! Ingat selalu bersikap ramah.',
  'Bangga sekali dengan usahamu hari ini. Jangan lupa ucapkan tolong dan terima kasih ya!',
  'Setelah selesai main, yuk kita baca buku cerita atau makan buah bersama di ruang tamu.',
  'Ingat minum air putih dan istirahat kalau sudah lelah ya, sayang!',
];

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatClockHour(hour: number): string {
  const safe = ((Math.floor(hour) % 24) + 24) % 24;
  return `${String(safe).padStart(2, '0')}.00`;
}

export function isCurrentlyBedtime(
  now: Date,
  bedtimeHour: number,
  wakeHour: number
): boolean {
  const h = now.getHours();
  if (bedtimeHour > wakeHour) {
    // Contoh: 20:00 sampai 06:00 pagi
    return h >= bedtimeHour || h < wakeHour;
  }
  return h >= bedtimeHour && h < wakeHour;
}

export function computeNextUnlockTimestamp(
  wakeHour: number,
  reason: 'time_limit' | 'bedtime',
  now = new Date()
): number {
  const target = new Date(now);
  target.setMinutes(0, 0, 0);

  if (reason === 'bedtime' && now.getHours() < wakeHour) {
    // Sedang dini hari sebelum jam bangun pagi ini
    target.setHours(wakeHour);
    return target.getTime();
  }

  // Buka kunci besok pada jam bangun (wakeHour)
  target.setDate(target.getDate() + 1);
  target.setHours(wakeHour);
  return target.getTime();
}

export interface WeeklyChartDay {
  dateKey: string;
  shortDay: string;
  isToday: boolean;
  minutesPlayed: number;
  missionsCompleted: number;
  adabCompleted: number;
  habitsCompleted: number;
  realWorldCompleted: number;
}

const INDONESIAN_DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function buildLast7DaysReport(logs: DailyActivityLog[], now = new Date()): WeeklyChartDay[] {
  const byDate = new Map<string, DailyActivityLog>();
  for (const log of logs) {
    byDate.set(log.dateKey, log);
  }

  const todayKey = getLocalDateKey(now);
  const result: WeeklyChartDay[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const key = getLocalDateKey(d);
    const found = byDate.get(key);
    result.push({
      dateKey: key,
      shortDay: INDONESIAN_DAYS[d.getDay()],
      isToday: key === todayKey,
      minutesPlayed: found?.minutesPlayed ?? 0,
      missionsCompleted: found?.missionsCompleted ?? 0,
      adabCompleted: found?.adabCompleted ?? 0,
      habitsCompleted: found?.habitsCompleted ?? 0,
      realWorldCompleted: found?.realWorldCompleted ?? 0,
    });
  }

  return result;
}
