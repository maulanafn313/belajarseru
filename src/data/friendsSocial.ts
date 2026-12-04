import { CharacterConfig, MinimalChildProfile, OutfitStyle } from '../types/game';

export interface PresetGreeting {
  id: string;
  text: string;
  shortLabel: string;
}

export interface PresetSticker {
  id: string;
  emoji: string;
  label: string;
}

export interface ReportReasonOption {
  id: string;
  label: string;
}

/**
 * Komunikasi anak HANYA lewat sapaan preset dan stiker.
 * Tanpa teks bebas, suara, foto, lokasi, atau pencarian pemain.
 */
export const PRESET_GREETINGS: PresetGreeting[] = [
  {
    id: 'g_semangat',
    text: 'Halo teman! Semangat belajar dan bermain hari ini ya!',
    shortLabel: 'Semangat belajar!',
  },
  {
    id: 'g_salam',
    text: 'Salam hangat dari desaku! Senang melihatmu berkunjung ke taman.',
    shortLabel: 'Salam hangat!',
  },
  {
    id: 'g_bersih',
    text: 'Ayo sama-sama menjaga kebersihan taman desa kita!',
    shortLabel: 'Jaga kebersihan!',
  },
  {
    id: 'g_terima_kasih',
    text: 'Terima kasih sudah mampir bermain di Taman Desa Ceria!',
    shortLabel: 'Terima kasih!',
  },
  {
    id: 'g_ceria',
    text: 'Semoga harimu penuh senyum dan kebaikan hari ini!',
    shortLabel: 'Semoga ceria!',
  },
  {
    id: 'g_sampai_jumpa',
    text: 'Sampai jumpa lagi besok, teman baik! Jangan lupa tidur cepat ya.',
    shortLabel: 'Sampai jumpa!',
  },
];

export const PRESET_STICKERS: PresetSticker[] = [
  { id: 's_bintang', emoji: '🌟', label: 'Bintang Semangat' },
  { id: 's_tunas', emoji: '🌱', label: 'Tunas Ilmu' },
  { id: 's_hati', emoji: '💛', label: 'Hati Ramah' },
  { id: 's_tas', emoji: '🎒', label: 'Siap Sekolah' },
  { id: 's_piala', emoji: '🏆', label: 'Hebat Sekali' },
  { id: 's_bunga', emoji: '🌻', label: 'Senyum Ceria' },
];

export const REPORT_REASONS: ReportReasonOption[] = [
  { id: 'r_tidak_dikenal', label: 'Bukan teman yang kami kenal di dunia nyata' },
  { id: 'r_kurang_nyaman', label: 'Sapaan atau kunjungan terasa kurang nyaman' },
  { id: 'r_berhenti', label: 'Ingin berhenti berteman dan memberi tahu Orang Tua' },
];

export const FRIEND_PARK_SLOTS: Array<{ x: number; y: number }> = [
  { x: 14, y: 17 },
  { x: 18, y: 18 },
  { x: 14, y: 21 },
  { x: 22, y: 21 },
];

const VALID_HAIR_STYLES = new Set<MinimalChildProfile['hairStyle']>([
  'short',
  'bob',
  'pigtails',
  'curly',
  'hijab',
]);

const VALID_OUTFITS = new Set<OutfitStyle>([
  'kasual',
  'seragam_sd',
  'batik_nusantara',
  'pramuka_hebat',
]);

export function generateInviteId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function extractMinimalProfile(char: CharacterConfig): MinimalChildProfile {
  return {
    nickname: (char.nickname || 'Teman').trim().slice(0, 14),
    skinTone: char.skinTone,
    hairStyle: char.hairStyle,
    hairColor: char.hairColor,
    outfitStyle: char.outfitStyle,
    outfitColor: char.outfitColor,
  };
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const bin = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Mengkodekan HANYA data anak minimal (ID undangan, nama panggilan, tampilan karakter)
 * menjadi Kode Undangan Desa yang bisa dibagikan antar orang tua.
 */
export function encodeInviteCode(myInviteId: string, character: CharacterConfig): string {
  const minimal = extractMinimalProfile(character);
  const payload = {
    id: myInviteId,
    n: minimal.nickname,
    st: minimal.skinTone,
    hs: minimal.hairStyle,
    hc: minimal.hairColor,
    os: minimal.outfitStyle,
    oc: minimal.outfitColor,
  };
  return `SERU-${toBase64Url(JSON.stringify(payload))}`;
}

export interface DecodedInvite {
  inviteCodeId: string;
  profile: MinimalChildProfile;
}

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

export function decodeInviteCode(rawInput: string): DecodedInvite | null {
  const trimmed = rawInput.trim();
  if (!trimmed.startsWith('SERU-')) return null;
  try {
    const json = fromBase64Url(trimmed.slice(5));
    const data = JSON.parse(json) as Record<string, unknown>;
    if (typeof data.id !== 'string' || data.id.length < 4 || data.id.length > 16) return null;
    if (typeof data.n !== 'string' || data.n.trim().length < 1) return null;

    const skinTone =
      typeof data.st === 'string' && HEX_COLOR_RE.test(data.st) ? data.st : '#E8B88A';
    const hairColor =
      typeof data.hc === 'string' && HEX_COLOR_RE.test(data.hc) ? data.hc : '#2D1E17';
    const outfitColor =
      typeof data.oc === 'string' && HEX_COLOR_RE.test(data.oc) ? data.oc : '#2563EB';
    const hairStyle = VALID_HAIR_STYLES.has(data.hs as MinimalChildProfile['hairStyle'])
      ? (data.hs as MinimalChildProfile['hairStyle'])
      : 'short';
    const outfitStyle = VALID_OUTFITS.has(data.os as OutfitStyle)
      ? (data.os as OutfitStyle)
      : 'seragam_sd';

    return {
      inviteCodeId: data.id.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 12),
      profile: {
        nickname: data.n.trim().slice(0, 14),
        skinTone,
        hairStyle,
        hairColor,
        outfitStyle,
        outfitColor,
      },
    };
  } catch {
    return null;
  }
}

export function encodeApprovalReplyCode(approverInviteId: string, targetInviteId: string): string {
  return `SETUJU-${approverInviteId.toUpperCase()}-${targetInviteId.toUpperCase()}`;
}

export function getGreetingById(id: string): PresetGreeting {
  return PRESET_GREETINGS.find((g) => g.id === id) || PRESET_GREETINGS[0];
}

export function getStickerById(id: string): PresetSticker {
  return PRESET_STICKERS.find((s) => s.id === id) || PRESET_STICKERS[0];
}
