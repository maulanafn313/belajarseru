import React, { useEffect, useState } from 'react';
import {
  Ban,
  Flag,
  Heart,
  Send,
  ShieldAlert,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  getGreetingById,
  getStickerById,
  PRESET_GREETINGS,
  PRESET_STICKERS,
  REPORT_REASONS,
} from '../data/friendsSocial';
import { SaveData, VillageFriend } from '../types/game';
import { playSfx, speakIndonesian, stopSpeaking } from '../utils/speech';
import { ChibiAvatar } from './ChibiAvatar';

interface Props {
  friend: VillageFriend;
  save: SaveData;
  onSendGreeting: (friendId: string, greetingId: string, stickerId: string) => void;
  onBlockFriend: (friendId: string) => void;
  onReportFriend: (friendId: string, reasonLabel: string, alsoBlock: boolean) => void;
  onClose: () => void;
}

/**
 * Kunjungan Teman di Taman Desa (asinkron, bukan real-time).
 * Komunikasi HANYA sapaan preset & stiker. Tanpa teks bebas, suara, foto, lokasi, atau pencarian.
 */
export const FriendVisitModal: React.FC<Props> = ({
  friend,
  save,
  onSendGreeting,
  onBlockFriend,
  onReportFriend,
  onClose,
}) => {
  const [selectedGreetingId, setSelectedGreetingId] = useState(PRESET_GREETINGS[0].id);
  const [selectedStickerId, setSelectedStickerId] = useState(PRESET_STICKERS[0].id);
  const [sentNotice, setSentNotice] = useState(false);
  const [safetyView, setSafetyView] = useState<'none' | 'block' | 'report'>('none');
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0].label);

  const isTK = save.parent.grade === 'TK';
  const latestFriendMsg =
    friend.greetings.find((g) => g.from === 'friend') || null;
  const displayGreeting = latestFriendMsg
    ? getGreetingById(latestFriendMsg.greetingId).text
    : `Halo ${save.character.nickname}! Aku ${friend.profile.nickname}, senang berkunjung ke Taman Desa Ceria!`;
  const displaySticker = latestFriendMsg
    ? getStickerById(latestFriendMsg.stickerId)
    : PRESET_STICKERS[0];

  useEffect(() => {
    speakIndonesian(`${friend.profile.nickname} menyapa: ${displayGreeting}`, {
      enabled: save.parent.ttsEnabled,
      isTK,
    });
    return () => stopSpeaking();
  }, [friend.profile.nickname, displayGreeting, save.parent.ttsEnabled, isTK]);

  const handleSend = () => {
    playSfx('success', save.parent.sfxEnabled);
    onSendGreeting(friend.id, selectedGreetingId, selectedStickerId);
    const chosen = getGreetingById(selectedGreetingId);
    speakIndonesian(`Sapaan terkirim ke ${friend.profile.nickname}! ${chosen.text}`, {
      enabled: save.parent.ttsEnabled,
      isTK,
    });
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Kunjungan teman ${friend.profile.nickname}`}
    >
      <div className="storybook-card w-full max-w-xl rounded-3xl p-5 sm:p-6 max-h-[90dvh] overflow-y-auto bg-[#FFFDF7]">
        {/* Header Teman (Data Anak Minimal: Nama Panggilan & Karakter Saja) */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-20 h-20 rounded-2xl border-[3px] border-[#4A2C1D] bg-[#CCFBF1] flex items-center justify-center shrink-0">
              <ChibiAvatar config={friend.profile} expression="happy" size={72} />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F766E]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Teman Berkunjung di Taman</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl text-[#4A2C1D] truncate">
                {friend.profile.nickname}
              </h2>
              <p className="text-xs font-bold text-[#704934]">
                Disetujui kedua Orang Tua · Kunjungan Asinkron
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                playSfx('tap', save.parent.sfxEnabled);
                speakIndonesian(displayGreeting, { enabled: true, isTK });
              }}
              aria-label="Bacakan sapaan teman"
              className="storybook-btn min-h-[50px] min-w-[50px] rounded-2xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center"
            >
              <Volume2 className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('tap', save.parent.sfxEnabled);
                onClose();
              }}
              aria-label="Tutup"
              className="storybook-btn min-h-[50px] min-w-[50px] rounded-2xl bg-[#FEF3C7] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Kartu Sapaan Asinkron dari Teman */}
        <div className="mt-4 rounded-2xl border-2 border-[#4A2C1D] bg-[#FEF9C3] p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#4A2C1D] flex items-center justify-center text-2xl shrink-0">
            {displaySticker.emoji}
          </div>
          <p className={`font-bold text-[#4A2C1D] leading-snug ${isTK ? 'text-lg' : 'text-base'}`}>
            “{displayGreeting}”
          </p>
        </div>

        {/* Mode Normal: Pilih Sapaan Preset & Stiker */}
        {safetyView === 'none' && (
          <>
            <div className="mt-4">
              <p className="font-extrabold text-sm sm:text-base text-[#4A2C1D] mb-2">
                1. Pilih Sapaan Ramah (Preset):
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PRESET_GREETINGS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      playSfx('tap', save.parent.sfxEnabled);
                      setSelectedGreetingId(g.id);
                    }}
                    className={`storybook-btn min-h-[50px] px-3 py-2 rounded-2xl text-left text-sm font-extrabold ${
                      selectedGreetingId === g.id
                        ? 'bg-[#22C55E] text-white'
                        : 'bg-[#FFF9EE] text-[#4A2C1D]'
                    }`}
                  >
                    {isTK ? g.shortLabel : g.text}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p className="font-extrabold text-sm sm:text-base text-[#4A2C1D] mb-2">
                2. Pilih Stiker Ceria:
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {PRESET_STICKERS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      playSfx('tap', save.parent.sfxEnabled);
                      setSelectedStickerId(st.id);
                    }}
                    aria-label={st.label}
                    className={`storybook-btn min-h-[58px] rounded-2xl flex flex-col items-center justify-center p-1.5 ${
                      selectedStickerId === st.id
                        ? 'bg-[#FBBF24] text-[#4A2C1D]'
                        : 'bg-[#FFF9EE] text-[#4A2C1D]'
                    }`}
                  >
                    <span className="text-2xl leading-none">{st.emoji}</span>
                    <span className="text-[10px] font-extrabold mt-1 truncate max-w-full">
                      {st.label.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSend}
              className="storybook-btn mt-5 w-full min-h-[60px] rounded-2xl bg-[#2563EB] text-white font-display text-2xl flex items-center justify-center gap-2.5"
            >
              {sentNotice ? (
                <>
                  <Heart className="w-6 h-6" />
                  <span>Sapaan & Stiker Terkirim!</span>
                </>
              ) : (
                <>
                  <Send className="w-6 h-6" />
                  <span>Kirim Sapaan & Stiker</span>
                </>
              )}
            </button>

            {/* Riwayat Sapaan Preset Terakhir */}
            {friend.greetings.length > 0 && (
              <div className="mt-4 rounded-2xl border-2 border-[#4A2C1D]/20 bg-[#FFF9EE] p-3 space-y-1.5">
                <div className="text-xs font-extrabold text-[#704934]">
                  Kartu Sapaan Terakhir:
                </div>
                {friend.greetings.slice(0, 3).map((entry) => {
                  const gr = getGreetingById(entry.greetingId);
                  const st = getStickerById(entry.stickerId);
                  return (
                    <div
                      key={entry.id}
                      className="text-xs sm:text-sm font-bold text-[#4A2C1D] flex items-center gap-2"
                    >
                      <span>{st.emoji}</span>
                      <span>
                        <strong>
                          {entry.from === 'me' ? save.character.nickname : friend.profile.nickname}:
                        </strong>{' '}
                        {gr.shortLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tombol Keamanan Anak: Blokir & Laporkan (Langsung Memberi Notifikasi Orang Tua) */}
            <div className="mt-5 pt-3 border-t-2 border-[#4A2C1D]/15 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#704934]">
                Merasa kurang nyaman? Beri tahu {save.parent.fatherCall}/{save.parent.motherCall}:
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap', save.parent.sfxEnabled);
                    setSafetyView('report');
                  }}
                  className="storybook-btn min-h-[44px] px-3 rounded-xl bg-[#FEF3C7] text-[#B45309] text-xs sm:text-sm font-extrabold flex items-center gap-1.5"
                >
                  <Flag className="w-4 h-4" />
                  <span>Laporkan</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('tap', save.parent.sfxEnabled);
                    setSafetyView('block');
                  }}
                  className="storybook-btn min-h-[44px] px-3 rounded-xl bg-[#FEE2E2] text-[#B91C1C] text-xs sm:text-sm font-extrabold flex items-center gap-1.5"
                >
                  <Ban className="w-4 h-4" />
                  <span>Blokir</span>
                </button>
              </div>
            </div>
          </>
        )}

        {/* Konfirmasi Blokir */}
        {safetyView === 'block' && (
          <div className="mt-4 rounded-2xl border-2 border-[#DC2626] bg-[#FEF2F2] p-4 space-y-3">
            <div className="flex items-center gap-2 font-display text-xl text-[#B91C1C]">
              <Ban className="w-5 h-5" />
              <span>Blokir {friend.profile.nickname}?</span>
            </div>
            <p className="text-sm font-bold text-[#5C3A21]">
              {friend.profile.nickname} akan langsung dihapus dari Taman Desa Ceria, dan{' '}
              {save.parent.fatherCall}/{save.parent.motherCall} akan langsung menerima notifikasi
              di Mode Orang Tua.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  playSfx('tap', save.parent.sfxEnabled);
                  onBlockFriend(friend.id);
                }}
                className="storybook-btn min-h-[52px] px-4 rounded-xl bg-[#DC2626] text-white font-extrabold text-sm"
              >
                Ya, Blokir Sekarang
              </button>
              <button
                type="button"
                onClick={() => setSafetyView('none')}
                className="storybook-btn min-h-[52px] px-4 rounded-xl bg-white text-[#4A2C1D] font-extrabold text-sm"
              >
                Kembali
              </button>
            </div>
          </div>
        )}

        {/* Form Laporkan (Preset Alasan, Tanpa Teks Bebas) */}
        {safetyView === 'report' && (
          <div className="mt-4 rounded-2xl border-2 border-[#D97706] bg-[#FFFBEB] p-4 space-y-3">
            <div className="flex items-center gap-2 font-display text-xl text-[#B45309]">
              <ShieldAlert className="w-5 h-5" />
              <span>Laporkan ke {save.parent.fatherCall} & {save.parent.motherCall}</span>
            </div>
            <p className="text-sm font-bold text-[#5C3A21]">
              Pilih alasan laporan di bawah ini. Orang Tuamu akan langsung mendapat notifikasi di Mode Orang Tua:
            </p>
            <div className="space-y-2">
              {REPORT_REASONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedReason(r.label)}
                  className={`w-full text-left rounded-xl border-2 p-3 text-sm font-extrabold ${
                    selectedReason === r.label
                      ? 'border-[#4A2C1D] bg-[#FBBF24] text-[#4A2C1D]'
                      : 'border-[#4A2C1D]/25 bg-white text-[#5C3A21]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  playSfx('tap', save.parent.sfxEnabled);
                  onReportFriend(friend.id, selectedReason, true);
                }}
                className="storybook-btn min-h-[52px] px-4 rounded-xl bg-[#DC2626] text-white font-extrabold text-sm"
              >
                Laporkan & Blokir
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx('tap', save.parent.sfxEnabled);
                  onReportFriend(friend.id, selectedReason, false);
                }}
                className="storybook-btn min-h-[52px] px-4 rounded-xl bg-[#F97316] text-white font-extrabold text-sm"
              >
                Laporkan Saja
              </button>
              <button
                type="button"
                onClick={() => setSafetyView('none')}
                className="storybook-btn min-h-[52px] px-4 rounded-xl bg-white text-[#4A2C1D] font-extrabold text-sm"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
