import React, { useEffect, useState } from 'react';
import { Clock, Heart, Lock, Moon, Sparkles, Stars, Volume2 } from 'lucide-react';
import { NPC_PROFILES } from '../data/npcs';
import { formatClockHour } from '../data/realWorldMissions';
import { SaveData } from '../types/game';
import { playSfx, speakIndonesian, stopSpeaking } from '../utils/speech';
import { ChibiAvatar } from './ChibiAvatar';

interface FarewellProps {
  save: SaveData;
  reason: 'time_limit' | 'bedtime';
  onFinishFarewell: () => void;
}

/**
 * Alur hangat saat batas waktu habis atau jam tidur tiba:
 * 1) Karakter pamit kepada Ayah & Ibu NPC (dengan pujian, tanpa rasa bersalah)
 * 2) Karakter gosok gigi, berdoa, lalu tidur nyenyak -> game terkunci sampai besok/jam bangun.
 */
export const TimeLimitFarewellModal: React.FC<FarewellProps> = ({
  save,
  reason,
  onFinishFarewell,
}) => {
  const [step, setStep] = useState<'pamit' | 'tidur'>('pamit');
  const isTK = save.parent.grade === 'TK';
  const child = save.character.nickname;
  const ayahName = save.parent.fatherCall;
  const ibuName = save.parent.motherCall;

  const pamitText =
    reason === 'bedtime'
      ? `Wah, sudah pukul ${formatClockHour(save.parent.bedtimeHour)} waktunya istirahat malam, ${child}! Kamu hebat sekali hari ini. Ayo pamit ke ${ayahName} dan ${ibuName}, lalu tidur nyenyak ya!`
      : `Waktu bermain di Desa Ceria hari ini sudah cukup ya, ${child}! ${ayahName} dan ${ibuName} bangga kamu sudah belajar dan bermain dengan ceria. Yuk pamit dulu dan istirahat!`;

  const tidurText = `Selamat tidur, ${child} sayang! Desa Ceria akan menunggumu besok pukul ${formatClockHour(save.parent.wakeHour)}. Sekarang waktunya istirahat atau berkegiatan bersama keluarga di dunia nyata!`;

  useEffect(() => {
    playSfx('night', save.parent.sfxEnabled);
    speakIndonesian(step === 'pamit' ? pamitText : tidurText, {
      enabled: save.parent.ttsEnabled,
      isTK,
    });
    return () => stopSpeaking();
  }, [step, pamitText, tidurText, save.parent.sfxEnabled, save.parent.ttsEnabled, isTK]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/85 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pamit dan Tidur"
    >
      <div className="storybook-card w-full max-w-xl rounded-3xl p-6 sm:p-7 text-center bg-[#FFFDF7] max-h-[92dvh] overflow-y-auto">
        {step === 'pamit' ? (
          <>
            <div className="inline-flex items-center gap-2 text-sm sm:text-base font-extrabold text-[#1D4ED8]">
              <Moon className="w-5 h-5" />
              <span>
                {reason === 'bedtime' ? 'Waktunya Jam Tidur' : 'Waktu Bermain Hari Ini Selesai'}
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl text-[#4A2C1D] mt-1">
              Pamit ke {ayahName} & {ibuName}
            </h2>

            {/* Ilustrasi Karakter Pamit ke Ayah & Ibu NPC */}
            <div className="mt-5 rounded-3xl border-[2.5px] border-[#4A2C1D] bg-[#FEF3C7] p-4 flex items-center justify-center gap-3 sm:gap-5">
              <div className="text-center">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white border-2 border-[#4A2C1D] flex items-center justify-center">
                  <ChibiAvatar config={NPC_PROFILES.ayah.appearance} expression="proud" size={82} />
                </div>
                <span className="mt-1 inline-block text-xs font-extrabold text-[#4A2C1D]">
                  {ayahName}
                </span>
              </div>

              <div className="text-center">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#DCFCE7] border-[3px] border-[#4A2C1D] flex items-center justify-center">
                  <ChibiAvatar config={save.character} expression="happy" size={98} />
                </div>
                <span className="mt-1 inline-block text-xs font-extrabold text-[#15803D]">
                  {child}
                </span>
              </div>

              <div className="text-center">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white border-2 border-[#4A2C1D] flex items-center justify-center">
                  <ChibiAvatar config={NPC_PROFILES.ibu.appearance} expression="happy" size={82} />
                </div>
                <span className="mt-1 inline-block text-xs font-extrabold text-[#4A2C1D]">
                  {ibuName}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2.5 text-left rounded-2xl border-2 border-[#4A2C1D]/20 bg-[#FFF9EE] p-4">
              <p className={`flex-1 font-bold text-[#4A2C1D] ${isTK ? 'mode-tk-text' : 'text-lg'}`}>
                {pamitText}
              </p>
              <button
                type="button"
                onClick={() => speakIndonesian(pamitText, { enabled: true, isTK })}
                aria-label="Bacakan ulang"
                className="storybook-btn min-h-[48px] min-w-[48px] rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shrink-0"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                playSfx('success', save.parent.sfxEnabled);
                setStep('tidur');
              }}
              className="storybook-btn mt-5 w-full min-h-[62px] rounded-2xl bg-[#2563EB] text-white font-display text-2xl flex items-center justify-center gap-2.5"
            >
              <Heart className="w-6 h-6" />
              <span>Pamit & Masuk Kamar</span>
            </button>
          </>
        ) : (
          <>
            <div className="inline-flex items-center gap-2 text-sm sm:text-base font-extrabold text-[#4338CA]">
              <Stars className="w-5 h-5" />
              <span>Tidur Nyenyak di Desa Ceria</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl text-[#4A2C1D] mt-1">
              Selamat Istirahat, {child}!
            </h2>

            <div className="mt-5 rounded-3xl border-[3px] border-[#4A2C1D] bg-[#1E2952] p-6 text-[#FEF9C3] flex flex-col items-center">
              <div className="w-28 h-28 rounded-full bg-[#312E81] border-[3px] border-[#FDE047] flex items-center justify-center">
                <ChibiAvatar config={save.character} expression="happy" size={96} />
              </div>
              <p className="mt-3 font-display text-2xl text-[#FDE047]">Zzz... Mimpi Indah!</p>
              <p className="mt-1 text-sm sm:text-base font-bold text-[#E0E7FF] max-w-md">
                {tidurText}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                playSfx('tap', save.parent.sfxEnabled);
                onFinishFarewell();
              }}
              className="storybook-btn mt-5 w-full min-h-[62px] rounded-2xl bg-[#22C55E] text-white font-display text-2xl flex items-center justify-center gap-2"
            >
              <Moon className="w-6 h-6" />
              <span>Tutup Desa Sampai Besok</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

interface LockedProps {
  save: SaveData;
  onOpenParentGate: () => void;
}

/**
 * Layar tenang saat game terkunci (batas waktu habis atau sedang jam tidur).
 * Tanpa pesan rasa bersalah; mengajak anak beraktivitas di dunia nyata.
 */
export const GameLockedScreen: React.FC<LockedProps> = ({ save, onOpenParentGate }) => {
  const child = save.character.nickname;
  const reason = save.timeControl.lockReason || 'time_limit';
  const wakeLabel = formatClockHour(save.parent.wakeHour);
  const activeRealMissions = save.realWorldMissions.filter((m) => !m.completedAt);

  const unlockTimeLabel = save.timeControl.lockedUntilTs
    ? new Date(save.timeControl.lockedUntilTs).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : wakeLabel;

  return (
    <main className="min-h-[100dvh] w-full bg-[#1E2952] text-[#FEF9C3] flex items-center justify-center p-4 sm:p-6">
      <div className="storybook-card w-full max-w-xl rounded-3xl p-6 sm:p-8 bg-[#FFFDF7] text-[#4A2C1D] text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#E0E7FF] border-2 border-[#4A2C1D] text-sm font-extrabold text-[#3730A3]">
          <Moon className="w-4 h-4" />
          <span>Desa Ceria Sedang Beristirahat</span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl text-[#4A2C1D] mt-3">
          {child} Sedang Tidur Nyenyak
        </h1>

        <div className="mt-4 flex justify-center">
          <div className="w-28 h-28 rounded-3xl bg-[#1E2952] border-[3px] border-[#4A2C1D] flex items-center justify-center">
            <ChibiAvatar config={save.character} expression="happy" size={96} />
          </div>
        </div>

        <p className="mt-4 text-base sm:text-lg font-bold text-[#5C3A21] leading-relaxed">
          {reason === 'bedtime'
            ? `Sekarang sudah memasuki jam tidur (${formatClockHour(save.parent.bedtimeHour)}). Ayo istirahat yang cukup supaya besok bangun segar dan ceria!`
            : `Waktu bermain hari ini sudah selesai dengan hebat! Progres Pohon Ilmu dan Pohon Kebaikanmu tersimpan aman.`}
        </p>

        <div className="mt-4 rounded-2xl border-2 border-[#4A2C1D] bg-[#FEF3C7] p-4 flex items-center justify-center gap-2.5 text-base font-extrabold text-[#4A2C1D]">
          <Clock className="w-5 h-5 text-[#D97706] shrink-0" />
          <span>Terbuka kembali pukul {unlockTimeLabel}</span>
        </div>

        {/* Daftar Misi Dunia Nyata yang bisa dilakukan bersama orang tua sekarang */}
        {activeRealMissions.length > 0 && (
          <div className="mt-4 rounded-2xl border-2 border-[#4A2C1D]/25 bg-[#DCFCE7] p-4 text-left">
            <div className="flex items-center gap-2 font-extrabold text-sm text-[#15803D]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Aktivitas Dunia Nyata Bersama {save.parent.fatherCall} & {save.parent.motherCall}:</span>
            </div>
            <ul className="mt-2 space-y-1.5 text-sm font-bold text-[#4A2C1D]">
              {activeRealMissions.slice(0, 3).map((m) => (
                <li key={m.id}>• {m.title}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 pt-4 border-t-2 border-[#4A2C1D]/15 flex justify-center">
          <button
            type="button"
            onClick={() => {
              playSfx('tap', save.parent.sfxEnabled);
              onOpenParentGate();
            }}
            className="storybook-btn min-h-[56px] px-5 rounded-2xl bg-[#FFF9EE] text-[#4A2C1D] font-extrabold text-base flex items-center justify-center gap-2"
          >
            <Lock className="w-5 h-5 text-[#D97706]" />
            <span>Mode Orang Tua (PIN)</span>
          </button>
        </div>
      </div>
    </main>
  );
};
